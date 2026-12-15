<script setup>
defineProps({
  selo: { type: String, default: "" },
  titulo: { type: String, required: true },
  descricao: { type: String, default: "" },
});
</script>

<template>
  <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
    <div class="min-w-0">
      <span v-if="selo" class="badge">{{ selo }}</span>
      <h1 class="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl md:text-4xl">{{ titulo }}</h1>
      <p v-if="descricao" class="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">{{ descricao }}</p>
    </div>
    <div v-if="$slots.default" class="flex shrink-0 flex-wrap items-center gap-3">
      <slot />
    </div>
  </div>
</template>
