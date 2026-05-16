"""
Acesso ao banco de dados — Voto Claro

Duas conexões separadas:
- producao: somente leitura (busca as URLs para verificar)
- teste: leitura + escrita (aplica mudanças aprovadas)

O agente NUNCA escreve em produção.
"""
from __future__ import annotations

import os
from typing import Optional

from dotenv import load_dotenv
from supabase import Client, create_client

load_dotenv()


def _get_env(nome: str) -> str:
    valor = os.environ.get(nome)
    if not valor:
        raise EnvironmentError(
            f"Variável de ambiente '{nome}' não encontrada. "
            f"Verifique o arquivo agent/.env (copie de .env.example)."
        )
    return valor


def cliente_producao() -> Client:
    """
    Cliente somente leitura para o banco de PRODUÇÃO.
    Usa a chave anônima — o RLS do Supabase garante que só lê.
    """
    return create_client(
        _get_env("SUPABASE_URL"),
        _get_env("SUPABASE_ANON_KEY"),
    )


def cliente_teste() -> Client:
    """
    Cliente com escrita para o banco de TESTE.
    Usa a service role key do ambiente de TESTE — nunca do de produção.
    """
    return create_client(
        _get_env("SUPABASE_TEST_URL"),
        _get_env("SUPABASE_TEST_SERVICE_ROLE_KEY"),
    )


def cliente_producao_service() -> Client:
    """
    Cliente com escrita para o banco de PRODUÇÃO.
    Reservado exclusivamente para o script promote.py.
    Requer confirmação manual explícita antes do uso.
    """
    return create_client(
        _get_env("SUPABASE_URL"),
        _get_env("SUPABASE_SERVICE_ROLE_KEY"),
    )


def buscar_fontes_ativas(client: Client) -> list[dict]:
    """
    Retorna todas as fontes ativas do banco.
    Chamado com o cliente de produção para listar URLs a verificar.
    """
    response = client.table("fontes").select("id, url, nome_fonte, cargo_id").eq("ativo", True).execute()
    return response.data or []


def registrar_audit_log(
    client: Client,
    tabela_alterada: str,
    operacao: str,
    dados_anteriores: Optional[dict],
    dados_novos: dict,
    operador: str,
) -> None:
    """
    Registra toda operação de escrita no audit_log.
    Chamado SEMPRE que qualquer dado é modificado.
    """
    client.table("audit_log").insert({
        "tabela_alterada": tabela_alterada,
        "operacao": operacao,
        "dados_anteriores": dados_anteriores,
        "dados_novos": dados_novos,
        "operador": operador,
    }).execute()
