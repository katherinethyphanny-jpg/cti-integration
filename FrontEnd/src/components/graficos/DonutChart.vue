<script setup>
import { computed } from "vue";

const props = defineProps({
  itens: { type: Array, required: true }, // [{ nome, total }]
  rotuloCentro: { type: String, default: "registros" },
});

const CORES = ["#f97316", "#fb923c", "#ea580c", "#fdba74", "#c2410c", "#fed7aa", "#9a3412"];

const total = computed(() => props.itens.reduce((s, i) => s + i.total, 0));
const fatias = computed(() => {
  let acumulado = 0;
  return props.itens.map((item, idx) => {
    const pct = total.value ? (item.total / total.value) * 100 : 0;
    const fatia = { ...item, pct, offset: acumulado, cor: CORES[idx % CORES.length] };
    acumulado += pct;
    return fatia;
  });
});
</script>

<template>
  <div class="flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
    <div class="relative h-36 w-36 shrink-0 sm:h-40 sm:w-40">
      <svg viewBox="0 0 36 36" class="h-full w-full -rotate-90" role="img" :aria-label="`Distribuição de ${total} ${rotuloCentro}`">
        <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f1f5f9" stroke-width="3.8" />
        <circle
          v-for="f in fatias"
          :key="f.nome"
          cx="18" cy="18" r="15.915" fill="transparent"
          :stroke="f.cor" stroke-width="3.8"
          :stroke-dasharray="`${f.pct} ${100 - f.pct}`"
          :stroke-dashoffset="-f.offset"
        />
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span class="text-xl font-bold text-slate-900">{{ total }}</span>
        <span class="text-[11px] text-slate-400">{{ rotuloCentro }}</span>
      </div>
    </div>
    <ul class="w-full space-y-2 sm:max-w-[220px]">
      <li v-for="f in fatias" :key="f.nome" class="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
        <span class="flex min-w-0 items-center gap-2">
          <span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ backgroundColor: f.cor }"></span>
          <span class="truncate text-slate-700">{{ f.nome }}</span>
        </span>
        <strong class="ml-2 text-slate-900">{{ Math.round(f.pct) }}%</strong>
      </li>
    </ul>
  </div>
</template>
