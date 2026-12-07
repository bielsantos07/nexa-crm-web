export type Perfil = 'ADMINISTRADOR' | 'VENDEDOR'
export type Classificacao = 'FRIO' | 'MORNO' | 'QUENTE'
export type Status = 'NOVO' | 'EM_CONTATO' | 'QUALIFICADO' | 'PROPOSTA' | 'NEGOCIACAO' | 'GANHO' | 'PERDIDO'

export interface Usuario {
  id: number
  nome: string
  email: string
  perfil: Perfil
}

export interface UsuarioEntrada {
  nome: string
  email: string
  perfil: Perfil
  senha?: string
}

export interface Credenciais {
  email: string
  senha: string
}

export interface ClienteEntrada {
  nome: string
  email: string
  telefone: string
  classificacao: Classificacao
}

export interface Cliente extends ClienteEntrada {
  id: number
  criadoEm: string
  foto: string | null
}

export interface Anexo {
  id: number
  clienteId: number
  nome: string
  tipo: string
  tamanho: number
  criadoEm: string
}

export interface OportunidadeEntrada {
  titulo: string
  descricao: string
  clienteId: number
  vendedorId?: number
  valorEstimado: number
  dataPrevista: string
}

export interface Oportunidade {
  id: number
  titulo: string
  descricao: string
  cliente: { id: number; nome: string }
  vendedor: { id: number; nome: string }
  valorEstimado: number
  dataPrevista: string
  status: Status
  criadoEm: string
}

export type Funil = Record<Status, Oportunidade[]>

export interface RetornoEntrada {
  oportunidadeId: number
  data: string
  acao: string
}

export interface Retorno extends RetornoEntrada {
  id: string
  concluidoEm: string | null
}

export interface Dashboard {
  totalClientes: number
  totalOportunidades: number
  oportunidadesAbertas: number
  oportunidadesGanhas: number
  oportunidadesPerdidas: number
  valorEmNegociacao: number
  valorGanho: number
  distribuicaoPorEstagio: Record<Status, number>
}
