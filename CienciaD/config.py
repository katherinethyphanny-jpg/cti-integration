"""Configuração de conexão com o banco. Lê as variáveis de ambiente (ou do arquivo .env no seu computador)."""
import os                                                      # os: lê variáveis de ambiente
from pathlib import Path                                       # Path: trabalha com caminhos de arquivos

from dotenv import load_dotenv                                 # load_dotenv: lê o arquivo .env
from sqlalchemy.engine import URL, make_url                    # URL/make_url: montam o endereço do banco

load_dotenv(Path(__file__).resolve().parent / ".env")          # lê o .env desta pasta (no Render ele não existe, e tudo bem)


def database_url() -> URL:                                     # função: devolve o endereço de conexão com o banco
    """Endereço do banco.

    1) DATABASE_URL (formato postgresql://usuario:senha@host:5432/banco), que é o que o Render e o Neon fornecem; ou
    2) DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD e DB_SSLMODE separados.
    """
    bruta = os.getenv("DATABASE_URL", "").strip()              # tenta a URL completa primeiro
    if bruta:                                                  # se existir...
        url = make_url(bruta.replace("postgres://", "postgresql://", 1))  # "postgres://" (formato antigo) vira "postgresql://"
        return url.set(drivername="postgresql+psycopg")        # usa o driver psycopg 3

    return URL.create(                                         # monta o endereço a partir das partes
        "postgresql+psycopg",                                  # driver: psycopg (conversa com o PostgreSQL)
        username=os.getenv("DB_USER", "postgres"),             # usuário
        password=os.getenv("DB_PASSWORD", "postgres"),         # senha
        host=os.getenv("DB_HOST", "localhost"),                # servidor
        port=int(os.getenv("DB_PORT", "5432")),                # porta padrão do PostgreSQL
        database=os.getenv("DB_NAME", "ctiinsights"),          # nome do banco
        query={"sslmode": os.getenv("DB_SSLMODE", "prefer")},  # sslmode=require em bancos na nuvem
    )


def etl_api_key() -> str:                                      # chave combinada com o backend Java (ETL_KEY lá)
    return os.getenv("ETL_API_KEY", "").strip()
