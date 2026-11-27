<template>
  <div class="min-h-screen bg-white text-slate-800">

    <header class="border-b border-slate-200">
      <nav class="mx-auto flex h-20 max-w-6xl items-center px-6">
        <span class="text-xl font-semibold">
          Insights Estratégicos
        </span>
      </nav>
    </header>

    <main class="flex min-h-[calc(100vh-80px)] items-center justify-center px-6 py-10">

      <div class="w-full max-w-md">

        <div class="text-center">
          <h1 class="text-3xl font-bold text-slate-900">
            Criar conta
          </h1>

          <p class="mt-3 text-sm text-slate-500">
            Cadastre-se para acessar a plataforma.
          </p>
        </div>

        <form
          @submit.prevent="cadastrar"
          class="mt-8 space-y-5 rounded-xl border border-slate-200 p-6 shadow-sm"
        >

          <div>
            <label class="mb-2 block text-sm font-medium">
              Nome completo
            </label>

            <input
              v-model="nome"
              type="text"
              required
              placeholder="Digite seu nome"
              class="w-full rounded-lg border p-3 text-sm outline-none focus:border-orange-400"
            />
          </div>

          <div>
            <label class="mb-2 block text-sm font-medium">
              E-mail
            </label>

            <input
              v-model="email"
              type="email"
              required
              placeholder="Digite seu e-mail"
              class="w-full rounded-lg border p-3 text-sm outline-none focus:border-orange-400"
            />
          </div>

          <div>
            <label class="mb-2 block text-sm font-medium">
              Senha
            </label>

            <input
              v-model="senha"
              type="password"
              required
              minlength="8"
              placeholder="Mínimo de 8 caracteres"
              class="w-full rounded-lg border p-3 text-sm outline-none focus:border-orange-400"
            />
          </div>

          <div>
            <label class="mb-2 block text-sm font-medium">
              Confirmar senha
            </label>

            <input
              v-model="confirmarSenha"
              type="password"
              required
              placeholder="Digite a senha novamente"
              class="w-full rounded-lg border p-3 text-sm outline-none focus:border-orange-400"
            />
          </div>

          <p v-if="erro" class="text-sm text-red-500">
            {{ erro }}
          </p>

          <p v-if="mensagem" class="text-sm text-green-600">
            {{ mensagem }}
          </p>

          <button
            type="submit"
            :disabled="carregando"
            class="w-full rounded-lg bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {{ carregando ? "Enviando..." : "Cadastrar" }}
          </button>

          <div class="border-t pt-5 text-center text-sm text-slate-500">
            Já possui uma conta?

            <router-link
              to="/login"
              class="font-semibold text-orange-500"
            >
              Entrar
            </router-link>
          </div>

        </form>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from "vue";
import api from "@/services/api";

const nome = ref("");
const email = ref("");
const senha = ref("");
const confirmarSenha = ref("");
const erro = ref("");
const mensagem = ref("");
const carregando = ref(false);

async function cadastrar() {
  erro.value = "";
  mensagem.value = "";

  if (senha.value.length < 8) {
    erro.value = "A senha precisa ter pelo menos 8 caracteres.";
    return;
  }

  if (senha.value !== confirmarSenha.value) {
    erro.value = "As senhas não são iguais.";
    return;
  }

  carregando.value = true;

  try {
    await api.post("/api/auth/cadastro", {
      nome: nome.value,
      email: email.value,
      senha: senha.value,
    });

    mensagem.value =
      "Cadastro enviado! Aguarde a aprovação do administrador para entrar.";
    nome.value = "";
    email.value = "";
    senha.value = "";
    confirmarSenha.value = "";
  } catch (e) {
    const dados = e.response?.data;
    erro.value =
      Object.values(dados?.campos || {})[0] ||
      dados?.erro ||
      "Servidor indisponível. Tente novamente.";
  } finally {
    carregando.value = false;
  }
}
</script>
