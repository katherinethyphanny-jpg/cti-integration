<template>
  <div class="min-h-screen bg-slate-50 text-slate-800">
    <header class="border-b bg-white px-8 py-5">
      <div class="mx-auto flex max-w-6xl items-center justify-between">
        <h1 class="text-xl font-bold">Insights Estratégicos</h1>
        <router-link to="/" class="text-sm text-slate-500">
          Voltar ao início
        </router-link>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-6 py-10">
      <h2 class="text-2xl font-bold">Importação e validação de dados</h2>
      <p class="mt-2 text-sm text-slate-500">
        Envie sua planilha para identificar erros e inconsistências.
      </p>

      <section class="mt-8 rounded-xl border bg-white p-8">
        <h3 class="font-semibold">Selecionar planilha</h3>
        <p class="mt-2 text-sm text-slate-500">
          Formatos aceitos: XLSX e XLS.
        </p>

        <input
          ref="inputArquivo"
          type="file"
          accept=".xlsx,.xls"
          class="mt-5 block w-full text-sm"
          @change="selecionarArquivo"
        />

        <p v-if="uploadStore.arquivo" class="mt-3 text-sm">
          Arquivo: {{ uploadStore.arquivo.name }}
        </p>

        <p v-if="uploadStore.carregando" class="mt-4 text-blue-600">
          Analisando planilha...
        </p>

        <p v-if="uploadStore.erro" class="mt-4 text-red-600">
          {{ uploadStore.erro }}
        </p>
      </section>

      <template v-if="uploadStore.dados.length > 0">
        <section class="mt-8 grid gap-4 sm:grid-cols-3">
          <div class="rounded-xl border bg-white p-6">
            <p class="text-sm text-slate-500">Registros encontrados</p>
            <p class="mt-2 text-3xl font-bold">
              {{ uploadStore.totalRegistros }}
            </p>
          </div>

          <div class="rounded-xl border bg-white p-6">
            <p class="text-sm text-slate-500">Problemas identificados</p>
            <p class="mt-2 text-3xl font-bold text-red-600">
              {{ uploadStore.totalErros }}
            </p>
          </div>

          <div class="rounded-xl border bg-white p-6">
            <p class="text-sm text-slate-500">Linhas com problemas</p>
            <p class="mt-2 text-3xl font-bold text-orange-500">
              {{ uploadStore.linhasComErro }}
            </p>
          </div>
        </section>

        <section class="mt-8 rounded-xl border bg-white p-8">
          <h3 class="text-lg font-bold">Relatório de validação</h3>

          <div
            v-if="uploadStore.problemas.length === 0"
            class="mt-5 rounded-lg bg-green-50 p-5 text-green-700"
          >
            Nenhum problema identificado na planilha!
          </div>

          <div v-else class="mt-5 overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead class="bg-slate-100">
                <tr>
                  <th class="p-3">Linha</th>
                  <th class="p-3">Coluna</th>
                  <th class="p-3">Valor encontrado</th>
                  <th class="p-3">Problema</th>
                  <th class="p-3">O que corrigir</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="(problema, indice) in uploadStore.problemas"
                  :key="indice"
                  class="border-b"
                >
                  <td class="p-3">{{ problema.linha }}</td>
                  <td class="p-3 font-medium">{{ problema.coluna }}</td>
                  <td class="p-3 text-red-600">
                    {{ problema.valor || "Vazio" }}
                  </td>
                  <td class="p-3">{{ problema.mensagem }}</td>
                  <td class="p-3 text-orange-600">
                    {{ problema.sugestao }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="mt-8 rounded-xl border bg-white p-8">
          <h3 class="text-lg font-bold">Pré-visualização da planilha</h3>

          <div class="mt-5 overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead class="bg-slate-100">
                <tr>
                  <th
                    v-for="coluna in colunas"
                    :key="coluna"
                    class="p-3"
                  >
                    {{ coluna }}
                  </th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="(linha, indice) in uploadStore.dados.slice(0, 5)"
                  :key="indice"
                  class="border-b"
                >
                  <td
                    v-for="coluna in colunas"
                    :key="coluna"
                    class="p-3"
                  >
                    {{ linha[coluna] ?? "-" }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="mt-8 rounded-xl border bg-white p-8">
          <h3 class="text-lg font-bold">Confirmar importação</h3>

          <p class="mt-2 text-sm text-slate-500">
            Somente as {{ uploadStore.dadosValidos.length }} linhas sem
            problemas serão enviadas. As linhas com problemas ficam de fora
            até serem corrigidas na planilha.
          </p>

          <button
            type="button"
            :disabled="confirmando || !uploadStore.dadosValidos.length"
            class="mt-5 rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            @click="confirmar"
          >
            {{ confirmando ? "Enviando..." : "Confirmar importação" }}
          </button>

          <div
            v-if="resultado"
            class="mt-5 rounded-lg bg-green-50 p-5 text-sm text-green-700"
          >
            Importação concluída: {{ resultado.enviadasAoEtl }} linhas enviadas.
            <span v-if="resultado.validacao.linhasComProblema">
              {{ resultado.validacao.linhasComProblema }} linha(s) foram
              recusadas pelo servidor. Veja o relatório de validação acima.
            </span>
          </div>
        </section>
      </template>

      <div class="mt-8 flex justify-end">
        <router-link
          to="/dashboard"
          class="rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white"
        >
          Ir para Dashboard
        </router-link>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useUploadStore } from "../stores/uploadStore";

const uploadStore = useUploadStore();
const inputArquivo = ref(null);

const confirmando = ref(false);
const resultado = ref(null);

const colunas = computed(() => {
  if (!uploadStore.dados.length) return [];
  return Object.keys(uploadStore.dados[0]);
});

function selecionarArquivo(event) {
  const arquivo = event.target.files[0];
  resultado.value = null;

  if (arquivo) {
    uploadStore.lerArquivo(arquivo);
  }
}

async function confirmar() {
  confirmando.value = true;
  resultado.value = null;

  const dados = await uploadStore.confirmarImportacao();
  if (dados) resultado.value = dados;

  confirmando.value = false;
}
</script>
