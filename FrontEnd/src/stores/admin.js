import { defineStore } from "pinia";
import { computed, ref } from "vue";
import api, { mensagemDeErro } from "@/services/api";
import { normalizar } from "@/utils/formatacao";

/** Aprovação de cadastros (somente ADMIN). */
export const useAdminStore = defineStore("admin", () => {
  const pendentes = ref([]);
  const busca = ref("");
  const carregando = ref(false);
  const processandoId = ref(null);
  const erro = ref("");
  const mensagem = ref("");

  const filtrados = computed(() => {
    const termo = normalizar(busca.value);
    if (!termo) return pendentes.value;
    return pendentes.value.filter(
      (u) => normalizar(u.nome).includes(termo) || normalizar(u.email).includes(termo)
    );
  });

  async function carregar() {
    erro.value = "";
    carregando.value = true;
    try {
      const { data } = await api.get("/api/admin/cadastros/pendentes");
      pendentes.value = data;
    } catch (e) {
      erro.value = mensagemDeErro(e, "Não foi possível carregar as solicitações.");
    } finally {
      carregando.value = false;
    }
  }

  /** acao: "aprovar" | "rejeitar" */
  async function decidir(usuario, acao) {
    erro.value = "";
    mensagem.value = "";
    processandoId.value = usuario.id;
    try {
      await api.put(`/api/admin/cadastros/${usuario.id}/${acao}`);
      pendentes.value = pendentes.value.filter((u) => u.id !== usuario.id);
      mensagem.value =
        acao === "aprovar"
          ? `${usuario.nome} foi aprovado(a) e já pode entrar.`
          : `A solicitação de ${usuario.nome} foi recusada.`;
    } catch (e) {
      erro.value = mensagemDeErro(e, "Não foi possível concluir a ação. Tente novamente.");
    } finally {
      processandoId.value = null;
    }
  }

  return { pendentes, busca, carregando, processandoId, erro, mensagem, filtrados, carregar, decidir };
});
