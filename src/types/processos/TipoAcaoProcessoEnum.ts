export enum TipoAcaoProcessoEnum {
  CIVEL = 'CIVEL',
  TRABALHISTA = 'TRABALHISTA',
  CRIMINAL = 'CRIMINAL',
  TRIBUTARIO = 'TRIBUTARIO',
  FAMILIA = 'FAMILIA',
  CONSUMIDOR = 'CONSUMIDOR',
  OUTROS = 'OUTROS',
}

export const TipoAcaoProcessoSettings = {
  CIVEL: {
    label: 'Cível',
    value: TipoAcaoProcessoEnum.CIVEL,
    color: 'indigo-1',
    textColor: 'indigo-9',
  },
  TRABALHISTA: {
    label: 'Trabalhista',
    value: TipoAcaoProcessoEnum.TRABALHISTA,
    color: 'orange-1',
    textColor: 'orange-9',
  },
  CRIMINAL: {
    label: 'Criminal',
    value: TipoAcaoProcessoEnum.CRIMINAL,
    color: 'red-1',
    textColor: 'red-9',
  },
  TRIBUTARIO: {
    label: 'Tributário',
    value: TipoAcaoProcessoEnum.TRIBUTARIO,
    color: 'teal-1',
    textColor: 'teal-9',
  },
  FAMILIA: {
    label: 'Família',
    value: TipoAcaoProcessoEnum.FAMILIA,
    color: 'pink-1',
    textColor: 'pink-8',
  },
  CONSUMIDOR: {
    label: 'Consumidor',
    value: TipoAcaoProcessoEnum.CONSUMIDOR,
    color: 'cyan-1',
    textColor: 'cyan-9',
  },
  OUTROS: {
    label: 'Outros',
    value: TipoAcaoProcessoEnum.OUTROS,
    color: 'grey-2',
    textColor: 'grey-8',
  },
}

export function getTipoAcaoProcessoSettings(tipo: TipoAcaoProcessoEnum) {
  return TipoAcaoProcessoSettings[tipo]
}
