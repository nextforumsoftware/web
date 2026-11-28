import type { TipoAcaoProcessoEnum } from '@/types/processos/TipoAcaoProcessoEnum'

export enum EtapaAtendimentoEnum {
  NOVO = 'NOVO',
  EM_ANALISE = 'EM_ANALISE',
  PROPOSTA_ENVIADA = 'PROPOSTA_ENVIADA',
  CONTRATADO = 'CONTRATADO',
  NAO_CONTRATADO = 'NAO_CONTRATADO',
}

export enum OrigemAtendimentoEnum {
  INDICACAO = 'INDICACAO',
  CLIENTE_ANTIGO = 'CLIENTE_ANTIGO',
  REDES_SOCIAIS = 'REDES_SOCIAIS',
  GOOGLE = 'GOOGLE',
  SITE = 'SITE',
  OUTROS = 'OUTROS',
}

export enum MotivoPerdaEnum {
  HONORARIOS = 'HONORARIOS',
  CASO_INVIAVEL = 'CASO_INVIAVEL',
  CONTRATOU_OUTRO = 'CONTRATOU_OUTRO',
  SEM_RETORNO = 'SEM_RETORNO',
  DESISTIU = 'DESISTIU',
  OUTROS = 'OUTROS',
}

export enum SituacaoRetornoEnum {
  ATRASADO = 'ATRASADO',
  HOJE = 'HOJE',
  AGENDADO = 'AGENDADO',
}

export enum PeriodoIndicadorEnum {
  ESTE_MES = 'ESTE_MES',
  MES_PASSADO = 'MES_PASSADO',
  ULTIMOS_3_MESES = 'ULTIMOS_3_MESES',
  ESTE_ANO = 'ESTE_ANO',
}

export const EtapaAtendimentoSettings = {
  NOVO: {
    label: 'Novo',
    value: EtapaAtendimentoEnum.NOVO,
    icon: 'fiber_new',
    color: 'blue-1',
    textColor: 'blue-9',
  },
  EM_ANALISE: {
    label: 'Em análise',
    value: EtapaAtendimentoEnum.EM_ANALISE,
    icon: 'manage_search',
    color: 'amber-1',
    textColor: 'amber-10',
  },
  PROPOSTA_ENVIADA: {
    label: 'Proposta enviada',
    value: EtapaAtendimentoEnum.PROPOSTA_ENVIADA,
    icon: 'forward_to_inbox',
    color: 'purple-1',
    textColor: 'purple-8',
  },
  CONTRATADO: {
    label: 'Contratado',
    value: EtapaAtendimentoEnum.CONTRATADO,
    icon: 'handshake',
    color: 'green-1',
    textColor: 'green-8',
  },
  NAO_CONTRATADO: {
    label: 'Não contratado',
    value: EtapaAtendimentoEnum.NAO_CONTRATADO,
    icon: 'block',
    color: 'grey-3',
    textColor: 'grey-8',
  },
}

export const OrigemAtendimentoSettings = {
  INDICACAO: { label: 'Indicação', value: OrigemAtendimentoEnum.INDICACAO },
  CLIENTE_ANTIGO: {
    label: 'Cliente antigo',
    value: OrigemAtendimentoEnum.CLIENTE_ANTIGO,
  },
  REDES_SOCIAIS: {
    label: 'Redes sociais',
    value: OrigemAtendimentoEnum.REDES_SOCIAIS,
  },
  GOOGLE: { label: 'Google', value: OrigemAtendimentoEnum.GOOGLE },
  SITE: { label: 'Site', value: OrigemAtendimentoEnum.SITE },
  OUTROS: { label: 'Outros', value: OrigemAtendimentoEnum.OUTROS },
}

export const MotivoPerdaSettings = {
  HONORARIOS: {
    label: 'Valor dos honorários',
    value: MotivoPerdaEnum.HONORARIOS,
  },
  CASO_INVIAVEL: {
    label: 'Caso sem viabilidade',
    value: MotivoPerdaEnum.CASO_INVIAVEL,
  },
  CONTRATOU_OUTRO: {
    label: 'Contratou outro advogado',
    value: MotivoPerdaEnum.CONTRATOU_OUTRO,
  },
  SEM_RETORNO: {
    label: 'Sem retorno do interessado',
    value: MotivoPerdaEnum.SEM_RETORNO,
  },
  DESISTIU: { label: 'Desistiu da ação', value: MotivoPerdaEnum.DESISTIU },
  OUTROS: { label: 'Outros', value: MotivoPerdaEnum.OUTROS },
}

export const SituacaoRetornoSettings = {
  ATRASADO: {
    label: 'Retorno atrasado',
    value: SituacaoRetornoEnum.ATRASADO,
    color: 'red-1',
    textColor: 'red-8',
  },
  HOJE: {
    label: 'Retorno hoje',
    value: SituacaoRetornoEnum.HOJE,
    color: 'orange-1',
    textColor: 'orange-9',
  },
  AGENDADO: {
    label: 'Retorno',
    value: SituacaoRetornoEnum.AGENDADO,
    color: 'blue-grey-1',
    textColor: 'blue-grey-8',
  },
}

export const PeriodoIndicadorSettings = {
  ESTE_MES: { label: 'Este mês', value: PeriodoIndicadorEnum.ESTE_MES },
  MES_PASSADO: {
    label: 'Mês passado',
    value: PeriodoIndicadorEnum.MES_PASSADO,
  },
  ULTIMOS_3_MESES: {
    label: 'Últimos 3 meses',
    value: PeriodoIndicadorEnum.ULTIMOS_3_MESES,
  },
  ESTE_ANO: { label: 'Este ano', value: PeriodoIndicadorEnum.ESTE_ANO },
}

export const ETAPAS_ATIVAS = [
  EtapaAtendimentoEnum.NOVO,
  EtapaAtendimentoEnum.EM_ANALISE,
  EtapaAtendimentoEnum.PROPOSTA_ENVIADA,
]

export function getEtapaAtendimentoSettings(etapa: EtapaAtendimentoEnum) {
  return EtapaAtendimentoSettings[etapa]
}

export function getOrigemAtendimentoSettings(origem: OrigemAtendimentoEnum) {
  return OrigemAtendimentoSettings[origem]
}

export function getMotivoPerdaSettings(motivo?: MotivoPerdaEnum | null) {
  if (!motivo) return undefined

  return MotivoPerdaSettings[motivo]
}

export function getSituacaoRetornoSettings(situacao: SituacaoRetornoEnum) {
  return SituacaoRetornoSettings[situacao]
}

export function isEtapaAtiva(etapa: EtapaAtendimentoEnum): boolean {
  return ETAPAS_ATIVAS.includes(etapa)
}

type Vinculo = { id: string; nome: string }

export interface Atendimento {
  id: string
  nome: string
  telefone: string | null
  email: string | null
  area: TipoAcaoProcessoEnum
  origem: OrigemAtendimentoEnum
  etapa: EtapaAtendimentoEnum
  relato: string | null
  dataAtendimento: string
  proximoContato: string | null
  valorProposta: number | null
  motivoPerda: MotivoPerdaEnum | null
  dataEncerramento: string | null
  responsavelId: string | null
  responsavel: Vinculo | null
  clienteId: string | null
  cliente: Vinculo | null
  createdAt: string
}

export interface AtendimentoPayload {
  nome: string
  telefone: string
  email: string
  area: TipoAcaoProcessoEnum | null
  origem: OrigemAtendimentoEnum | null
  relato: string
  dataAtendimento: string
  proximoContato: string | null
  valorProposta: number | null
  responsavelId: string | null
  clienteId: string | null
}

export interface ConversaoPorGrupo {
  recebidos: number
  contratados: number
  naoContratados: number
}

export interface DashboardAtendimentos {
  periodo: { inicio: string; fim: string }
  recebidos: number
  emAndamento: number
  contratados: number
  naoContratados: number
  taxaConversao: number | null
  valorContratado: number
  retornosAtrasados: number
  retornosHoje: number
  funil: { etapa: EtapaAtendimentoEnum; total: number }[]
  porOrigem: (ConversaoPorGrupo & { origem: OrigemAtendimentoEnum })[]
  porArea: (ConversaoPorGrupo & { area: TipoAcaoProcessoEnum })[]
  motivosPerda: { motivo: MotivoPerdaEnum; total: number }[]
  proximosRetornos: Atendimento[]
}
