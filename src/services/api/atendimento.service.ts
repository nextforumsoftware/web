import { useApi } from '@/composables/useApi'
import type {
  Atendimento,
  AtendimentoPayload,
  DashboardAtendimentos,
  EtapaAtendimentoEnum,
  MotivoPerdaEnum,
} from '@/types/atendimentos/Atendimento'
import type { TipoClienteEnum } from '@/types/clientes/TipoClienteEnum'

type Paginado<T> = {
  list: T[]
  more: boolean
  page: number
  rpp: number
  total: number
}

export function useAtendimentoService() {
  const api = useApi()

  async function getAtendimentos(params = {}): Promise<Paginado<Atendimento>> {
    const response = await api.get('/atendimentos', { params })
    return response.data
  }

  async function getAtendimento(id: string): Promise<Atendimento> {
    const response = await api.get(`/atendimentos/${id}`)
    return response.data
  }

  async function createAtendimento(
    data: AtendimentoPayload,
  ): Promise<Atendimento> {
    const response = await api.post('/atendimentos', data)
    return response.data
  }

  async function updateAtendimento(
    id: string,
    data: AtendimentoPayload,
  ): Promise<Atendimento> {
    const response = await api.put(`/atendimentos/${id}`, data)
    return response.data
  }

  async function alterarEtapa(
    id: string,
    etapa: EtapaAtendimentoEnum,
    motivoPerda: MotivoPerdaEnum | null = null,
  ): Promise<Atendimento> {
    const response = await api.patch(`/atendimentos/${id}/etapa`, {
      etapa,
      motivoPerda,
    })
    return response.data
  }

  async function converterEmCliente(
    id: string,
    tipoCliente: TipoClienteEnum,
  ): Promise<Atendimento> {
    const response = await api.post(`/atendimentos/${id}/converter`, {
      tipoCliente,
    })
    return response.data
  }

  async function removeAtendimento(id: string): Promise<void> {
    await api.delete(`/atendimentos/${id}`)
  }

  async function getDashboard(params: {
    inicio: string
    fim: string
  }): Promise<DashboardAtendimentos> {
    const response = await api.get('/atendimentos/dashboard', { params })
    return response.data
  }

  return {
    getAtendimentos,
    getAtendimento,
    createAtendimento,
    updateAtendimento,
    alterarEtapa,
    converterEmCliente,
    removeAtendimento,
    getDashboard,
  }
}
