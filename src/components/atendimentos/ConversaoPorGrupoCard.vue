<template>
  <q-card
    flat
    bordered
  >
    <q-card-section class="row items-center gap-sm q-pb-sm">
      <q-icon
        :name="icon"
        size="20px"
        color="grey-7"
      />
      <span class="text-weight-bold text-grey-9">{{ titulo }}</span>
    </q-card-section>

    <q-card-section
      v-if="linhas.length === 0"
      class="text-grey-6 text-center q-py-lg"
    >
      Nenhum atendimento no período.
    </q-card-section>

    <q-card-section
      v-else
      class="column gap-md q-pt-none"
    >
      <div
        v-for="linha in linhas"
        :key="linha.label"
        class="column gap-xs"
      >
        <div class="row items-center no-wrap gap-sm">
          <span class="col ellipsis text-grey-9">{{ linha.label }}</span>
          <span class="text-caption text-grey-7">
            {{ linha.recebidos }} recebido(s)
          </span>
          <span class="text-weight-bold text-grey-9 percentual">
            {{ formatarPercentual(taxaDeConversao(linha)) }}
          </span>
        </div>
        <q-linear-progress
          rounded
          size="6px"
          color="positive"
          track-color="grey-3"
          :value="taxaDeConversao(linha) ?? 0"
        />
        <span class="text-caption text-grey-6">
          {{ linha.contratados }} contratado(s) de
          {{ linha.contratados + linha.naoContratados }} encerrado(s)
        </span>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import type { ConversaoPorGrupo } from '@/types/atendimentos/Atendimento'
import { formatarPercentual, taxaDeConversao } from '@/utils/atendimento'

type LinhaConversao = ConversaoPorGrupo & { label: string }

defineProps<{
  titulo: string
  icon: string
  linhas: LinhaConversao[]
}>()
</script>

<style scoped>
.percentual {
  min-width: 40px;
  text-align: right;
}
</style>
