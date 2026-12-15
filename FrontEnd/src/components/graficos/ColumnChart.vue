<script setup>
import { computed } from "vue";

const props = defineProps({
  itens: { type: Array, required: true }, // [{ nome, total }]
  formatar: { type: Function, default: (v) => v },
  rotular: { type: Function, default: (n) => n },
  limite: { type: Number, default: 8 },
});

const visiveis = computed(() => props.itens.slice(0, props.limite));
const maior = computed(() => Math.max(1, ...visiveis.value.map((i) => i.total)));
</script>

<template>
  <div class="overflow-x-auto">
    <div class="min-w-[320px]">
      <div class="flex h-48 items-end justify-around gap-2 border-b border-slate-200 pt-6 sm:gap-3">
        <div v-for="item in visiveis" :key="item.nome" class="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
          <span class="mb-2 whitespace-nowrap text-[10px] font-semibold text-slate-600 sm:text-[11px]">{{ formatar(item.total) }}</span>
          <div
            class="w-full max-w-[40px] rounded-t-md bg-orange-500 transition-all duration-500"
            :style="{ height: `${Math.max(4, (item.total / maior) * 100)}%` }"
            :title="`${rotular(item.nome)}: ${formatar(item.total)}`"
          ></div>
        </div>
      </div>
      <div class="mt-3 flex justify-around gap-2 sm:gap-3">
        <span v-for="item in visiveis" :key="item.nome" class="min-w-0 flex-1 truncate text-center text-[11px] text-slate-500 sm:text-xs" :title="rotular(item.nome)">
          {{ rotular(item.nome) }}
        </span>
      </div>
    </div>
  </div>
</template>
