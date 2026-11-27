<template>
  <div class="min-h-screen bg-white text-slate-800">

    <!-- Navbar -->
    <header class="border-b border-slate-200">
      <nav class="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">

        <div class="flex items-center gap-3">
          <div class="flex items-end gap-1">
            <span class="h-3 w-1.5 rounded-sm bg-orange-300"></span>
            <span class="h-5 w-1.5 rounded-sm bg-orange-400"></span>
            <span class="h-7 w-1.5 rounded-sm bg-orange-500"></span>
          </div>

          <span class="text-xl font-semibold text-slate-800">
            Insights Estratégicos
          </span>
        </div>

        <div class="hidden items-center gap-8 text-sm md:flex">
          <a href="#" class="font-medium text-orange-500">
            Início
          </a>

          <a
            href="#projeto"
            class="text-slate-600 transition hover:text-orange-500"
          >
            Projeto
          </a>

          <a
            href="#analises"
            class="text-slate-600 transition hover:text-orange-500"
          >
            Análises
          </a>
        </div>

      </nav>
    </header>


    <!-- Conteúdo principal -->
    <main>

      <!-- Hero -->
      <section
        class="mx-auto flex min-h-[calc(100vh-80px)] max-w-6xl items-center justify-center px-6 py-16"
      >

        <div class="w-full max-w-4xl text-center">

          <span
            class="inline-block rounded-full bg-orange-50 px-4 py-2 text-sm font-medium text-orange-600"
          >
            Projeto Integrador 2026
          </span>

          <h1
            class="mt-7 text-4xl font-bold leading-tight text-slate-900 md:text-6xl"
          >
            Análise de Dados
            <span class="block text-orange-500">
              Comerciais
            </span>
          </h1>

          <p
            class="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-500 md:text-lg"
          >
            Transformando dados em insights estratégicos
            para apoiar decisões mais inteligentes e
            identificar novas oportunidades.
          </p>


          <!-- Botão para Login -->
          <router-link
            to="/login"
            class="mt-8 inline-block rounded-lg bg-orange-500 px-7 py-3.5 font-semibold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md"
          >
            Começar análise
          </router-link>


          <!-- Cards -->
          <div
            id="analises"
            class="mt-16 grid gap-5 md:grid-cols-3"
          >

            <div
              class="rounded-xl border border-slate-200 bg-white p-6 text-left transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div class="mb-5 h-1 w-10 rounded-full bg-orange-400"></div>

              <h2 class="text-lg font-semibold text-slate-800">
                Clientes
              </h2>

              <p class="mt-2 text-sm leading-6 text-slate-500">
                Analise o perfil e os segmentos
                da carteira de clientes.
              </p>
            </div>


            <div
              class="rounded-xl border border-slate-200 bg-white p-6 text-left transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div class="mb-5 h-1 w-10 rounded-full bg-orange-400"></div>

              <h2 class="text-lg font-semibold text-slate-800">
                Serviços
              </h2>

              <p class="mt-2 text-sm leading-6 text-slate-500">
                Identifique os serviços mais
                contratados e oportunidades.
              </p>
            </div>


            <div
              class="rounded-xl border border-slate-200 bg-white p-6 text-left transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div class="mb-5 h-1 w-10 rounded-full bg-orange-400"></div>

              <h2 class="text-lg font-semibold text-slate-800">
                Insights
              </h2>

              <p class="mt-2 text-sm leading-6 text-slate-500">
                Encontre padrões que apoiem
                decisões estratégicas.
              </p>
            </div>

          </div>

        </div>

      </section>


      <!-- Pequena seção do projeto -->
      <section
        id="projeto"
        class="border-t border-slate-100 bg-slate-50 px-6 py-16"
      >

        <div class="mx-auto max-w-4xl text-center">

          <h2 class="text-2xl font-bold text-slate-900">
            Sobre o projeto
          </h2>

          <p class="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-500">
            O projeto tem como objetivo organizar, tratar e analisar
            dados comerciais para identificar padrões, oportunidades
            e informações que auxiliem na tomada de decisões.
          </p>

        </div>

      </section>

    </main>


    <!-- Rodapé -->
    <footer class="border-t border-slate-200 bg-white px-6 py-6">
      <div
        class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-sm text-slate-400 md:flex-row"
      >
        <span>
          Projeto Integrador 2026/01
        </span>

        <span>
          Insights Estratégicos
        </span>
      </div>
    </footer>

  </div>
</template>