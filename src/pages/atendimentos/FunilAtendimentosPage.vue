<template>
  <q-page
    padding
    class="column gap-md container"
  >
    <div class="row justify-between items-center gap-sm">
      <div class="column">
        <h4 class="text-terciary text-bold q-my-sm">Atendimentos</h4>
        <p class="text-terciary q-my-none">
          Da primeira consulta ao contrato fechado
        </p>
      </div>
      <q-btn
        color="secondary"
        icon="add_circle"
        label="Novo atendimento"
        style="max-width: 220px"
        @click="abrirFormulario()"
      />
    </div>

    <div class="row gap-sm">
      <q-input
        v-model="filters.term"
        class="col-12 col-md"
        outlined
        dense
        bg-color="white"
        placeholder="Buscar por nome, telefone ou e-mail..."
        clearable
        clear-icon="close"
      >
        <template #prepend>
          <q-icon
            name="search"
            size="18px"
          />
        </template>
      </q-input>

      <q-select
        v-model="filters.area"
        class="col"
        outlined
        dense
        bg-color="white"
        label="Área"
        clearable
        emit-value
        map-options
        :options="areaOptions"
      />

      <q-select
        v-model="filters.origem"
        class="col"
        outlined
        dense
        bg-color="white"
        label="Origem"
        clearable
        emit-value
        map-options
        :options="origemOptions"
      />

      <q-select
        v-model="filters.responsavelId"
        class="col"
        outlined
        dense
        bg-color="white"
        label="Responsável"
        clearable
        emit-value
        map-options
        :options="usuarioOptions"
      />
    </div>

    <div class="funil">
      <div
        v-for="etapa in etapas"
        :key="etapa.value"
        class="funil-coluna column no-wrap gap-sm"
        :class="{ 'funil-coluna-destino': colunaDestino === etapa.value }"
        @dragover.prevent="onDragOver(etapa.value, $event)"
        @dragleave="onDragLeave(etapa.value, $event)"
        @drop.prevent="onDrop(etapa.value, $event)"
      >
        <div class="row items-center no-wrap gap-xs q-px-xs">
          <q-icon
            :name="etapa.icon"
            :color="etapa.textColor"
            size="18px"
          />
          <span class="text-weight-bold text-grey-9 ellipsis">
            {{ etapa.label }}
          </span>
          <q-space />
          <q-badge
            rounded
            :color="etapa.color"
            :text-color="etapa.textColor"
            :label="colunas[etapa.value].total"
          />
        </div>

        <div
          v-if="colunas[etapa.value].isLoading"
          class="row justify-center q-pa-md"
        >
          <q-spinner-dots
            color="primary"
            size="32px"
          />
        </div>

        <template v-else>
          <AtendimentoCard
            v-for="atendimento in colunas[etapa.value].atendimentos"
            :key="atendimento.id"
            :atendimento="atendimento"
            :today="today"
            @abrir="abrirFormulario(atendimento)"
            @mover="(novaEtapa) => moverPara(atendimento, novaEtapa)"
            @converter="converter(atendimento)"
            @excluir="excluir(atendimento)"
          />

          <div
            v-if="colunas[etapa.value].atendimentos.length === 0"
            class="funil-vazio text-caption text-grey-6 text-center q-pa-md"
          >
            {{ mensagemVazia(etapa.value) }}
          </div>

          <q-btn
            v-if="colunas[etapa.value].more"
            flat
            dense
            no-caps
            color="primary"
            label="Carregar mais"
            :loading="colunas[etapa.value].isLoadingMore"
            @click="carregarMais(etapa.value)"
          />
        </template>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { debounce } from 'quasar'
import { useAtendimentoService, useUsuarioService } from '@/services'
import { useAcoesAtendimento } from '@/composables/useAcoesAtendimento'
import {
  EtapaAtendimentoEnum,
  EtapaAtendimentoSettings,
  OrigemAtendimentoSettings,
  isEtapaAtiva,
  type Atendimento,
  type OrigemAtendimentoEnum,
} from '@/types/atendimentos/Atendimento'
import {
  TipoAcaoProcessoSettings,
  type TipoAcaoProcessoEnum,
} from '@/types/processos/TipoAcaoProcessoEnum'
import type { Usuario } from '@/types/usuarios/Usuario'
import AtendimentoCard from '@/components/atendimentos/AtendimentoCard.vue'
import { TIPO_ARRASTE_ATENDIMENTO } from '@/utils/atendimento'
import { todayIso } from '@/utils/financeiro'

type ColunaFunil = {
  atendimentos: Atendimento[]
  total: number
  more: boolean
  page: number
  isLoading: boolean
  isLoadingMore: boolean
  versao: number
}

type SelectOption = { label: string; value: string }

const atendimentoService = useAtendimentoService()
const usuarioService = useUsuarioService()

const rpp = 20
const today = todayIso()
const etapas = Object.values(EtapaAtendimentoSettings)
const areaOptions = Object.values(TipoAcaoProcessoSettings)
const origemOptions = Object.values(OrigemAtendimentoSettings)

const usuarioOptions = ref<SelectOption[]>([])
const colunaDestino = ref<EtapaAtendimentoEnum | null>(null)

const filters = reactive({
  term: '',
  area: null as TipoAcaoProcessoEnum | null,
  origem: null as OrigemAtendimentoEnum | null,
  responsavelId: null as string | null,
})

function colunaVazia(): ColunaFunil {
  return {
    atendimentos: [],
    total: 0,
    more: false,
    page: 1,
    isLoading: true,
    isLoadingMore: false,
    versao: 0,
  }
}

const colunas = reactive<Record<EtapaAtendimentoEnum, ColunaFunil>>({
  NOVO: colunaVazia(),
  EM_ANALISE: colunaVazia(),
  PROPOSTA_ENVIADA: colunaVazia(),
  CONTRATADO: colunaVazia(),
  NAO_CONTRATADO: colunaVazia(),
})

const { abrirFormulario, converter, moverPara, excluir } =
  useAcoesAtendimento(recarregarColunas)

function activeFilters() {
  return {
    ...(filters.term?.trim() && { term: filters.term.trim() }),
    ...(filters.area && { area: filters.area }),
    ...(filters.origem && { origem: filters.origem }),
    ...(filters.responsavelId && { responsavelId: filters.responsavelId }),
  }
}

function mensagemVazia(etapa: EtapaAtendimentoEnum): string {
  if (etapa === EtapaAtendimentoEnum.NOVO) {
    return 'Cadastre a próxima consulta para acompanhar até o contrato.'
  }
  if (isEtapaAtiva(etapa)) return 'Arraste um atendimento para cá.'
  return 'Nenhum atendimento encerrado aqui.'
}

async function carregarColuna(etapa: EtapaAtendimentoEnum) {
  const coluna = colunas[etapa]
  coluna.versao += 1
  const versao = coluna.versao

  coluna.isLoading = true
  try {
    const response = await atendimentoService.getAtendimentos({
      page: 1,
      rpp,
      etapa,
      ...activeFilters(),
    })
    if (versao !== coluna.versao) return

    coluna.atendimentos = response.list
    coluna.total = response.total
    coluna.more = response.more
    coluna.page = response.page
  } catch (error) {
    console.error(error)
  } finally {
    if (versao === coluna.versao) coluna.isLoading = false
  }
}

async function carregarMais(etapa: EtapaAtendimentoEnum) {
  const coluna = colunas[etapa]
  const versao = coluna.versao
  const proximaPagina = coluna.page + 1

  coluna.isLoadingMore = true
  try {
    const response = await atendimentoService.getAtendimentos({
      page: proximaPagina,
      rpp,
      etapa,
      ...activeFilters(),
    })
    if (versao !== coluna.versao) return

    const idsCarregados = new Set(
      coluna.atendimentos.map((atendimento) => atendimento.id),
    )
    const novos = response.list.filter(
      (atendimento) => !idsCarregados.has(atendimento.id),
    )

    coluna.atendimentos = coluna.atendimentos.concat(novos)
    coluna.total = response.total
    coluna.more = response.more
    coluna.page = proximaPagina
  } catch (error) {
    console.error(error)
  } finally {
    coluna.isLoadingMore = false
  }
}

function recarregarColunas(etapasAfetadas: EtapaAtendimentoEnum[]) {
  new Set(etapasAfetadas).forEach((etapa) => carregarColuna(etapa))
}

function recarregarTudo() {
  recarregarColunas(Object.values(EtapaAtendimentoEnum))
}

function buscarAtendimento(id: string): Atendimento | undefined {
  return Object.values(colunas)
    .flatMap((coluna) => coluna.atendimentos)
    .find((atendimento) => atendimento.id === id)
}

function isArrasteDeAtendimento(event: DragEvent): boolean {
  return Boolean(event.dataTransfer?.types.includes(TIPO_ARRASTE_ATENDIMENTO))
}

function onDragOver(etapa: EtapaAtendimentoEnum, event: DragEvent) {
  if (!isArrasteDeAtendimento(event)) return

  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  colunaDestino.value = etapa
}

function onDragLeave(etapa: EtapaAtendimentoEnum, event: DragEvent) {
  const coluna = event.currentTarget as HTMLElement
  if (coluna.contains(event.relatedTarget as Node | null)) return
  if (colunaDestino.value === etapa) colunaDestino.value = null
}

function onDrop(etapa: EtapaAtendimentoEnum, event: DragEvent) {
  colunaDestino.value = null

  const id = event.dataTransfer?.getData(TIPO_ARRASTE_ATENDIMENTO)
  const atendimento = id ? buscarAtendimento(id) : undefined
  if (atendimento) moverPara(atendimento, etapa)
}

watch(filters, debounce(recarregarTudo, 500), { deep: true })

onMounted(async () => {
  recarregarTudo()

  try {
    const response = await usuarioService.getAll({ page: 1, rpp: 100 })
    const usuarios: Usuario[] = response.list
    usuarioOptions.value = usuarios.map((usuario) => ({
      label: usuario.nome,
      value: usuario.id,
    }))
  } catch (error) {
    console.error(error)
  }
})
</script>

<style scoped lang="scss">
.funil {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(208px, 1fr);
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 8px;
}

.funil-coluna {
  min-height: 240px;
  padding: 10px 8px;
  border-radius: 12px;
  border: 2px dashed transparent;
  background-color: #eceff1;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}

.funil-coluna-destino {
  border-color: var(--q-primary);
  background-color: #e3eaf3;
}

.funil-vazio {
  border: 1px dashed #cfd8dc;
  border-radius: 10px;
}
</style>
