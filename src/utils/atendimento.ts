import {
  PeriodoIndicadorEnum,
  SituacaoRetornoEnum,
} from '@/types/atendimentos/Atendimento'

const CODIGO_DO_BRASIL = '55'

export const TIPO_ARRASTE_ATENDIMENTO = 'application/x-nextforum-atendimento'

const formatadorPercentual = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  maximumFractionDigits: 0,
})

function paraIso(ano: number, mesBaseZero: number, dia: number): string {
  return new Date(Date.UTC(ano, mesBaseZero, dia)).toISOString().slice(0, 10)
}

function semPrefixoDeDiscagem(digitos: string): string {
  if (!digitos.startsWith('0')) return digitos

  const semZero = digitos.replace(/^0+/, '')
  return semZero.length > 11 ? semZero.slice(2) : semZero
}

export function linkWhatsapp(telefone: string | null): string | null {
  const digitos = (telefone ?? '').replace(/\D/g, '')
  const isComDdi =
    digitos.startsWith(CODIGO_DO_BRASIL) &&
    (digitos.length === 12 || digitos.length === 13)
  const numeroNacional = isComDdi
    ? digitos.slice(CODIGO_DO_BRASIL.length)
    : semPrefixoDeDiscagem(digitos)

  if (numeroNacional.length !== 10 && numeroNacional.length !== 11) return null
  return `https://wa.me/${CODIGO_DO_BRASIL}${numeroNacional}`
}

export function situacaoDoRetorno(
  proximoContato: string | null,
  today: string,
): SituacaoRetornoEnum | null {
  if (!proximoContato) return null
  if (proximoContato < today) return SituacaoRetornoEnum.ATRASADO
  if (proximoContato === today) return SituacaoRetornoEnum.HOJE
  return SituacaoRetornoEnum.AGENDADO
}

export function intervaloDoPeriodo(
  periodo: PeriodoIndicadorEnum,
  today: string,
): { inicio: string; fim: string } {
  const [ano = 0, mes = 1] = today.split('-').map(Number)
  const mesAtual = mes - 1

  if (periodo === PeriodoIndicadorEnum.MES_PASSADO) {
    return {
      inicio: paraIso(ano, mesAtual - 1, 1),
      fim: paraIso(ano, mesAtual, 0),
    }
  }

  if (periodo === PeriodoIndicadorEnum.ULTIMOS_3_MESES) {
    return {
      inicio: paraIso(ano, mesAtual - 2, 1),
      fim: paraIso(ano, mesAtual + 1, 0),
    }
  }

  if (periodo === PeriodoIndicadorEnum.ESTE_ANO) {
    return { inicio: paraIso(ano, 0, 1), fim: paraIso(ano, 11, 31) }
  }

  return {
    inicio: paraIso(ano, mesAtual, 1),
    fim: paraIso(ano, mesAtual + 1, 0),
  }
}

export function taxaDeConversao(conversao: {
  contratados: number
  naoContratados: number
}): number | null {
  const encerrados = conversao.contratados + conversao.naoContratados
  return encerrados > 0 ? conversao.contratados / encerrados : null
}

export function formatarPercentual(valor: number | null): string {
  if (valor === null) return '-'
  return formatadorPercentual.format(valor)
}

export function iniciais(nome: string): string {
  return nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? '')
    .join('')
}
