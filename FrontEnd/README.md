# Frontend — Vue 3 + Pinia + Tailwind

```bash
npm install
cp .env.example .env    # VITE_API_URL = endereço do backend Java
npm run dev             # http://localhost:5173
npm run build           # gera dist/
```

## Estrutura
```
src/
  stores/      Pinia: auth (sessão), upload (leitura/validação da planilha),
               dashboard (dados, filtros e agregações), admin (aprovação de cadastros)
  services/    api.js (axios + token + tratamento de 401)
  components/  cabeçalho responsivo, cards, alertas e gráficos (SVG/CSS, sem biblioteca)
  views/       telas
  utils/       formatação de moeda, número e data
```
Deploy: veja `../DEPLOY.md`.
