<script setup>
defineProps({
  rotulo: { type: String, required: true },
  valor: { type: [String, Number], required: true },
  cor: { type: String, default: "text-slate-900" },
  barra: { type: String, default: "bg-orange-400" },
  dica: { type: String, default: "" },
});
</script>

<template>
  <div class="min-w-0 rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
    <div class="mb-4 h-1 w-10 rounded-full" :class="barra"></div>
    <p class="text-sm text-slate-500">{{ rotulo }}</p>
    <p class="mt-2 truncate text-2xl font-bold sm:text-3xl" :class="cor" :title="String(valor)">{{ valor }}</p>
    <p v-if="dica" class="mt-1 truncate text-xs text-slate-400">{{ dica }}</p>
  </div>
</template>
