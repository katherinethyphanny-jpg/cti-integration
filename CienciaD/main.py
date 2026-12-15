"""Entrada do trabalho do Python: processar_lote (chamado pela API em api.py).

O Spring só valida e envia as linhas válidas; o PYTHON cria o lote, limpa (limpeza.py), calcula (analise.py)
e grava no banco (banco.py).
"""
from __future__ import annotations

import logging

import pandas as pd

from analise import calcular                                                        # gera os indicadores e as frases
from limpeza import tratar                                                          # limpa e padroniza os dados

log = logging.getLogger("analytics")


def processar_lote(engine, arquivo_nome: str, linhas: list[dict],
                   recebidas: int, invalidas: int, com_aviso: int) -> dict:
    """Cria o lote, trata, calcula e grava. Devolve {"loteId", "clientes", "rejeitadas"}."""
    import banco
    if not linhas:
        raise ValueError("o backend não enviou linhas válidas")
    lote_id = banco.criar_lote(engine, arquivo_nome, recebidas, invalidas, len(linhas), com_aviso)
    try:
        bruto = pd.DataFrame(linhas).astype(object)                                 # lista de dicionários vira tabela
        res = tratar(bruto)                                                         # limpa os dados
        payload = calcular(res, recebidas)                                          # média, mediana, agrupamentos e frases
        banco.gravar_resultado(engine, lote_id, res.tratado, payload, len(res.rejeitadas))
        log.info("Lote %s processado.", lote_id)
        return {"loteId": lote_id, "clientes": int(len(res.tratado)), "rejeitadas": int(len(res.rejeitadas))}
    except Exception as e:  # noqa: BLE001 - qualquer falha deve aparecer no histórico de lotes
        log.exception("Falha no lote %s", lote_id)
        banco.marcar_erro(engine, lote_id, f"Falha no ETL: {e}")
        raise
