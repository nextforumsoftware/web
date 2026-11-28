<template>
  <q-dialog
    ref="dialogRef"
    :persistent="isMovendo"
    @hide="onDialogHide"
  >
    <q-card style="width: 480px; max-width: 95vw">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Cadastrar como cliente</div>
        <q-space />
        <q-btn
          icon="close"
          flat
          round
          dense
          @click="onDialogCancel"
        />
      </q-card-section>

      <q-card-section class="column gap-md">
        <p class="text-grey-8 q-mb-none">
          Os dados abaixo viram o cadastro do cliente, já com a pasta de
          documentos criada.
        </p>

        <div
          v-if="
            !isMovendo && atendimento.etapa !== EtapaAtendimentoEnum.CONTRATADO
          "
          class="row items-center no-wrap gap-sm bg-blue-1 text-primary text-body2 rounded-borders q-pa-sm"
        >
          <q-icon
            name="info"
            size="18px"
          />
          O atendimento também será marcado como contratado.
        </div>

        <q-list
          bordered
          separator
          class="rounded-borders"
        >
          <q-item
            v-for="dado in dados"
            :key="dado.label"
            dense
          >
            <q-item-section avatar>
              <q-icon
                :name="dado.icon"
                color="grey-6"
              />
            </q-item-section>
            <q-item-section>
              <q-item-label caption>{{ dado.label }}</q-item-label>
              <q-item-label>{{ dado.valor || 'Não informado' }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>

        <SelectComponent
          v-model="tipoCliente"
          label="Tipo de cliente *"
          :options="tipoClienteOptions"
        />

        <div class="row justify-end gap-sm">
          <q-btn
            v-if="isMovendo"
            flat
            no-caps
            label="Só mover"
            @click="onDialogOK(null)"
          />
          <q-btn
            v-else
            flat
            no-caps
            label="Cancelar"
            @click="onDialogCancel"
          />
          <q-btn
            unelevated
            color="primary"
            no-caps
            icon="person_add"
            label="Cadastrar cliente"
            @click="onDialogOK(tipoCliente)"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDialogPluginComponent } from 'quasar'
import {
  EtapaAtendimentoEnum,
  type Atendimento,
} from '@/types/atendimentos/Atendimento'
import {
  TipoClienteEnum,
  TipoClienteSettings,
} from '@/types/clientes/TipoClienteEnum'
import SelectComponent from '@/components/SelectComponent.vue'

const props = defineProps<{
  atendimento: Pick<Atendimento, 'nome' | 'email' | 'telefone' | 'etapa'>
  isMovendo?: boolean
}>()

defineEmits([...useDialogPluginComponent.emits])

const { dialogRef, onDialogHide, onDialogOK, onDialogCancel } =
  useDialogPluginComponent()

const tipoClienteOptions = Object.values(TipoClienteSettings)

const tipoCliente = ref<TipoClienteEnum>(TipoClienteEnum.PESSOA_FISICA)

const dados = computed(() => [
  { label: 'Nome', valor: props.atendimento.nome, icon: 'person' },
  { label: 'E-mail', valor: props.atendimento.email, icon: 'mail' },
  { label: 'Telefone', valor: props.atendimento.telefone, icon: 'call' },
])
</script>
