import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import { configurarSessao, acordarServidor } from "./services/api";
import { useAuthStore } from "./stores/auth";
import { useDashboardStore } from "./stores/dashboard";
import "./style.css";

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);

const auth = useAuthStore(pinia);
configurarSessao({
  obterToken: () => auth.token,
  aoExpirar: () => {
    auth.sair();
    useDashboardStore(pinia).resetar();
    router.push({ name: "login", query: { expirou: "1" } });
  },
});

app.use(router);
app.mount("#app");

// no plano gratuito do Render o backend "dorme": já começa a acordá-lo
acordarServidor();
