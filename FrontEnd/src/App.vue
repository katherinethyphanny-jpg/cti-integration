<template>
  <div id="app">
    <!-- Menu de navegação rápido opcional para testar -->
    <nav class="p-4 bg-slate-100 flex gap-4">
      <router-link to="/">Home</router-link>
      <router-link to="/Login">Login</router-link>
      <router-link to="/Cadastro">Cadastro</router-link>
      <router-link to="/Dashboard">Dashboard</router-link>
      <router-link to="/Relatorios">Relatórios</router-link>
    </nav>

    <!-- Onde a mágica acontece: exibe a tela da rota ativa -->
    <router-view />
  </div>
</template>

<script setup></script>
