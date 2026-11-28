<template>
  <q-dialog
    ref="dialogRef"
    persistent
    @hide="onDialogHide"
  >
    <q-card style="width: 460px; max-width: 95vw">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Não contratado</div>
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
          class="column gap-md"
          @submit="onDialogOK(motivo)"
        >
          <p class="text-grey-8 q-mb-none">
            Por que {{ nome }} não fechou com o escritório?
          </p>

          <SelectComponent
            v-model="motivo"
            label="Motivo *"
            :options="motivoOptions"
            :rules="[(value) => !!value || 'Informe o motivo']"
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
              label="Confirmar"
              type="submit"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useDialogPluginComponent } from 'quasar'
import {
  MotivoPerdaSettings,
  type MotivoPerdaEnum,
} from '@/types/atendimentos/Atendimento'
import SelectComponent from '@/components/SelectComponent.vue'

defineProps<{
  nome: string
}>()

defineEmits([...useDialogPluginComponent.emits])

const { dialogRef, onDialogHide, onDialogOK, onDialogCancel } =
  useDialogPluginComponent()

const motivoOptions = Object.values(MotivoPerdaSettings)

const motivo = ref<MotivoPerdaEnum | null>(null)
</script>
