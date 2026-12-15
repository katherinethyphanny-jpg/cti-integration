<script setup>
import { reactive, ref } from "vue";
import { useAuthStore } from "@/stores/auth";
import { mensagemDeErro } from "@/services/api";
import AlertMessage from "@/components/AlertMessage.vue";

const auth = useAuthStore();
const form = reactive({ nome: "", email: "", senha: "", confirmarSenha: "" });
const erro = ref("");
const sucesso = ref(false);
const carregando = ref(false);

async function cadastrar() {
  erro.value = "";
  if (!form.nome.trim() || !form.email.trim()) {
    erro.value = "Preencha o nome e o e-mail.";
    return;
  }
  if (form.senha.length < 8) {
    erro.value = "A senha precisa ter pelo menos 8 caracteres.";
    return;
  }
  if (form.senha !== form.confirmarSenha) {
    erro.value = "As senhas não são iguais.";
    return;
  }
  carregando.value = true;
  try {
    await auth.cadastrar(form);
    sucesso.value = true;
    Object.assign(form, { nome: "", email: "", senha: "", confirmarSenha: "" });
  } catch (e) {
    erro.value = mensagemDeErro(e, "Não foi possível concluir o cadastro.");
  } finally {
    carregando.value = false;
  }
}
</script>

<template>
  <section class="container-app flex min-h-[calc(100dvh-8rem)] items-center justify-center py-10">
    <div class="w-full max-w-md">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-slate-900">Criar conta</h1>
        <p class="mt-3 text-sm text-slate-500">Cadastre-se para acessar a plataforma.</p>
      </div>

      <div v-if="sucesso" class="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <h2 class="font-semibold text-emerald-800">Cadastro enviado!</h2>
        <p class="mt-2 text-sm text-emerald-700">Aguarde a aprovação do administrador para entrar.</p>
        <RouterLink to="/login" class="btn-primario mt-5">Ir para o login</RouterLink>
      </div>

      <form v-else class="mt-8 space-y-5 rounded-xl border border-slate-200 p-5 shadow-sm sm:p-8" novalidate @submit.prevent="cadastrar">
        <div>
          <label for="nome" class="rotulo">Nome completo</label>
          <input id="nome" v-model="form.nome" type="text" autocomplete="name" required maxlength="120" placeholder="Digite seu nome" class="input" />
        </div>
        <div>
          <label for="email" class="rotulo">E-mail</label>
          <input id="email" v-model="form.email" type="email" autocomplete="email" inputmode="email" required placeholder="Digite seu e-mail" class="input" />
        </div>
        <div class="grid gap-5 sm:grid-cols-2">
          <div>
            <label for="senha" class="rotulo">Senha</label>
            <input id="senha" v-model="form.senha" type="password" autocomplete="new-password" required minlength="8" placeholder="Mínimo 8 caracteres" class="input" />
          </div>
          <div>
            <label for="confirmar" class="rotulo">Confirmar senha</label>
            <input id="confirmar" v-model="form.confirmarSenha" type="password" autocomplete="new-password" required placeholder="Repita a senha" class="input" />
          </div>
        </div>

        <AlertMessage v-if="erro">{{ erro }}</AlertMessage>

        <button type="submit" :disabled="carregando" class="btn-primario w-full">
          {{ carregando ? "Enviando..." : "Cadastrar" }}
        </button>

        <div class="border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
          Já possui uma conta?
          <RouterLink to="/login" class="font-semibold text-orange-500 hover:text-orange-600">Entrar</RouterLink>
        </div>
      </form>
    </div>
  </section>
</template>
