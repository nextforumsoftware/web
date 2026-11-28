<template>
  <q-card
    flat
    bordered
    draggable="true"
    class="atendimento-card cursor-pointer"
    :class="{ arrastando: isArrastando }"
    @dragstart="onDragStart"
    @dragend="isArrastando = false"
    @click="emit('abrir')"
  >
    <q-card-section class="column gap-sm q-pa-sm">
      <div class="row items-start no-wrap gap-xs">
        <div class="col text-weight-bold text-grey-9 ellipsis-2-lines">
          {{ atendimento.nome }}
        </div>

        <q-btn
          flat
          round
          dense
          size="sm"
          icon="more_vert"
          color="grey-6"
          @click.stop
        >
          <q-menu>
            <q-list
              dense
              style="min-width: 210px"
            >
              <q-item
                v-close-popup
                clickable
                @click="emit('abrir')"
              >
                <q-item-section avatar>
                  <q-icon name="edit" />
                </q-item-section>
                <q-item-section>Editar</q-item-section>
              </q-item>

              <q-item clickable>
                <q-item-section avatar>
                  <q-icon name="swap_horiz" />
                </q-item-section>
                <q-item-section>Mover para</q-item-section>
                <q-item-section side>
                  <q-icon name="keyboard_arrow_right" />
                </q-item-section>

                <q-menu
                  anchor="top end"
                  self="top start"
                >
                  <q-list dense>
                    <q-item
                      v-for="etapa in outrasEtapas"
                      :key="etapa.value"
                      v-close-popup="2"
                      clickable
                      @click="emit('mover', etapa.value)"
                    >
                      <q-item-section avatar>
                        <q-icon
                          :name="etapa.icon"
                          :color="etapa.textColor"
                        />
                      </q-item-section>
                      <q-item-section>{{ etapa.label }}</q-item-section>
                    </q-item>
                  </q-list>
                </q-menu>
              </q-item>

              <q-item
                v-if="isConvertivel"
                v-close-popup
                clickable
                @click="emit('converter')"
              >
                <q-item-section avatar>
                  <q-icon name="person_add" />
                </q-item-section>
                <q-item-section>Cadastrar como cliente</q-item-section>
              </q-item>

              <q-item
                v-if="atendimento.cliente"
                v-close-popup
                clickable
                :to="{
                  name: 'cliente-view',
                  params: { id: atendimento.cliente.id },
                }"
              >
                <q-item-section avatar>
                  <q-icon name="person" />
                </q-item-section>
                <q-item-section>Ver cliente</q-item-section>
              </q-item>

              <q-item
                v-if="whatsapp"
                v-close-popup
                clickable
                tag="a"
                :href="whatsapp"
                target="_blank"
                rel="noopener"
              >
                <q-item-section avatar>
                  <q-icon name="chat" />
                </q-item-section>
                <q-item-section>Chamar no WhatsApp</q-item-section>
              </q-item>

              <q-separator />

              <q-item
                v-close-popup
                clickable
                class="text-negative"
                @click="emit('excluir')"
              >
                <q-item-section avatar>
                  <q-icon name="delete_outline" />
                </q-item-section>
                <q-item-section>Excluir</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </div>

      <div class="row items-center gap-xs">
        <q-badge
          rounded
          class="q-px-sm q-py-xs text-weight-bold"
          :color="area.color"
          :text-color="area.textColor"
          :label="area.label"
        />
        <span class="text-caption text-grey-7">{{ origem.label }}</span>
      </div>

      <div
        v-if="atendimento.relato"
        class="text-caption text-grey-8 ellipsis-2-lines"
      >
        {{ atendimento.relato }}
      </div>

      <div
        v-if="motivoPerda"
        class="row items-center no-wrap gap-xs text-caption text-grey-7"
      >
        <q-icon
          name="block"
          size="14px"
        />
        <span class="ellipsis">{{ motivoPerda.label }}</span>
      </div>

      <div
        v-if="atendimento.cliente"
        class="row items-center no-wrap gap-xs text-caption text-positive"
      >
        <q-icon
          name="person"
          size="14px"
        />
        <span class="ellipsis">Cliente cadastrado</span>
      </div>

      <div class="row items-center justify-between no-wrap gap-xs">
        <span
          v-if="atendimento.valorProposta"
          class="text-caption text-weight-medium text-grey-9"
        >
          {{ formatarMoeda(atendimento.valorProposta) }}
        </span>
        <span
          v-else
          class="text-caption text-grey-6"
        >
          {{ formatarDataAbreviadaCurta(atendimento.dataAtendimento) }}
        </span>

        <div class="row items-center no-wrap gap-xs">
          <q-badge
            v-if="retorno"
            rounded
            class="q-px-sm q-py-xs"
            :color="retorno.color"
            :text-color="retorno.textColor"
          >
            <q-icon
              name="event"
              size="12px"
              class="q-mr-xs"
            />
            {{ formatarDataAbreviadaCurta(atendimento.proximoContato ?? '') }}
            <q-tooltip>{{ retorno.label }}</q-tooltip>
          </q-badge>

          <q-avatar
            v-if="atendimento.responsavel"
            size="22px"
            font-size="10px"
            color="primary"
            text-color="white"
          >
            {{ iniciais(atendimento.responsavel.nome) }}
            <q-tooltip>{{ atendimento.responsavel.nome }}</q-tooltip>
          </q-avatar>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  EtapaAtendimentoEnum,
  EtapaAtendimentoSettings,
  getMotivoPerdaSettings,
  getOrigemAtendimentoSettings,
  getSituacaoRetornoSettings,
  isEtapaAtiva,
  type Atendimento,
} from '@/types/atendimentos/Atendimento'
import { getTipoAcaoProcessoSettings } from '@/types/processos/TipoAcaoProcessoEnum'
import {
  TIPO_ARRASTE_ATENDIMENTO,
  iniciais,
  linkWhatsapp,
  situacaoDoRetorno,
} from '@/utils/atendimento'
import { formatarDataAbreviadaCurta } from '@/utils/date'
import { formatarMoeda } from '@/utils/financeiro'

const props = defineProps<{
  atendimento: Atendimento
  today: string
}>()

const emit = defineEmits<{
  (e: 'abrir'): void
  (e: 'mover', etapa: EtapaAtendimentoEnum): void
  (e: 'converter'): void
  (e: 'excluir'): void
}>()

const isArrastando = ref(false)

const area = computed(() => getTipoAcaoProcessoSettings(props.atendimento.area))
const origem = computed(() =>
  getOrigemAtendimentoSettings(props.atendimento.origem),
)
const motivoPerda = computed(() =>
  getMotivoPerdaSettings(props.atendimento.motivoPerda),
)
const whatsapp = computed(() => linkWhatsapp(props.atendimento.telefone))

const isConvertivel = computed(
  () =>
    !props.atendimento.cliente &&
    props.atendimento.etapa !== EtapaAtendimentoEnum.NAO_CONTRATADO,
)

const outrasEtapas = computed(() =>
  Object.values(EtapaAtendimentoSettings).filter(
    (etapa) => etapa.value !== props.atendimento.etapa,
  ),
)

const retorno = computed(() => {
  if (!isEtapaAtiva(props.atendimento.etapa)) return null

  const situacao = situacaoDoRetorno(
    props.atendimento.proximoContato,
    props.today,
  )
  return situacao ? getSituacaoRetornoSettings(situacao) : null
})

function onDragStart(event: DragEvent) {
  if (!event.dataTransfer) return

  event.dataTransfer.setData(TIPO_ARRASTE_ATENDIMENTO, props.atendimento.id)
  event.dataTransfer.effectAllowed = 'move'
  isArrastando.value = true
}
</script>

<style scoped lang="scss">
.atendimento-card {
  border-radius: 10px;
  transition: box-shadow 0.15s;

  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  &.arrastando {
    opacity: 0.5;
  }
}
</style>
