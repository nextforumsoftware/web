import type { TipoClienteEnum } from "./TipoClienteEnum";

export interface Cliente {
  id: string,
  nome: string,
  email?: string,
  telefone?: string,
  cpfCnpj?: string | null,
  tipoCliente: TipoClienteEnum,
  status: boolean,
  observacoes?: string,
}
