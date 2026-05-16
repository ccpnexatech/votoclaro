"""
Gerador de relatórios — Voto Claro

Transforma os resultados do verificador em:
1. Relatório legível no terminal (rich)
2. Arquivo JSON estruturado para revisão humana
3. Arquivo de decisões (aprovações/rejeições)
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from rich.console import Console
from rich.table import Table
from rich.text import Text

from .verificador import ResultadoVerificacao, StatusURL


console = Console()

ICONE_STATUS = {
    StatusURL.OK:             "[green]OK[/green]",
    StatusURL.REDIRECIONADO:  "[yellow]REDIRECT[/yellow]",
    StatusURL.QUEBRADO:       "[red]QUEBRADO[/red]",
    StatusURL.TIMEOUT:        "[red]TIMEOUT[/red]",
    StatusURL.ERRO_CONEXAO:   "[red]ERRO[/red]",
}


def exibir_relatorio_terminal(resultados: list[ResultadoVerificacao]) -> None:
    """Exibe tabela formatada no terminal."""
    tabela = Table(title="Relatório de Verificação de URLs — Voto Claro", show_lines=True)
    tabela.add_column("ID", style="dim", width=6)
    tabela.add_column("Status", width=12)
    tabela.add_column("Código", width=6)
    tabela.add_column("URL Original", style="cyan")
    tabela.add_column("URL Final / Mensagem", style="yellow")

    for r in resultados:
        detalhe = ""
        if r.url_mudou:
            detalhe = r.url_final or ""
        elif r.mensagem:
            detalhe = r.mensagem

        tabela.add_row(
            str(r.fonte_id),
            ICONE_STATUS[r.status],
            str(r.codigo_http) if r.codigo_http else "—",
            r.url_original,
            detalhe,
        )

    console.print(tabela)

    # Resumo
    total = len(resultados)
    ok = sum(1 for r in resultados if r.status == StatusURL.OK)
    problemas = total - ok
    console.print(f"\n[bold]Total:[/bold] {total}  [green]OK:[/green] {ok}  [red]Problemas:[/red] {problemas}")


def salvar_relatorio_json(
    resultados: list[ResultadoVerificacao],
    diretorio: Path = Path("agent/reports"),
) -> Path:
    """
    Salva relatório JSON estruturado com timestamp.
    Retorna o caminho do arquivo criado.
    """
    diretorio.mkdir(parents=True, exist_ok=True)
    agora = datetime.now(timezone.utc)
    nome_arquivo = f"relatorio_{agora.strftime('%Y%m%d_%H%M%S')}.json"
    caminho = diretorio / nome_arquivo

    dados = {
        "gerado_em": agora.isoformat(),
        "total": len(resultados),
        "resumo": {
            s.value: sum(1 for r in resultados if r.status == s)
            for s in StatusURL
        },
        "resultados": [
            {
                "fonte_id": r.fonte_id,
                "url_original": r.url_original,
                "status": r.status.value,
                "codigo_http": r.codigo_http,
                "url_final": r.url_final,
                "url_mudou": r.url_mudou,
                "mensagem": r.mensagem,
                "verificado_em": r.verificado_em,
            }
            for r in resultados
        ],
    }

    caminho.write_text(json.dumps(dados, ensure_ascii=False, indent=2))
    console.print(f"[dim]Relatório salvo em: {caminho}[/dim]")
    return caminho


def gerar_sql_para_revisao(
    resultados: list[ResultadoVerificacao],
    operador: str,
) -> str:
    """
    Gera SQL de UPDATE para as mudanças detectadas.
    APENAS para o banco de TESTE. Requer aprovação humana antes de qualquer execução.
    """
    linhas: list[str] = [
        "-- Gerado automaticamente pelo agente Voto Claro",
        f"-- Operador: {operador}",
        f"-- Data: {datetime.now(timezone.utc).isoformat()}",
        "-- APLICAR APENAS NO BANCO DE TESTE. Requer revisão humana.",
        "",
    ]

    mudancas = [r for r in resultados if r.url_mudou]
    quebrados = [r for r in resultados if r.status in (StatusURL.QUEBRADO, StatusURL.TIMEOUT, StatusURL.ERRO_CONEXAO)]

    if mudancas:
        linhas.append("-- Redirecionamentos permanentes detectados (atualizar URL):")
        for r in mudancas:
            url_limpa = (r.url_final or "").replace("'", "''")
            linhas.append(
                f"UPDATE fontes SET url = '{url_limpa}', validado_em = NOW(), "
                f"validado_por = '{operador}' WHERE id = {r.fonte_id};  "
                f"-- era: {r.url_original}"
            )
        linhas.append("")

    if quebrados:
        linhas.append("-- URLs quebradas — DESATIVAR requer aprovação explícita:")
        for r in quebrados:
            linhas.append(
                f"-- UPDATE fontes SET ativo = FALSE WHERE id = {r.fonte_id};  "
                f"-- {r.status.value}: {r.url_original}"
            )
        linhas.append("")

    if not mudancas and not quebrados:
        linhas.append("-- Nenhuma mudança necessária. Todas as URLs estão OK.")

    return "\n".join(linhas)
