<script setup>
defineProps({
  titulo: { type: String, required: true },
  descricao: { type: String, default: "" },
});
</script>

<template>
  <div class="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center sm:p-10">
    <div class="mx-auto mb-4 h-1 w-10 rounded-full bg-orange-400"></div>
    <h2 class="text-lg font-semibold text-slate-800">{{ titulo }}</h2>
    <p v-if="descricao" class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{{ descricao }}</p>
    <div v-if="$slots.default" class="mt-6 flex flex-wrap justify-center gap-3"><slot /></div>
  </div>
</template>
