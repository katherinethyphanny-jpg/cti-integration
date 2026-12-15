# Ciência de dados — Python (pandas + FastAPI)

Recebe do backend Java as linhas **já validadas** e faz o ETL:
- **limpeza.py** padroniza (`ana souza` → `Ana Souza`, `IND.` → `Indústria`, `ouro` → `Ouro`, texto → número e data)
- **analise.py** calcula (média, mediana, desvio padrão, totais por segmento, nível, consultor, serviço e mês)
- **insights.py** escreve as frases
- **banco.py** cria as tabelas (se não existirem) e grava no PostgreSQL (lote, cliente, consultor, segmento, serviço, contrato e o JSON das estatísticas)

O backend Java lê essas tabelas em `GET /api/dashboard`.
O `/etl` responde `{"ok": true, "loteId": 1, "clientes": 10, "rejeitadas": 0}`.

## Rodar no seu computador
```
cd CienciaD
python -m venv .venv
.venv\Scripts\activate            (Mac/Linux: source .venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env            (preencha DATABASE_URL)
uvicorn api:app --port 8000
```
Teste: http://localhost:8000/saude → `{"status":"ok"}` e http://localhost:8000/docs
(use `/testar` com `amostras/clientes.json`: não grava nada).

## Arquivos
```
api.py          recebe o POST /etl e chama o main.py
main.py         coordena: cria o lote, limpa, calcula e grava
limpeza.py      limpa e padroniza
analise.py      faz as contas
insights.py     escreve as frases
banco.py        único arquivo que fala com o banco (e cria as tabelas)
config.py       lê as variáveis de ambiente
```

## Deploy no Render
Veja o `DEPLOY.md` na raiz do repositório.
- Build: `pip install -r requirements.txt`
- Start: `uvicorn api:app --host 0.0.0.0 --port $PORT`
- Health check: `/saude`
- Variáveis: `DATABASE_URL`, `ETL_API_KEY`, `PYTHON_VERSION=3.12.10`
