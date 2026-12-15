# ============================================================================
# api.py — a "porta de entrada" do Python: transforma o ETL em uma API (FastAPI).
# O Spring chama POST /etl enviando as linhas válidas; o Python CRIA o lote, limpa, calcula e GRAVA no banco.
# Rodar localmente:  uvicorn api:app --port 8000     (documentação em http://localhost:8000/docs)
# No Render:         uvicorn api:app --host 0.0.0.0 --port $PORT
# ============================================================================
import hmac
import logging
import threading
from contextlib import asynccontextmanager
from typing import Any

import pandas as pd
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

import config
from analise import calcular
from limpeza import tratar
from main import processar_lote

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("analytics")

_engine = None
_tabelas_ok = False
_trava = threading.Lock()


def _engine_banco():
    """Abre a conexão uma única vez e garante que as tabelas existem."""
    global _engine, _tabelas_ok
    with _trava:
        if _engine is None:
            import banco
            _engine = banco.criar_engine()
        if not _tabelas_ok:
            import banco
            banco.criar_tabelas(_engine)
            _tabelas_ok = True
    return _engine


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Tenta preparar o banco ao ligar; se falhar, a API sobe mesmo assim e tenta de novo no primeiro /etl.
    try:
        _engine_banco()
    except Exception as e:  # noqa: BLE001
        log.warning("Banco indisponível ao iniciar (%s). Nova tentativa no primeiro /etl.", e)
    if not config.etl_api_key():
        log.warning("ETL_API_KEY não definida: /etl aceita chamadas sem chave (use só no seu computador).")
    yield


app = FastAPI(title="CTI Insights — ETL em Python", lifespan=lifespan)


class Pedido(BaseModel):
    """Formato enviado pelo Spring (EtlPedidoDTO)."""
    arquivoNome: str = "planilha"
    recebidas: int = Field(ge=0)
    invalidas: int = Field(default=0, ge=0)
    comAviso: int = Field(default=0, ge=0)
    linhas: list[dict[str, Any]]


@app.get("/saude")
def saude() -> dict:
    """Health check do Render."""
    return {"status": "ok"}


@app.post("/etl")
def etl(pedido: Pedido, x_etl_key: str | None = Header(default=None)) -> dict:
    chave = config.etl_api_key()
    if chave and not hmac.compare_digest(x_etl_key or "", chave):
        raise HTTPException(status_code=401, detail="Chave do ETL inválida.")
    if not pedido.linhas:
        raise HTTPException(status_code=422, detail="Nenhuma linha válida foi enviada.")

    try:
        engine = _engine_banco()
    except Exception as e:  # noqa: BLE001
        log.exception("Sem conexão com o banco")
        raise HTTPException(status_code=503, detail="Banco de dados indisponível.") from e

    try:
        resultado = processar_lote(engine, pedido.arquivoNome, pedido.linhas,
                                   pedido.recebidas, pedido.invalidas, pedido.comAviso)
    except Exception as e:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Falha no ETL: {e}") from e

    return {"ok": True, **resultado}


@app.post("/testar")
def testar(linhas: list[dict[str, Any]]) -> dict:
    """Testa a limpeza e as contas com um JSON (ex.: amostras/clientes.json) sem gravar nada."""
    if not linhas:
        raise HTTPException(status_code=422, detail="Envie pelo menos uma linha.")
    res = tratar(pd.DataFrame(linhas).astype(object))
    try:
        return calcular(res, len(linhas))
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e)) from e
