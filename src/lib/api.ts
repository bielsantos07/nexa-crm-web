import axios from 'axios'
import type { AxiosError, AxiosRequestConfig } from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  withCredentials: true,
  timeout: 20_000,
})

interface Resposta<T> { dados: T }
interface TokenCsrf { cabecalho: string; token: string }
interface ErroApi { codigo: string; mensagem: string; campos?: Record<string, string> }

type ConfigMutation = AxiosRequestConfig & { renovouCsrf?: boolean }

let csrf: Promise<TokenCsrf> | undefined
let onSessionExpired: (() => void) | undefined

export function observeSessionExpiration(callback: () => void) {
  onSessionExpired = callback
  return () => { onSessionExpired = undefined }
}

export function clearCsrf() {
  csrf = undefined
}

export async function read<T>(url: string, config?: AxiosRequestConfig) {
  return (await api.get<Resposta<T>>(url, config)).data.dados
}

export function prepareCsrf() {
  if (!csrf) {
    const pending = read<TokenCsrf>('/auth/csrf').catch((error: unknown) => {
      if (csrf === pending) clearCsrf()
      throw error
    })
    csrf = pending
  }
  return csrf
}

export async function write<T = void>(method: 'post' | 'put' | 'patch' | 'delete', url: string, data?: unknown) {
  const { cabecalho, token } = await prepareCsrf()
  const response = await api.request<Resposta<T>>({ method, url, data, headers: { [cabecalho]: token } })
  return response.data?.dados
}

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError<ErroApi | Blob>(error)) throw error
  const { response, config } = error
  if (response?.data instanceof Blob && response.data.type.includes('json')) {
    try {
      response.data = JSON.parse(await response.data.text()) as ErroApi
    } catch {
      // Preserve the HTTP status when the server sends an invalid JSON body.
    }
  }
  const body = errorBody(error)
  const request = config as (typeof config & ConfigMutation) | undefined

  if (response?.status === 401 && request?.url !== '/auth/login' && request?.url !== '/auth/me') {
    clearCsrf()
    onSessionExpired?.()
  }

  if (response?.status === 403 && body?.codigo === 'CSRF_INVALIDO' && request && !request.renovouCsrf) {
    clearCsrf()
    const { cabecalho, token } = await prepareCsrf()
    const retry: ConfigMutation = { ...request, renovouCsrf: true, headers: { ...request.headers, [cabecalho]: token } }
    return api.request(retry)
  }
  throw error
})

function errorBody(error: AxiosError<ErroApi | Blob>) {
  const body = error.response?.data
  return body && 'mensagem' in Object(body) ? body as ErroApi : undefined
}

export function httpStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

export function errorMessage(error: unknown) {
  if (!axios.isAxiosError<ErroApi | Blob>(error)) return 'Não foi possível concluir a operação.'
  const body = errorBody(error)
  if (body?.mensagem) return body.mensagem
  if (!error.response) {
    return error.code === 'ECONNABORTED'
      ? 'A API demorou para responder. Tente novamente.'
      : 'Não foi possível conectar à API do Nexa CRM. Verifique se o servidor está disponível.'
  }
  return 'Não foi possível concluir a operação.'
}

export function fieldError(error: unknown, field: string) {
  return axios.isAxiosError<ErroApi | Blob>(error) ? errorBody(error)?.campos?.[field] : undefined
}
