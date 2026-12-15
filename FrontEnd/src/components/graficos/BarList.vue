<script setup>
import { computed } from "vue";

const props = defineProps({
  itens: { type: Array, required: true }, // [{ nome, total }]
  formatar: { type: Function, default: (v) => v },
  limite: { type: Number, default: 8 },
  ranking: { type: Boolean, default: false },
});

const visiveis = computed(() => props.itens.slice(0, props.limite));
const maior = computed(() => Math.max(1, ...visiveis.value.map((i) => i.total)));
</script>

<template>
  <ul class="space-y-4">
    <li v-for="(item, i) in visiveis" :key="item.nome">
      <div class="mb-1.5 flex items-center justify-between gap-3 text-sm">
        <span class="flex min-w-0 items-center gap-2.5">
          <span
            v-if="ranking"
            class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
            :class="i === 0 ? 'bg-orange-500 text-white' : 'bg-orange-50 text-orange-600'"
          >{{ i + 1 }}</span>
          <span class="truncate text-slate-700" :title="item.nome">{{ item.nome }}</span>
        </span>
        <strong class="shrink-0 text-slate-900">{{ formatar(item.total) }}</strong>
      </div>
      <div class="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div class="h-full rounded-full bg-orange-500 transition-all duration-500" :style="{ width: `${(item.total / maior) * 100}%` }"></div>
      </div>
    </li>
  </ul>
  <p v-if="itens.length > limite" class="mt-4 text-xs text-slate-400">+ {{ itens.length - limite }} outros</p>
</template>
