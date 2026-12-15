"""Banco: cria as tabelas (se não existirem) e GRAVA no PostgreSQL os clientes, contratos e o JSON do dashboard.

As linhas chegam do backend Java. O backend só LÊ estas tabelas (GET /api/dashboard).
"""
from __future__ import annotations

import json                                                           # json: converte dicionários em texto JSON
import logging                                                        # logging: mensagens no terminal
from datetime import datetime, timezone                               # data e hora em UTC

import pandas as pd                                                   # pandas: tabelas de dados
from sqlalchemy import create_engine, text                            # create_engine abre a conexão; text executa SQL
from sqlalchemy.engine import Engine

from config import database_url                                       # endereço do banco (variáveis de ambiente)

log = logging.getLogger("analytics")


# --- BLOCO 1: CONEXÃO -------------------------------------------------------------------------
def criar_engine() -> Engine:
    """Abre a "porta" de conexão. pool_pre_ping testa a conexão antes de usar (o banco pode ter caído)."""
    return create_engine(database_url(), pool_pre_ping=True, pool_size=3, max_overflow=2, pool_recycle=300)


def agora_utc() -> datetime:
    """Data/hora atual em UTC, sem fuso (TIMESTAMP do PostgreSQL)."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


# --- BLOCO 2: ESTRUTURA DAS TABELAS -----------------------------------------------------------
# CREATE TABLE IF NOT EXISTS: pode rodar várias vezes sem apagar nada.
_DDL = [
    """CREATE TABLE IF NOT EXISTS upload_lote (
           id               BIGSERIAL PRIMARY KEY,
           arquivo_nome     VARCHAR(255),
           enviado_em       TIMESTAMP NOT NULL,
           status           VARCHAR(20) NOT NULL,
           total_linhas     INTEGER,
           linhas_validas   INTEGER,
           linhas_invalidas INTEGER,
           linhas_com_aviso INTEGER,
           mensagem         VARCHAR(500)
       )""",
    "CREATE TABLE IF NOT EXISTS consultor (id BIGSERIAL PRIMARY KEY, nome VARCHAR(120) NOT NULL UNIQUE)",
    "CREATE TABLE IF NOT EXISTS segmento  (id BIGSERIAL PRIMARY KEY, nome VARCHAR(40)  NOT NULL UNIQUE)",
    "CREATE TABLE IF NOT EXISTS servico   (id BIGSERIAL PRIMARY KEY, nome VARCHAR(120) NOT NULL UNIQUE)",
    """CREATE TABLE IF NOT EXISTS cliente (
           id                BIGSERIAL PRIMARY KEY,
           lote_id           BIGINT REFERENCES upload_lote(id) ON DELETE CASCADE,
           codigo_cti        VARCHAR(60) NOT NULL,
           nome              VARCHAR(255),
           consultor_id      BIGINT REFERENCES consultor(id),
           segmento_id       BIGINT REFERENCES segmento(id),
           nivel             VARCHAR(10),
           faturamento_anual NUMERIC(15, 2),
           cidade            VARCHAR(120),
           uf                VARCHAR(2),
           data_contratacao  DATE
       )""",
    # Bancos criados por versões antigas: acrescenta a coluna que faltava.
    "ALTER TABLE cliente ADD COLUMN IF NOT EXISTS data_contratacao DATE",
    # Versões antigas tinham nivel com 1 caractere; "Bronze/Prata/Ouro" precisam de mais.
    """DO $$ BEGIN
           IF (SELECT character_maximum_length FROM information_schema.columns
                WHERE table_schema = current_schema() AND table_name = 'cliente' AND column_name = 'nivel') < 10 THEN
               ALTER TABLE cliente ALTER COLUMN nivel TYPE VARCHAR(10);
           END IF;
       END $$""",
    "CREATE INDEX IF NOT EXISTS idx_cliente_lote ON cliente(lote_id)",
    """CREATE TABLE IF NOT EXISTS contrato (
           id               BIGSERIAL PRIMARY KEY,
           cliente_id       BIGINT NOT NULL REFERENCES cliente(id) ON DELETE CASCADE,
           servico_id       BIGINT NOT NULL REFERENCES servico(id),
           data_contratacao DATE
       )""",
    "CREATE INDEX IF NOT EXISTS idx_contrato_cliente ON contrato(cliente_id)",
    """CREATE TABLE IF NOT EXISTS estatistica_lote (
           id        BIGSERIAL PRIMARY KEY,
           lote_id   BIGINT NOT NULL REFERENCES upload_lote(id) ON DELETE CASCADE,
           gerado_em TIMESTAMP NOT NULL,
           resultado JSONB NOT NULL
       )""",
    "CREATE INDEX IF NOT EXISTS idx_estatistica_lote ON estatistica_lote(lote_id)",
]


def criar_tabelas(engine: Engine) -> None:
    """Garante que todas as tabelas existem (roda ao ligar a API)."""
    with engine.begin() as conn:
        for comando in _DDL:
            conn.execute(text(comando))
    log.info("Tabelas do ETL verificadas.")


# --- BLOCO 3: LOTE DE UPLOAD ------------------------------------------------------------------
def criar_lote(engine: Engine, arquivo_nome: str, recebidas: int,
               invalidas: int, validas: int, com_aviso: int) -> int:
    """Cria a linha em upload_lote com status PROCESSANDO e devolve o id novo."""
    with engine.begin() as conn:
        return conn.execute(
            text("INSERT INTO upload_lote (arquivo_nome, enviado_em, status, total_linhas, "
                 "linhas_validas, linhas_invalidas, linhas_com_aviso, mensagem) "
                 "VALUES (:a, :e, 'PROCESSANDO', :t, :v, :i, :c, 'ETL em andamento...') RETURNING id"),
            {"a": (arquivo_nome or "planilha")[:255], "e": agora_utc(), "t": recebidas,
             "v": validas, "i": invalidas, "c": com_aviso},
        ).scalar_one()


def marcar_erro(engine: Engine, lote_id: int, mensagem: str) -> None:
    """Marca o lote como ERRO e guarda o motivo (limitado ao tamanho da coluna)."""
    with engine.begin() as conn:
        conn.execute(text("UPDATE upload_lote SET status = 'ERRO', mensagem = :m WHERE id = :id"),
                     {"id": lote_id, "m": mensagem[:480]})


# --- BLOCO 4: GRAVAÇÃO DOS DADOS TRATADOS -----------------------------------------------------
def gravar_resultado(engine: Engine, lote_id: int, tratado: pd.DataFrame, payload: dict, rejeitadas_etl: int) -> None:
    """Grava tudo em uma única transação: ou o lote inteiro é gravado, ou nada muda."""
    with engine.begin() as conn:
        # 4.1 Limpa dados antigos do mesmo lote (caso seja reprocessado)
        conn.execute(text("DELETE FROM cliente WHERE lote_id = :l"), {"l": lote_id})
        conn.execute(text("DELETE FROM estatistica_lote WHERE lote_id = :l"), {"l": lote_id})

        # Caches: evitam consultar o banco de novo para o mesmo nome
        consultores: dict[str, int] = {}
        segmentos: dict[str, int] = {}
        servicos: dict[str, int] = {}

        def id_de(tabela: str, nome: str, cache: dict[str, int]) -> int:
            """Encontra (ou cria) consultor/segmento/serviço e devolve o id. 'tabela' é sempre um nome fixo do código."""
            if nome not in cache:
                conn.execute(text(f"INSERT INTO {tabela} (nome) VALUES (:n) ON CONFLICT (nome) DO NOTHING"), {"n": nome})
                cache[nome] = conn.execute(text(f"SELECT id FROM {tabela} WHERE nome = :n"), {"n": nome}).scalar_one()
            return cache[nome]

        sql_cliente = text("""
            INSERT INTO cliente (lote_id, codigo_cti, nome, consultor_id, segmento_id, nivel,
                                 faturamento_anual, cidade, uf, data_contratacao)
            VALUES (:lote, :codigo, :nome, :consultor, :segmento, :nivel, :fat, :cidade, :uf, :data)
            RETURNING id
        """)
        sql_contrato = text("INSERT INTO contrato (cliente_id, servico_id, data_contratacao) VALUES (:c, :s, :d)")

        # 4.2 Um cliente por linha tratada, com seus contratos
        for r in tratado.itertuples(index=False):
            data = r.data_contratacao.date() if pd.notna(r.data_contratacao) else None
            cliente_id = conn.execute(sql_cliente, {
                "lote": lote_id,
                "codigo": str(r.codigo_cliente)[:60],
                "nome": str(r.nome_cliente)[:255],
                "consultor": id_de("consultor", str(r.consultor)[:120], consultores),
                "segmento": id_de("segmento", str(r.segmento)[:40], segmentos),
                "nivel": r.nivel_cliente,
                "fat": round(float(r.faturamento_anual), 2),
                "cidade": r.cidade[:120] if isinstance(r.cidade, str) else None,
                "uf": r.uf if isinstance(r.uf, str) else None,
                "data": data,
            }).scalar_one()

            for nome_servico in r.servicos:
                conn.execute(sql_contrato, {"c": cliente_id, "s": id_de("servico", nome_servico[:120], servicos), "d": data})

        # 4.3 Estatísticas do lote (o JSON que o dashboard mostra)
        conn.execute(text("INSERT INTO estatistica_lote (lote_id, gerado_em, resultado) VALUES (:l, :g, :r)"),
                     {"l": lote_id, "g": agora_utc(), "r": json.dumps(payload, ensure_ascii=False)})

        # 4.4 Lote concluído
        mensagem = f"ETL concluído: {len(tratado)} clientes tratados"
        if rejeitadas_etl:
            mensagem += f", {rejeitadas_etl} linhas recusadas na limpeza"
        conn.execute(text("UPDATE upload_lote SET status = 'PROCESSADO', mensagem = :m WHERE id = :id"),
                     {"id": lote_id, "m": mensagem + "."})

    log.info("Lote %s gravado: %s clientes, %s consultores, %s segmentos, %s serviços",
             lote_id, len(tratado), len(consultores), len(segmentos), len(servicos))
