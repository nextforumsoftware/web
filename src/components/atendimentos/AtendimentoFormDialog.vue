<template>
  <q-dialog
    ref="dialogRef"
    persistent
    @hide="onDialogHide"
  >
    <q-card style="width: 680px; max-width: 95vw">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">
          {{ atendimento ? 'Editar atendimento' : 'Novo atendimento' }}
        </div>
        <q-space />
        <q-btn
          icon="close"
          flat
          round
          dense
          @click="onDialogCancel"
        />
      </q-card-section>

      <q-card-section>
        <q-form
          class="column no-wrap gap-md"
          @submit="salvar"
        >
          <InputTextComponent
            v-model="form.nome"
            label="Nome do interessado *"
            outlined
            dense
            :rules="[(value) => !!value?.trim() || 'Nome é obrigatório']"
          />

          <div class="row gap-md">
            <div class="col-12 col-sm">
              <InputTextComponent
                v-model="form.telefone"
                label="Telefone / WhatsApp"
                outlined
                dense
              />
            </div>
            <div class="col-12 col-sm">
              <InputTextComponent
                v-model="form.email"
                label="E-mail"
                type="email"
                outlined
                dense
                :rules="[(value) => isEmailValido(value) || 'E-mail inválido']"
              />
            </div>
          </div>

          <div class="row gap-md">
            <div class="col-12 col-sm">
              <SelectComponent
                v-model="form.area"
                label="Área *"
                :options="areaOptions"
                :rules="[(value) => !!value || 'Área é obrigatória']"
              />
            </div>
            <div class="col-12 col-sm">
              <SelectComponent
                v-model="form.origem"
                label="Origem *"
                :options="origemOptions"
                :rules="[(value) => !!value || 'Origem é obrigatória']"
              />
            </div>
          </div>

          <div class="row gap-md">
            <div class="col-12 col-sm">
              <InputDateComponent
                v-model="form.dataAtendimento"
                label="Data do atendimento *"
                outlined
                dense
                :rules="[(value) => isDataValida(value) || 'Data inválida']"
              />
            </div>
            <div class="col-12 col-sm">
              <InputDateComponent
                v-model="form.proximoContato"
                label="Próximo retorno"
                outlined
                dense
                :rules="[
                  (value) => !value || isDataValida(value) || 'Data inválida',
                ]"
              />
            </div>
          </div>

          <div class="row gap-md">
            <div class="col-12 col-sm">
              <InputMoneyComponent
                v-model="form.valorProposta"
                label="Valor da proposta"
                outlined
                dense
              />
            </div>
            <div class="col-12 col-sm">
              <SelectComponent
                v-model="form.responsavelId"
                label="Responsável"
                :options="usuarioOptions"
                clearable
              />
            </div>
          </div>

          <div class="column">
            <p class="text-terciary text-bold q-mb-xs">
              Já é cliente do escritório?
            </p>
            <q-select
              v-model="form.clienteId"
              outlined
              dense
              use-input
              clearable
              emit-value
              map-options
              hide-bottom-space
              input-debounce="300"
              hint="Busque pelo nome para vincular quem já tem cadastro"
              :options="clienteOptions"
              @filter="buscarClientes"
            >
              <template #no-option>
                <q-item>
                  <q-item-section class="text-grey-6">
                    Nenhum cliente encontrado
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
          </div>

          <InputTextComponent
            v-model="form.relato"
            label="Relato do caso"
            type="textarea"
            outlined
            dense
          />

          <div class="row justify-end gap-sm">
            <q-btn
              flat
              no-caps
              label="Cancelar"
              @click="onDialogCancel"
            />
            <q-btn
              unelevated
              color="primary"
              no-caps
              :label="atendimento ? 'Atualizar' : 'Salvar'"
              type="submit"
              :loading="isLoading"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useDialogPluginComponent } from 'quasar'
import {
  useAtendimentoService,
  useClienteService,
  useUsuarioService,
} from '@/services'
import { useNotification } from '@/composables/useNotification'
import {
  OrigemAtendimentoSettings,
  type Atendimento,
  type AtendimentoPayload,
  type OrigemAtendimentoEnum,
} from '@/types/atendimentos/Atendimento'
import {
  TipoAcaoProcessoSettings,
  type TipoAcaoProcessoEnum,
} from '@/types/processos/TipoAcaoProcessoEnum'
import type { Cliente } from '@/types/clientes/Cliente'
import type { Usuario } from '@/types/usuarios/Usuario'
import InputDateComponent from '@/components/InputDateComponent.vue'
import InputMoneyComponent from '@/components/InputMoneyComponent.vue'
import InputTextComponent from '@/components/InputTextComponent.vue'
import SelectComponent from '@/components/SelectComponent.vue'
import { brToIso, isoToBr } from '@/utils/date'
import { paraValorDoInput, todayIso } from '@/utils/financeiro'
import { getApiErrorMessage } from '@/utils/apiError'

type AtendimentoForm = {
  nome: string
  telefone: string
  email: string
  area: TipoAcaoProcessoEnum | null
  origem: OrigemAtendimentoEnum | null
  relato: string
  dataAtendimento: string
  proximoContato: string
  valorProposta: string
  responsavelId: string | null
  clienteId: string | null
}

type SelectOption = { label: string; value: string }

const props = defineProps<{
  atendimento?: Atendimento | null
}>()

defineEmits([...useDialogPluginComponent.emits])

const { dialogRef, onDialogHide, onDialogOK, onDialogCancel } =
  useDialogPluginComponent()

const atendimentoService = useAtendimentoService()
const clienteService = useClienteService()
const usuarioService = useUsuarioService()
const notification = useNotification()

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const FORMATO_DATA_BR = /^\d{2}\/\d{2}\/\d{4}$/

const areaOptions = Object.values(TipoAcaoProcessoSettings)
const origemOptions = Object.values(OrigemAtendimentoSettings)

const usuarioOptions = ref<SelectOption[]>(vinculoAtual('responsavel'))
const clienteOptions = ref<SelectOption[]>(vinculoAtual('cliente'))
const clienteSelecionado = ref<SelectOption | null>(
  vinculoAtual('cliente')[0] ?? null,
)
const isLoading = ref(false)

function vinculoAtual(campo: 'responsavel' | 'cliente'): SelectOption[] {
  const vinculo = props.atendimento?.[campo]
  return vinculo ? [{ label: vinculo.nome, value: vinculo.id }] : []
}

function formVazio(): AtendimentoForm {
  return {
    nome: '',
    telefone: '',
    email: '',
    area: null,
    origem: null,
    relato: '',
    dataAtendimento: isoToBr(todayIso()),
    proximoContato: '',
    valorProposta: '0.00',
    responsavelId: null,
    clienteId: null,
  }
}

function formDoAtendimento(atendimento: Atendimento): AtendimentoForm {
  return {
    nome: atendimento.nome,
    telefone: atendimento.telefone ?? '',
    email: atendimento.email ?? '',
    area: atendimento.area,
    origem: atendimento.origem,
    relato: atendimento.relato ?? '',
    dataAtendimento: isoToBr(atendimento.dataAtendimento),
    proximoContato: isoToBr(atendimento.proximoContato),
    valorProposta: paraValorDoInput(atendimento.valorProposta),
    responsavelId: atendimento.responsavelId,
    clienteId: atendimento.clienteId,
  }
}

const form = ref<AtendimentoForm>(
  props.atendimento ? formDoAtendimento(props.atendimento) : formVazio(),
)

function isEmailValido(valor: string): boolean {
  return !valor?.trim() || FORMATO_EMAIL.test(valor.trim())
}

function isDataValida(valor: string | null): boolean {
  if (!valor || !FORMATO_DATA_BR.test(valor)) return false

  const [dia, mes, ano] = valor.split('/').map(Number)
  const data = new Date(Date.UTC(ano ?? 0, (mes ?? 1) - 1, dia ?? 1))
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === (mes ?? 1) - 1 &&
    data.getUTCDate() === dia
  )
}

function mesclarOpcoes(
  atuais: SelectOption[],
  carregadas: SelectOption[],
): SelectOption[] {
  const faltantes = atuais.filter(
    (atual) => !carregadas.some((opcao) => opcao.value === atual.value),
  )
  return [...faltantes, ...carregadas]
}

function paraOpcaoDeUsuario(usuario: Usuario): SelectOption {
  return { label: usuario.nome, value: usuario.id }
}

function paraOpcaoDeCliente(cliente: Cliente): SelectOption {
  return { label: cliente.nome, value: cliente.id }
}

async function buscarClientes(
  termo: string,
  update: (callback: () => void) => void,
  abort: () => void,
) {
  try {
    const termoDaBusca = termo.trim()
    const response = await clienteService.getAll({
      page: 1,
      rpp: 20,
      ...(termoDaBusca && { term: termoDaBusca }),
    })
    const clientes: Cliente[] = response.list
    const selecionado = clienteSelecionado.value
      ? [clienteSelecionado.value]
      : []

    update(() => {
      clienteOptions.value = mesclarOpcoes(
        selecionado,
        clientes.map(paraOpcaoDeCliente),
      )
    })
  } catch (error) {
    console.error(error)
    abort()
  }
}

function montarPayload(): AtendimentoPayload {
  const valorProposta = Number(form.value.valorProposta)

  return {
    nome: form.value.nome,
    telefone: form.value.telefone,
    email: form.value.email,
    area: form.value.area,
    origem: form.value.origem,
    relato: form.value.relato,
    dataAtendimento: brToIso(form.value.dataAtendimento),
    proximoContato: form.value.proximoContato
      ? brToIso(form.value.proximoContato)
      : null,
    valorProposta: valorProposta > 0 ? valorProposta : null,
    responsavelId: form.value.responsavelId,
    clienteId: form.value.clienteId,
  }
}

async function salvar() {
  isLoading.value = true
  try {
    const payload = montarPayload()

    const salvo = props.atendimento
      ? await atendimentoService.updateAtendimento(
          props.atendimento.id,
          payload,
        )
      : await atendimentoService.createAtendimento(payload)

    notification.success(
      props.atendimento ? 'Atendimento atualizado!' : 'Atendimento cadastrado!',
    )
    onDialogOK(salvo)
  } catch (error) {
    notification.error(getApiErrorMessage(error, 'Erro ao salvar atendimento.'))
  } finally {
    isLoading.value = false
  }
}

watch(
  () => form.value.clienteId,
  (clienteId) => {
    clienteSelecionado.value =
      clienteOptions.value.find((opcao) => opcao.value === clienteId) ?? null
  },
)

onMounted(async () => {
  try {
    const response = await usuarioService.getAll({ page: 1, rpp: 100 })
    const usuarios: Usuario[] = response.list

    usuarioOptions.value = mesclarOpcoes(
      usuarioOptions.value,
      usuarios.filter((usuario) => usuario.ativo).map(paraOpcaoDeUsuario),
    )
  } catch (error) {
    console.error(error)
  }
})
</script>
