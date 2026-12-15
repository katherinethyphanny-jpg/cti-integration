<script setup>
import { onBeforeUnmount, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { mensagemDeErro } from "@/services/api";
import AlertMessage from "@/components/AlertMessage.vue";

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const email = ref("");
const senha = ref("");
const mostrarSenha = ref(false);
const erro = ref("");
const carregando = ref(false);
const demorando = ref(false);
let timer = null;

async function entrar() {
  erro.value = "";
  if (!email.value || !senha.value) {
    erro.value = "Preencha o e-mail e a senha.";
    return;
  }
  carregando.value = true;
  timer = setTimeout(() => (demorando.value = true), 5000);
  try {
    await auth.login(email.value, senha.value);
    const voltar = typeof route.query.voltar === "string" && route.query.voltar.startsWith("/") ? route.query.voltar : "/dashboard";
    router.replace(voltar);
  } catch (e) {
    erro.value = mensagemDeErro(e, "Não foi possível entrar. Tente novamente.");
  } finally {
    clearTimeout(timer);
    carregando.value = false;
    demorando.value = false;
  }
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <section class="container-app flex min-h-[calc(100dvh-8rem)] items-center justify-center py-10 sm:py-12">
    <div class="w-full max-w-md">
      <div class="text-center">
        <span class="badge px-4 py-2 text-sm">Acesso à plataforma</span>
        <h1 class="mt-6 text-3xl font-bold text-slate-900 md:text-4xl">Bem-vindo de volta</h1>
        <p class="mt-3 text-sm leading-6 text-slate-500">Acesse sua conta para continuar.</p>
      </div>

      <div class="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <AlertMessage v-if="route.query.expirou" tipo="aviso" class="mb-5">Sua sessão expirou. Entre novamente.</AlertMessage>

        <form class="space-y-5" novalidate @submit.prevent="entrar">
          <div>
            <label for="email" class="rotulo">E-mail</label>
            <input id="email" v-model="email" type="email" autocomplete="email" inputmode="email" required placeholder="Digite seu e-mail" class="input" />
          </div>

          <div>
            <label for="senha" class="rotulo">Senha</label>
            <div class="relative">
              <input
                id="senha"
                v-model="senha"
                :type="mostrarSenha ? 'text' : 'password'"
                autocomplete="current-password"
                required
                placeholder="Digite sua senha"
                class="input pr-20"
              />
              <button type="button" class="absolute inset-y-0 right-0 px-4 text-xs font-medium text-slate-500 hover:text-orange-600" @click="mostrarSenha = !mostrarSenha">
                {{ mostrarSenha ? "Ocultar" : "Mostrar" }}
              </button>
            </div>
          </div>

          <AlertMessage v-if="erro">{{ erro }}</AlertMessage>
          <AlertMessage v-if="demorando" tipo="info">O servidor está acordando, isso pode levar até 1 minuto...</AlertMessage>

          <button type="submit" :disabled="carregando" class="btn-primario w-full py-3.5">
            {{ carregando ? "Entrando..." : "Entrar" }}
          </button>
        </form>

        <div class="mt-6 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
          Ainda não possui uma conta?
          <RouterLink to="/cadastro" class="font-semibold text-orange-500 hover:text-orange-600">Criar conta</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
