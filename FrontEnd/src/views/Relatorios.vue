<template>
  <div class="p-6 space-y-6">
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold">Relatórios Gerenciais</h1>
      <button
        @click="exportarCSV"
        class="bg-emerald-600 text-white px-4 py-2 rounded"
      >
        Exportar CSV
      </button>
    </div>

    <div
      class="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-lg shadow"
    >
      <select v-model="store.filtros.nivel" class="border p-2 rounded">
        <option value="">Todos os Níveis</option>
        <option value="A">Classe A</option>
        <option value="B">Classe B</option>
        <option value="C">Classe C</option>
      </select>
      <input
        v-model="store.filtros.segmento"
        placeholder="Filtrar segmento..."
        class="border p-2 rounded"
      />
      <input
        v-model="store.filtros.consultor"
        placeholder="Filtrar consultor..."
        class="border p-2 rounded"
      />
    </div>

    <div class="bg-white rounded-lg shadow overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead class="bg-slate-100 text-sm">
          <tr>
            <th class="p-3">Cód. Cliente</th>
            <th class="p-3">Consultor</th>
            <th class="p-3">Segmento</th>
            <th class="p-3">Nível</th>
            <th class="p-3">Faturamento</th>
            <th class="p-3">Serviço</th>
          </tr>
        </thead>
        <tbody class="divide-y text-sm">
          <tr v-for="item in store.registrosFiltrados" :key="item.id">
            <td class="p-3">{{ item.codigo_cliente }}</td>
            <td class="p-3">{{ item.consultor }}</td>
            <td class="p-3">{{ item.segmento }}</td>
            <td class="p-3 font-bold text-blue-600">
              {{ item.nivel_cliente }}
            </td>
            <td class="p-3">{{ item.faixa_faturamento }}</td>
            <td class="p-3">{{ item.servico }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { useDadosStore } from "@/stores/DadosStore";
const store = useDadosStore();

const exportarCSV = () => {
  const linhas = [
    ["Codigo", "Consultor", "Segmento", "Nivel", "Faturamento", "Servico"],
    ...store.registrosFiltrados.map((r) => [
      r.codigo_cliente,
      r.consultor,
      r.segmento,
      r.nivel_cliente,
      r.faixa_faturamento,
      r.servico,
    ]),
  ];
  const csv =
    "data:text/csv;charset=utf-8," + linhas.map((e) => e.join(";")).join("\n");
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csv));
  link.setAttribute("download", "relatorio.csv");
  link.click();
};
</script>
