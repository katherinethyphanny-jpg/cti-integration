<script setup>
defineProps({
  titulo: { type: String, required: true },
  descricao: { type: String, default: "" },
  selo: { type: String, default: "" },
  vazio: { type: Boolean, default: false },
});
</script>

<template>
  <section class="card min-w-0 transition hover:shadow-md">
    <div class="card-barra"></div>
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <h3 class="text-base font-semibold text-slate-800 sm:text-lg">{{ titulo }}</h3>
        <p v-if="descricao" class="mt-1 text-xs text-slate-500">{{ descricao }}</p>
      </div>
      <span v-if="selo" class="shrink-0 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">{{ selo }}</span>
    </div>
    <p v-if="vazio" class="mt-6 text-sm text-slate-400">Sem dados para exibir.</p>
    <div v-else class="mt-6"><slot /></div>
  </section>
</template>
