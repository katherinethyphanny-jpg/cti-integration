import axios from "axios";

/** Endereço do backend: VITE_API_URL (definido no build) ou localhost no desenvolvimento. */
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_URL,
  // no plano gratuito do Render o servidor "dorme" e pode levar ~1 min para acordar
  timeout: 180_000,
});

let aoExpirarSessao = null;

/** Registrado pelo main.js: o que fazer quando o backend responder 401 (token expirado/inválido). */
export function configurarSessao({ obterToken, aoExpirar }) {
  aoExpirarSessao = aoExpirar;

  api.interceptors.request.use((config) => {
    const token = obterToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
}

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const ehLogin = erro.config?.url?.includes("/api/auth/");
    if (erro.response?.status === 401 && !ehLogin && aoExpirarSessao) {
      aoExpirarSessao();
    }
    return Promise.reject(erro);
  }
);

/** Mensagem amigável a partir de um erro do axios. */
export function mensagemDeErro(erro, padrao = "Algo deu errado. Tente novamente.") {
  if (erro?.code === "ECONNABORTED") {
    return "O servidor demorou demais para responder. Tente novamente em instantes.";
  }
  if (!erro?.response) {
    return "Não foi possível falar com o servidor. Verifique sua conexão ou tente em 1 minuto.";
  }
  const dados = erro.response.data;
  const primeiroCampo = dados?.campos ? Object.values(dados.campos)[0] : null;
  if (primeiroCampo) return primeiroCampo;
  if (dados?.erro) return dados.erro;
  if (erro.response.status === 403) return "Você não tem permissão para esta ação.";
  return padrao;
}

/** "Acorda" o backend em segundo plano (útil no plano gratuito do Render). */
export function acordarServidor() {
  api.get("/api/saude", { timeout: 120_000 }).catch(() => {});
}

export default api;
