<script setup>
import { useDashboardStore } from "@/stores/dashboard";

defineProps({ comBusca: { type: Boolean, default: false } });
const store = useDashboardStore();
</script>

<template>
  <section class="card">
    <div class="card-barra"></div>
    <div class="mb-5 flex items-center justify-between gap-3">
      <h2 class="text-lg font-semibold text-slate-800">Filtros</h2>
      <button v-if="store.temFiltro" type="button" class="text-sm font-medium text-orange-500 transition hover:text-orange-600" @click="store.limparFiltros()">
        Limpar filtros
      </button>
    </div>

    <div class="grid gap-4 sm:grid-cols-2" :class="comBusca ? 'lg:grid-cols-4' : 'lg:grid-cols-3'">
      <div>
        <label for="f-nivel" class="rotulo text-xs uppercase tracking-wider text-slate-500">Nível do cliente</label>
        <select id="f-nivel" v-model="store.filtros.nivel" class="input">
          <option value="">Todos</option>
          <option v-for="n in store.opcoes.niveis" :key="n" :value="n">{{ n }}</option>
        </select>
      </div>
      <div>
        <label for="f-segmento" class="rotulo text-xs uppercase tracking-wider text-slate-500">Segmento</label>
        <select id="f-segmento" v-model="store.filtros.segmento" class="input">
          <option value="">Todos</option>
          <option v-for="s in store.opcoes.segmentos" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>
      <div>
        <label for="f-consultor" class="rotulo text-xs uppercase tracking-wider text-slate-500">Consultor</label>
        <input id="f-consultor" v-model="store.filtros.consultor" type="search" list="lista-consultores" placeholder="Pesquisar consultor" class="input" />
        <datalist id="lista-consultores">
          <option v-for="c in store.opcoes.consultores" :key="c" :value="c" />
        </datalist>
      </div>
      <div v-if="comBusca">
        <label for="f-busca" class="rotulo text-xs uppercase tracking-wider text-slate-500">Cliente</label>
        <input id="f-busca" v-model="store.filtros.busca" type="search" placeholder="Nome, código ou cidade" class="input" />
      </div>
    </div>
  </section>
</template>
