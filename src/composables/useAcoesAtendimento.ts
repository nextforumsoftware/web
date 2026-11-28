import { useQuasar } from 'quasar'
import { useAtendimentoService } from '@/services'
import { useNotification } from '@/composables/useNotification'
import { getApiErrorMessage } from '@/utils/apiError'
import {
  EtapaAtendimentoEnum,
  getEtapaAtendimentoSettings,
  type Atendimento,
  type MotivoPerdaEnum,
} from '@/types/atendimentos/Atendimento'
import type { TipoClienteEnum } from '@/types/clientes/TipoClienteEnum'
import AtendimentoFormDialog from '@/components/atendimentos/AtendimentoFormDialog.vue'
import ConverterClienteDialog from '@/components/atendimentos/ConverterClienteDialog.vue'
import MotivoPerdaDialog from '@/components/atendimentos/MotivoPerdaDialog.vue'

export function useAcoesAtendimento(
  onAlterado: (etapasAfetadas: EtapaAtendimentoEnum[]) => void,
) {
  const $q = useQuasar()
  const atendimentoService = useAtendimentoService()
  const notification = useNotification()

  async function executar(
    atendimento: Atendimento,
    acao: () => Promise<Atendimento>,
    mensagemSucesso: (atualizado: Atendimento) => string,
  ) {
    try {
      const atualizado = await acao()
      notification.success(mensagemSucesso(atualizado))
      onAlterado([atendimento.etapa, atualizado.etapa])
    } catch (error) {
      notification.error(
        getApiErrorMessage(error, 'Erro ao atualizar atendimento.'),
      )
    }
  }

  function mensagemDeMovimento(atualizado: Atendimento): string {
    const etapa = getEtapaAtendimentoSettings(atualizado.etapa)
    return `Atendimento movido para ${etapa.label.toLowerCase()}.`
  }

  function mensagemDeConversao(atualizado: Atendimento): string {
    return `${atualizado.nome} agora é cliente do escritório.`
  }

  function alterarEtapa(
    atendimento: Atendimento,
    etapa: EtapaAtendimentoEnum,
    motivoPerda: MotivoPerdaEnum | null = null,
  ) {
    return executar(
      atendimento,
      () => atendimentoService.alterarEtapa(atendimento.id, etapa, motivoPerda),
      mensagemDeMovimento,
    )
  }

  function converterEmCliente(
    atendimento: Atendimento,
    tipoCliente: TipoClienteEnum,
  ) {
    return executar(
      atendimento,
      () => atendimentoService.converterEmCliente(atendimento.id, tipoCliente),
      mensagemDeConversao,
    )
  }

  function abrirFormulario(atendimento?: Atendimento) {
    $q.dialog({
      component: AtendimentoFormDialog,
      componentProps: { atendimento: atendimento ?? null },
    }).onOk((salvo: Atendimento) => {
      onAlterado(atendimento ? [atendimento.etapa, salvo.etapa] : [salvo.etapa])
    })
  }

  function converter(atendimento: Atendimento) {
    $q.dialog({
      component: ConverterClienteDialog,
      componentProps: { atendimento },
    }).onOk((tipoCliente: TipoClienteEnum | null) => {
      if (tipoCliente) converterEmCliente(atendimento, tipoCliente)
    })
  }

  function moverPara(atendimento: Atendimento, etapa: EtapaAtendimentoEnum) {
    if (atendimento.etapa === etapa) return

    if (etapa === EtapaAtendimentoEnum.NAO_CONTRATADO) {
      $q.dialog({
        component: MotivoPerdaDialog,
        componentProps: { nome: atendimento.nome },
      }).onOk((motivo: MotivoPerdaEnum) =>
        alterarEtapa(atendimento, etapa, motivo),
      )
      return
    }

    if (etapa === EtapaAtendimentoEnum.CONTRATADO && !atendimento.cliente) {
      $q.dialog({
        component: ConverterClienteDialog,
        componentProps: { atendimento, isMovendo: true },
      }).onOk((tipoCliente: TipoClienteEnum | null) =>
        tipoCliente
          ? converterEmCliente(atendimento, tipoCliente)
          : alterarEtapa(atendimento, etapa),
      )
      return
    }

    alterarEtapa(atendimento, etapa)
  }

  function excluir(atendimento: Atendimento) {
    $q.dialog({
      title: 'Excluir atendimento',
      message: `O atendimento de "${atendimento.nome}" será removido permanentemente.`,
      cancel: { label: 'Cancelar', flat: true, noCaps: true },
      ok: { label: 'Excluir', color: 'negative', noCaps: true },
      persistent: true,
    }).onOk(async () => {
      try {
        await atendimentoService.removeAtendimento(atendimento.id)
        notification.success('Atendimento excluído.')
        onAlterado([atendimento.etapa])
      } catch (error) {
        notification.error(
          getApiErrorMessage(error, 'Erro ao excluir atendimento.'),
        )
      }
    })
  }

  return {
    abrirFormulario,
    converter,
    moverPara,
    excluir,
  }
}
