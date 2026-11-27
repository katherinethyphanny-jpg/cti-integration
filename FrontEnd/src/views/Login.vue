<template>
  <div class="min-h-screen bg-white text-slate-800">
    <header class="border-b border-slate-200">
      <nav class="mx-auto flex h-20 max-w-6xl items-center px-6">
        <div class="flex items-end gap-1 mr-3">
          <span class="h-3 w-1.5 rounded-sm bg-orange-300"></span>
          <span class="h-5 w-1.5 rounded-sm bg-orange-400"></span>
          <span class="h-7 w-1.5 rounded-sm bg-orange-500"></span>
        </div>

        <span class="text-xl font-semibold text-slate-800">
          Insights Estratégicos
        </span>
      </nav>
    </header>

    <main class="flex min-h-[calc(100vh-80px)] items-center justify-center px-6 py-12">
      <div class="w-full max-w-md">
        <div class="text-center">
          <span class="inline-block rounded-full bg-orange-50 px-4 py-2 text-sm font-medium text-orange-600">
            Acesso à plataforma
          </span>

          <h1 class="mt-6 text-3xl font-bold text-slate-900 md:text-4xl">
            Bem-vindo de volta
          </h1>

          <p class="mt-3 text-sm leading-6 text-slate-500">
            Acesse sua conta para continuar.
          </p>
        </div>

        <div class="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <form class="space-y-5" @submit.prevent="entrar">
            <div>
              <label for="email" class="mb-2 block text-sm font-medium text-slate-700">
                E-mail
              </label>

              <input
                id="email"
                v-model="email"
                type="email"
                required
                placeholder="Digite seu e-mail"
                class="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label for="senha" class="mb-2 block text-sm font-medium text-slate-700">
                Senha
              </label>

              <input
                id="senha"
                v-model="senha"
                type="password"
                required
                placeholder="Digite sua senha"
                class="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <p v-if="erro" class="text-sm text-red-500">
              {{ erro }}
            </p>

            <button
              type="submit"
              :disabled="carregando"
              class="w-full rounded-lg bg-orange-500 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
            >
              {{ carregando ? "Entrando..." : "Entrar" }}
            </button>
          </form>

          <div class="mt-6 border-t border-slate-100 pt-6 text-center">
            <p class="text-sm text-slate-500">
              Ainda não possui uma conta?

              <router-link
                to="/cadastro"
                class="font-semibold text-orange-500 hover:text-orange-600"
              >
                Criar conta
              </router-link>
            </p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "@/services/api";

const router = useRouter();

const email = ref("");
const senha = ref("");
const erro = ref("");
const carregando = ref(false);

async function entrar() {
  erro.value = "";

  if (!email.value || !senha.value) {
    erro.value = "Preencha o e-mail e a senha.";
    return;
  }

  if (!email.value.includes("@")) {
    erro.value = "Digite um e-mail válido.";
    return;
  }

  carregando.value = true;

  try {
    const { data } = await api.post("/api/auth/login", {
      email: email.value,
      senha: senha.value,
    });

    localStorage.setItem("token", data.token);
    localStorage.setItem(
      "usuario",
      JSON.stringify({ nome: data.nome, perfil: data.perfil })
    );

    router.push("/upload");
  } catch (e) {
    erro.value =
      e.response?.data?.erro || "Servidor indisponível. Tente novamente.";
  } finally {
    carregando.value = false;
  }
}
</script>
