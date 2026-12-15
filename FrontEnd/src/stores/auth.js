import { defineStore } from "pinia";
import { computed, ref } from "vue";
import api from "@/services/api";

const CHAVE = "cti.sessao";

function lerSessaoSalva() {
  try {
    const sessao = JSON.parse(localStorage.getItem(CHAVE) || "null");
    if (!sessao?.token) return null;
    if (sessao.expiraEm && Date.now() >= sessao.expiraEm) return null; // expirou
    return sessao;
  } catch {
    return null;
  }
}

/** Sessão do usuário: token JWT + dados básicos, guardados no localStorage. */
export const useAuthStore = defineStore("auth", () => {
  const salva = lerSessaoSalva();
  const token = ref(salva?.token ?? null);
  const usuario = ref(salva?.usuario ?? null);
  const expiraEm = ref(salva?.expiraEm ?? null);

  const estaLogado = computed(() => Boolean(token.value) && (!expiraEm.value || Date.now() < expiraEm.value));
  const ehAdmin = computed(() => String(usuario.value?.perfil ?? "").toUpperCase() === "ADMIN");
  const primeiroNome = computed(() => String(usuario.value?.nome ?? "").split(" ")[0]);

  function salvar() {
    if (token.value) {
      localStorage.setItem(CHAVE, JSON.stringify({ token: token.value, usuario: usuario.value, expiraEm: expiraEm.value }));
    } else {
      localStorage.removeItem(CHAVE);
    }
  }

  async function login(email, senha) {
    const { data } = await api.post("/api/auth/login", { email: email.trim(), senha });
    token.value = data.token;
    usuario.value = { id: data.id, nome: data.nome, email: data.email, perfil: data.perfil };
    expiraEm.value = data.expiraEm ?? null;
    salvar();
  }

  async function cadastrar({ nome, email, senha }) {
    await api.post("/api/auth/cadastro", { nome: nome.trim(), email: email.trim(), senha });
  }

  function sair() {
    token.value = null;
    usuario.value = null;
    expiraEm.value = null;
    salvar();
  }

  // limpa sessões antigas de versões anteriores do app
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");

  return { token, usuario, expiraEm, estaLogado, ehAdmin, primeiroNome, login, cadastrar, sair };
});
