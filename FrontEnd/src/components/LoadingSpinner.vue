<script setup>
defineProps({ texto: { type: String, default: "Carregando..." } });
</script>

<template>
  <div class="flex items-center justify-center gap-3 py-10 text-sm font-medium text-orange-600" role="status">
    <span class="h-5 w-5 animate-spin rounded-full border-2 border-orange-200 border-t-orange-500"></span>
    {{ texto }}
  </div>
</template>
