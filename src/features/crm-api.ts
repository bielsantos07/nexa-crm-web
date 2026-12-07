import { queryOptions } from '@tanstack/react-query'
import { api, read, write } from '../lib/api'
import type { Anexo, Cliente, ClienteEntrada, Dashboard, Funil, Oportunidade, OportunidadeEntrada, Retorno, RetornoEntrada, Status, Usuario, UsuarioEntrada } from '../types/crm'

export const queries = {
  dashboard: () => queryOptions({
    queryKey: ['dashboard'],
    queryFn: ({ signal }) => read<Dashboard>('/dashboard', { signal }),
  }),
  retornos: (usuarioId?: number) => queryOptions({
    queryKey: ['retornos', usuarioId],
    queryFn: ({ signal }) => read<Retorno[]>('/retornos', { signal }),
    enabled: usuarioId !== undefined,
  }),
  clientes: (busca = '') => queryOptions({
    queryKey: ['clientes', 'lista', busca],
    queryFn: ({ signal }) => read<Cliente[]>('/clientes', { signal, params: { busca: busca || undefined } }),
  }),
  cliente: (id: number) => queryOptions({
    queryKey: ['clientes', id],
    queryFn: ({ signal }) => read<Cliente>(`/clientes/${id}`, { signal }),
  }),
  foto: (id: number, url: string | null | undefined) => queryOptions({
    queryKey: ['clientes', id, 'foto'],
    queryFn: async ({ signal }) => (await api.get<Blob>(url!, { responseType: 'blob', signal })).data,
    enabled: Boolean(url),
  }),
  anexos: (id: number) => queryOptions({
    queryKey: ['clientes', id, 'anexos'],
    queryFn: ({ signal }) => read<Anexo[]>(`/clientes/${id}/anexos`, { signal }),
  }),
  oportunidades: () => queryOptions({
    queryKey: ['oportunidades', 'lista'],
    queryFn: ({ signal }) => read<Oportunidade[]>('/oportunidades', { signal }),
  }),
  funil: () => queryOptions({
    queryKey: ['oportunidades', 'funil'],
    queryFn: ({ signal }) => read<Funil>('/oportunidades/funil', { signal }),
  }),
  usuarios: () => queryOptions({
    queryKey: ['usuarios'],
    queryFn: ({ signal }) => read<Usuario[]>('/usuarios', { signal }),
  }),
}

function upload(file: File) {
  const data = new FormData()
  data.append('arquivo', file)
  return data
}

export const crm = {
  salvarRetorno: ({ id, entrada }: { id?: string; entrada: RetornoEntrada }) =>
    id ? write<Retorno>('put', `/retornos/${id}`, entrada) : write<Retorno>('post', '/retornos', entrada),
  concluirRetorno: (id: string) => write<Retorno>('patch', `/retornos/${id}/concluir`),
  importarRetorno: (dados: { id: string; usuarioId: number; entrada: RetornoEntrada; concluidoEm?: string }) =>
    write<Retorno>('post', '/retornos/importacao', dados),
  salvarCliente: ({ id, entrada }: { id?: number; entrada: ClienteEntrada }) =>
    id ? write<Cliente>('put', `/clientes/${id}`, entrada) : write<Cliente>('post', '/clientes', entrada),
  excluirCliente: (id: number) => write('delete', `/clientes/${id}`),
  enviarFoto: (id: number, file: File) => write<{ foto: string }>('post', `/clientes/${id}/foto`, upload(file)),
  removerFoto: (id: number) => write('delete', `/clientes/${id}/foto`),
  enviarAnexo: (id: number, file: File) => write<Anexo>('post', `/clientes/${id}/anexos`, upload(file)),
  removerAnexo: (id: number) => write('delete', `/anexos/${id}`),
  baixarAnexo: async ({ id, nome }: Anexo) => {
    const { data } = await api.get<Blob>(`/anexos/${id}/download`, { responseType: 'blob' })
    const url = URL.createObjectURL(data)
    const link = document.createElement('a')
    link.href = url
    link.download = nome
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
  },
  salvarOportunidade: ({ id, entrada }: { id?: number; entrada: OportunidadeEntrada }) =>
    id ? write<Oportunidade>('put', `/oportunidades/${id}`, entrada) : write<Oportunidade>('post', '/oportunidades', entrada),
  excluirOportunidade: (id: number) => write('delete', `/oportunidades/${id}`),
  mudarStatus: ({ id, status }: { id: number; status: Status }) =>
    write<Oportunidade>('patch', `/oportunidades/${id}/status`, { status }),
  salvarUsuario: ({ id, entrada }: { id?: number; entrada: UsuarioEntrada }) =>
    id ? write<Usuario>('put', `/usuarios/${id}`, entrada) : write<Usuario>('post', '/usuarios', entrada),
  excluirUsuario: (id: number) => write('delete', `/usuarios/${id}`),
}
