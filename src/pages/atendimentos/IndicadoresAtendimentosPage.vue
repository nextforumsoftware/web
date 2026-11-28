<template>
  <q-page
    padding
    class="column gap-md container"
  >
    <div class="row justify-between items-center gap-sm">
      <div class="column">
        <h4 class="text-terciary text-bold q-my-sm">Indicadores</h4>
        <p class="text-terciary q-my-none">
          Quantas consultas viram contrato e de onde elas vêm
        </p>
      </div>
      <q-select
        v-model="periodo"
        outlined
        dense
        bg-color="white"
        label="Período"
        emit-value
        map-options
        :options="periodoOptions"
        style="min-width: 200px"
      />
    </div>

    <div
      v-if="isLoading && !dashboard"
      class="column items-center gap-md q-pa-xl"
    >
      <q-spinner-hourglass
        color="primary"
        size="4em"
      />
      <span class="text-grey-8">Carregando indicadores...</span>
    </div>

    <template v-else-if="dashboard">
      <div class="cards-grid">
        <ValorCard
          v-for="card in cards"
          :key="card.label"
          v-bind="card"
        />
      </div>

      <div class="paineis">
        <q-card
          flat
          bordered
        >
          <q-card-section class="row items-center gap-sm q-pb-sm">
            <q-icon
              name="view_kanban"
              size="20px"
              color="grey-7"
            />
            <span class="text-weight-bold text-grey-9">Funil do período</span>
          </q-card-section>

          <q-card-section class="column gap-md q-pt-none">
            <div
              v-for="linha in funil"
              :key="linha.etapa.value"
              class="column gap-xs"
            >
              <div class="row items-center no-wrap gap-sm">
                <q-icon
                  :name="linha.etapa.icon"
                  :color="linha.etapa.textColor"
                  size="18px"
                />
                <span class="col text-grey-9">{{ linha.etapa.label }}</span>
                <span class="text-weight-bold text-grey-9">
                  {{ linha.total }}
                </span>
              </div>
              <q-linear-progress
                rounded
                size="8px"
                track-color="grey-3"
                :color="linha.etapa.textColor"
                :value="linha.proporcao"
              />
            </div>
          </q-card-section>
        </q-card>

        <q-card
          flat
          bordered
        >
          <q-card-section class="row items-center gap-sm q-pb-sm">
            <q-icon
              name="event"
              size="20px"
              color="grey-7"
            />
            <span class="text-weight-bold text-grey-9">Próximos retornos</span>
          </q-card-section>

          <q-card-section
            v-if="dashboard.proximosRetornos.length === 0"
            class="text-grey-6 text-center q-py-lg"
          >
            Nenhum retorno agendado para os próximos 7 dias.
          </q-card-section>

          <q-list
            v-else
            separator
          >
            <q-item
              v-for="atendimento in dashboard.proximosRetornos"
              :key="atendimento.id"
              clickable
              @click="abrirFormulario(atendimento)"
            >
              <q-item-section>
                <q-item-label class="text-weight-medium text-grey-9">
                  {{ atendimento.nome }}
                </q-item-label>
                <q-item-label caption>
                  {{ getEtapaAtendimentoSettings(atendimento.etapa).label }}
                  <template v-if="atendimento.responsavel">
                    · {{ atendimento.responsavel.nome }}
                  </template>
                </q-item-label>
              </q-item-section>

              <q-item-section side>
                <div class="row items-center no-wrap gap-xs">
                  <q-badge
                    rounded
                    class="q-px-sm q-py-xs"
                    :color="retornoDe(atendimento).color"
                    :text-color="retornoDe(atendimento).textColor"
                  >
                    {{
                      formatarDataAbreviadaCurta(
                        atendimento.proximoContato ?? '',
                      )
                    }}
                    <q-tooltip>{{ retornoDe(atendimento).label }}</q-tooltip>
                  </q-badge>
                  <q-btn
                    v-if="linkWhatsapp(atendimento.telefone)"
                    flat
                    round
                    dense
                    size="sm"
                    icon="chat"
                    color="positive"
                    type="a"
                    target="_blank"
                    rel="noopener"
                    :href="linkWhatsapp(atendimento.telefone) ?? undefined"
                    @click.stop
                  >
                    <q-tooltip>Chamar no WhatsApp</q-tooltip>
                  </q-btn>
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>

        <ConversaoPorGrupoCard
          titulo="Por origem"
          icon="campaign"
          :linhas="porOrigem"
        />

        <ConversaoPorGrupoCard
          titulo="Por área"
          icon="gavel"
          :linhas="porArea"
        />

        <q-card
          flat
          bordered
        >
          <q-card-section class="row items-center gap-sm q-pb-sm">
            <q-icon
              name="block"
              size="20px"
              color="grey-7"
            />
            <span class="text-weight-bold text-grey-9">Motivos de perda</span>
          </q-card-section>

          <q-card-section
            v-if="motivosPerda.length === 0"
            class="text-grey-6 text-center q-py-lg"
          >
            Nenhum atendimento perdido no período.
          </q-card-section>

          <q-card-section
            v-else
            class="column gap-md q-pt-none"
          >
            <div
              v-for="linha in motivosPerda"
              :key="linha.label"
              class="column gap-xs"
            >
              <div class="row items-center no-wrap gap-sm">
                <span class="col ellipsis text-grey-9">{{ linha.label }}</span>
                <span class="text-weight-bold text-grey-9">
                  {{ linha.total }}
                </span>
              </div>
              <q-linear-progress
                rounded
                size="6px"
                color="grey-6"
                track-color="grey-3"
                :value="linha.proporcao"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useAtendimentoService } from '@/services'
import { useAcoesAtendimento } from '@/composables/useAcoesAtendimento'
import {
  EtapaAtendimentoSettings,
  PeriodoIndicadorEnum,
  PeriodoIndicadorSettings,
  SituacaoRetornoEnum,
  getEtapaAtendimentoSettings,
  getMotivoPerdaSettings,
  getOrigemAtendimentoSettings,
  getSituacaoRetornoSettings,
  type Atendimento,
  type DashboardAtendimentos,
} from '@/types/atendimentos/Atendimento'
import { getTipoAcaoProcessoSettings } from '@/types/processos/TipoAcaoProcessoEnum'
import ConversaoPorGrupoCard from '@/components/atendimentos/ConversaoPorGrupoCard.vue'
import ValorCard from '@/components/financeiro/ValorCard.vue'
import {
  formatarPercentual,
  intervaloDoPeriodo,
  linkWhatsapp,
  situacaoDoRetorno,
} from '@/utils/atendimento'
import { formatarDataAbreviadaCurta } from '@/utils/date'
import { formatarMoeda, todayIso } from '@/utils/financeiro'

const atendimentoService = useAtendimentoService()

const periodoOptions = Object.values(PeriodoIndicadorSettings)

const dashboard = ref<DashboardAtendimentos | null>(null)
const periodo = ref<PeriodoIndicadorEnum>(PeriodoIndicadorEnum.ESTE_MES)
const isLoading = ref(true)

const { abrirFormulario } = useAcoesAtendimento(load)

function proporcao(parte: number, todo: number): number {
  return todo > 0 ? parte / todo : 0
}

const cards = computed(() => {
  if (!dashboard.value) return []

  const indicadores = dashboard.value
  const encerrados = indicadores.contratados + indicadores.naoContratados

  return [
    {
      label: 'Atendimentos recebidos',
      valor: String(indicadores.recebidos),
      color: 'blue-1',
      textColor: 'primary',
      icon: 'support_agent',
      legenda: `${indicadores.emAndamento} em andamento`,
    },
    {
      label: 'Conversão',
      valor: formatarPercentual(indicadores.taxaConversao),
      color: 'green-1',
      textColor: 'positive',
      icon: 'handshake',
      legenda: `${indicadores.contratados} contratado(s) de ${encerrados} encerrado(s)`,
    },
    {
      label: 'Valor contratado',
      valor: formatarMoeda(indicadores.valorContratado),
      color: 'amber-1',
      textColor: 'amber-9',
      icon: 'payments',
      legenda: 'Soma das propostas fechadas',
    },
    {
      label: 'Retornos atrasados',
      valor: String(indicadores.retornosAtrasados),
      color: indicadores.retornosAtrasados > 0 ? 'red-1' : 'grey-2',
      textColor: indicadores.retornosAtrasados > 0 ? 'negative' : 'grey-8',
      icon: 'event_busy',
      legenda: `${indicadores.retornosHoje} para hoje`,
    },
  ]
})

const funil = computed(() => {
  if (!dashboard.value) return []

  const recebidos = dashboard.value.recebidos
  return dashboard.value.funil.map((linha) => ({
    etapa: EtapaAtendimentoSettings[linha.etapa],
    total: linha.total,
    proporcao: proporcao(linha.total, recebidos),
  }))
})

const porOrigem = computed(() =>
  (dashboard.value?.porOrigem ?? []).map((linha) => ({
    ...linha,
    label: getOrigemAtendimentoSettings(linha.origem).label,
  })),
)

const porArea = computed(() =>
  (dashboard.value?.porArea ?? []).map((linha) => ({
    ...linha,
    label: getTipoAcaoProcessoSettings(linha.area).label,
  })),
)

const motivosPerda = computed(() => {
  if (!dashboard.value) return []

  const naoContratados = dashboard.value.naoContratados
  return dashboard.value.motivosPerda.map((linha) => ({
    label: getMotivoPerdaSettings(linha.motivo)?.label ?? 'Não informado',
    total: linha.total,
    proporcao: proporcao(linha.total, naoContratados),
  }))
})

function retornoDe(atendimento: Atendimento) {
  const situacao =
    situacaoDoRetorno(atendimento.proximoContato, todayIso()) ??
    SituacaoRetornoEnum.AGENDADO
  return getSituacaoRetornoSettings(situacao)
}

let versaoDoDashboard = 0

async function load() {
  versaoDoDashboard += 1
  const versao = versaoDoDashboard

  isLoading.value = true
  try {
    const response = await atendimentoService.getDashboard(
      intervaloDoPeriodo(periodo.value, todayIso()),
    )
    if (versao !== versaoDoDashboard) return

    dashboard.value = response
  } catch (error) {
    console.error(error)
  } finally {
    if (versao === versaoDoDashboard) isLoading.value = false
  }
}

watch(periodo, load)

onMounted(load)
</script>

<style scoped>
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.paineis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
  align-items: start;
}
</style>
