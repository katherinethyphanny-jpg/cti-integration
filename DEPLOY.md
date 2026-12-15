# Deploy no Render

O projeto tem 3 serviços no Render. O banco PostgreSQL fica no **Neon**.

| Serviço   | Pasta          | Tipo no Render         | Health check  |
|-----------|----------------|------------------------|---------------|
| `cti-web` | `FrontEnd/`    | Static Site (Vue)      | —             |
| `cti-api` | `backend-java/`| Web Service (Docker)   | `/api/saude`  |
| `cti-etl` | `CienciaD/`    | Web Service (Python)   | `/saude`      |
| banco     | —              | Neon (fora do Render)  | —             |

Fluxo: navegador → `cti-web` → `cti-api` (login, validação, dashboard) → `cti-etl` (limpeza, estatísticas, grava no banco).
A API Java lê as tabelas gravadas pelo Python para montar o dashboard.

## 1. Criar tudo pelo Blueprint
1. Suba o repositório no GitHub.
2. No Render: **New → Blueprint** e escolha o repositório. Ele lê o `render.yaml`.
3. O Render vai pedir os valores marcados como `sync: false`. Os endereços seguem o padrão
   `https://<nome-do-serviço>.onrender.com` (confira o nome real no painel; se o nome estiver ocupado o Render acrescenta um sufixo):

| Serviço   | Variável       | Valor                                         |
|-----------|----------------|-----------------------------------------------|
| `cti-api` | `DB_URL`       | `jdbc:postgresql://<host-do-neon>/neondb?sslmode=require&channel_binding=require` |
| `cti-api` | `DB_PASSWORD`  | senha do Neon                                 |
| `cti-etl` | `DB_HOST`      | `<host-do-neon>` (só o nome, sem `jdbc:` nem `/neondb`) |
| `cti-etl` | `DB_PASSWORD`  | senha do Neon                                 |
| `cti-api` | `ETL_URL`      | `https://cti-etl.onrender.com/etl`            |
| `cti-api` | `CORS_ORIGEM`  | `https://cti-web.onrender.com` (sem `/` final)|
| `cti-api` | `ADMIN_EMAIL`  | e-mail do administrador                       |
| `cti-api` | `ADMIN_SENHA`  | senha forte do administrador                  |
| `cti-web` | `VITE_API_URL` | `https://cti-api.onrender.com`                |

`JWT_SECRET` e `ETL_API_KEY`/`ETL_KEY` são gerados automaticamente e já ficam iguais entre Java e Python.

> Se os endereços reais ficarem diferentes, corrija as variáveis no painel. **`VITE_API_URL` é usado no build**:
> depois de mudar, faça *Manual Deploy → Clear build cache & deploy* no `cti-web`.

## 2. Primeiro acesso
1. Abra o `cti-web` e entre com `ADMIN_EMAIL` / `ADMIN_SENHA`.
2. Novos usuários se cadastram em **Criar conta** e o admin aprova em **Aprovar cadastros**.

## Observações do plano gratuito
- Os serviços "dormem" após 15 min sem uso. O primeiro acesso pode levar ~1 minuto
  (o site já acorda a API ao abrir e mostra um aviso no login).
- `DB_USER=neondb_owner` e `DB_NAME=neondb` já vêm no `render.yaml`; se o seu Neon usar outros nomes, troque no painel.
- A API Java usa ~350 MB de RAM; os 512 MB do plano gratuito são suficientes com os ajustes do `Dockerfile`.

## Rodar localmente
```bash
# Banco: um PostgreSQL local (ou a URL do Neon)

# Python
cd CienciaD && python -m venv venv && venv\Scripts\activate
pip install -r requirements.txt && copy .env.example .env   # preencha os dados do Neon
uvicorn api:app --port 8000

# Java
cd backend-java && copy .env.example .env                    # preencha os dados do Neon
mvn spring-boot:run

# Frontend
cd FrontEnd && copy .env.example .env && npm install && npm run dev
```
