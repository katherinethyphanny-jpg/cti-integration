<script setup>
defineProps({
  tipo: { type: String, default: "erro" }, // erro | sucesso | aviso | info
});
const estilos = {
  erro: "border-red-200 bg-red-50 text-red-700",
  sucesso: "border-emerald-200 bg-emerald-50 text-emerald-700",
  aviso: "border-amber-200 bg-amber-50 text-amber-800",
  info: "border-orange-200 bg-orange-50 text-orange-700",
};
</script>

<template>
  <div class="rounded-lg border px-4 py-3 text-sm" :class="estilos[tipo]" :role="tipo === 'erro' ? 'alert' : 'status'">
    <slot />
  </div>
</template>
