export enum TipoClienteEnum {
  PESSOA_FISICA = 'PESSOA_FISICA',
  PESSOA_JURIDICA = 'PESSOA_JURIDICA',
}

export const TipoClienteSettings = {
  PESSOA_FISICA: {
    label: 'Pessoa física',
    value: TipoClienteEnum.PESSOA_FISICA,
  },
  PESSOA_JURIDICA: {
    label: 'Pessoa jurídica',
    value: TipoClienteEnum.PESSOA_JURIDICA,
  },
}
