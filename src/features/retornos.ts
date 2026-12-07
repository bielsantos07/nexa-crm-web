import { api } from '../lib/api'
import type { Oportunidade, RetornoEntrada } from '../types/crm'
import { crm } from './crm-api'

interface RetornoLocal extends RetornoEntrada {
  id: string
  concluidoEm?: string
}

const calendario = new Intl.DateTimeFormat('sv-SE', { year: 'numeric', month: '2-digit', day: '2-digit' })
const identificador = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i

export function hoje() {
  return calendario.format(new Date())
}

export function oportunidadeAberta(item: Oportunidade) {
  return item.status !== 'GANHO' && item.status !== 'PERDIDO'
}

export function prazoRetorno(data: string, referencia: string) {
  if (data < referencia) return 'atrasados'
  return data === referencia ? 'hoje' : 'proximos'
}

function chaveLocal(usuarioId: number) {
  return `nexa:retornos:v1:${api.defaults.baseURL ?? ''}:${usuarioId}`
}

export function retornosLocais(usuarioId?: number): RetornoLocal[] {
  if (usuarioId === undefined) return []
  try {
    const dados: unknown = JSON.parse(window.localStorage.getItem(chaveLocal(usuarioId)) ?? '[]')
    if (!Array.isArray(dados)) return []
    return dados.filter((item): item is RetornoLocal =>
      item !== null && typeof item === 'object' && typeof item.id === 'string' && identificador.test(item.id) &&
      Number.isSafeInteger(item.oportunidadeId) && typeof item.data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.data) &&
      typeof item.acao === 'string' && (item.concluidoEm === undefined || typeof item.concluidoEm === 'string'))
  } catch {
    return []
  }
}

export async function importarRetornosLocais(usuarioId: number) {
  const importados = new Set<string>()
  const pendentes = retornosLocais(usuarioId)
  for (const { id, concluidoEm, oportunidadeId, data, acao } of pendentes) {
    try {
      await crm.importarRetorno({ id, usuarioId, entrada: { oportunidadeId, data, acao }, concluidoEm })
      importados.add(id)
    } catch {
      // Deixe a cópia local disponível quando a API não confirmar a importação.
    }
  }
  const restantes = pendentes.filter(({ id }) => !importados.has(id)).length
  if (importados.size) {
    try {
      const chave = chaveLocal(usuarioId)
      const dados: unknown = JSON.parse(window.localStorage.getItem(chave) ?? '[]')
      if (Array.isArray(dados)) {
        const dadosRestantes = dados.filter((item) => !importados.has(item?.id))
        if (dadosRestantes.length) window.localStorage.setItem(chave, JSON.stringify(dadosRestantes))
        else window.localStorage.removeItem(chave)
      }
    } catch {
      return { importados: importados.size, restantes, limpezaPendente: true }
    }
  }
  return { importados: importados.size, restantes, limpezaPendente: false }
}
