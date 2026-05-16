"""
CLI principal do agente — Voto Claro

Modos de operação:
  --dry-run      Verifica URLs e gera relatório. NÃO escreve nada.  (Passo 1)
  --apply-test   Aplica mudanças aprovadas no banco de TESTE.        (Passo 4)

Uso:
  python agent/scripts/run.py --dry-run
  python agent/scripts/run.py --apply-test --operador "nome@email.com"
"""
from __future__ import annotations

import asyncio
import sys
from pathlib import Path

import click
from rich.console import Console

# Adiciona o diretório raiz ao path para imports relativos funcionarem
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from agent.src.banco import buscar_fontes_ativas, cliente_producao, cliente_teste
from agent.src.relatorio import exibir_relatorio_terminal, gerar_sql_para_revisao, salvar_relatorio_json
from agent.src.verificador import Verificador

console = Console()


@click.command()
@click.option("--dry-run", "modo", flag_value="dry_run", default=True,
              help="Verifica URLs e gera relatório. Sem escrita. (padrão)")
@click.option("--apply-test", "modo", flag_value="apply_test",
              help="Aplica mudanças no banco de TESTE (requer --operador).")
@click.option("--operador", default="agente-automatico",
              help="Identificação do operador para o audit_log.")
@click.option("--timeout", default=15, show_default=True,
              help="Timeout em segundos por requisição.")
@click.option("--concorrentes", default=10, show_default=True,
              help="Máximo de requisições simultâneas.")
def main(modo: str, operador: str, timeout: int, concorrentes: int) -> None:
    """Agente de verificação de URLs do Voto Claro."""

    console.rule("[bold]Voto Claro — Agente de Verificação[/bold]")
    console.print(f"Modo: [bold]{modo}[/bold]  |  Operador: {operador}")
    console.print()

    asyncio.run(_executar(modo, operador, timeout, concorrentes))


async def _executar(
    modo: str,
    operador: str,
    timeout: int,
    concorrentes: int,
) -> None:
    # 1. Busca fontes ativas no banco de PRODUÇÃO (somente leitura)
    console.print("[dim]Conectando ao banco de produção (somente leitura)...[/dim]")
    prod = cliente_producao()
    fontes = buscar_fontes_ativas(prod)

    if not fontes:
        console.print("[yellow]Nenhuma fonte ativa encontrada no banco.[/yellow]")
        return

    console.print(f"[dim]{len(fontes)} fontes ativas encontradas.[/dim]\n")

    # 2. Verifica URLs
    console.print("Verificando URLs...\n")
    async with Verificador(timeout_segundos=timeout, max_concorrentes=concorrentes) as v:
        resultados = await v.verificar_em_lote(fontes)

    # 3. Exibe relatório no terminal
    exibir_relatorio_terminal(resultados)

    # 4. Salva relatório JSON
    caminho_relatorio = salvar_relatorio_json(resultados)

    # 5. Gera SQL para revisão
    sql = gerar_sql_para_revisao(resultados, operador)
    caminho_sql = caminho_relatorio.parent / caminho_relatorio.name.replace(".json", ".sql")
    caminho_sql.write_text(sql)
    console.print(f"[dim]SQL de revisão salvo em: {caminho_sql}[/dim]")

    if modo == "dry_run":
        console.print("\n[bold green]Modo dry-run concluído.[/bold green]")
        console.print("Revise os arquivos acima e execute com --apply-test para aplicar no banco de teste.")
        return

    # Modo apply_test: aplica mudanças aprovadas no banco de TESTE
    mudancas = [r for r in resultados if r.url_mudou]
    if not mudancas:
        console.print("\n[green]Nenhuma mudança necessária.[/green]")
        return

    console.print(f"\n[bold yellow]Aplicando {len(mudancas)} mudança(s) no banco de TESTE...[/bold yellow]")
    console.print("[bold red]ATENÇÃO: Você confirmou a revisão do relatório?[/bold red]")
    confirmar = input("Digite 'sim' para continuar: ")
    if confirmar.strip().lower() != "sim":
        console.print("[red]Operação cancelada.[/red]")
        return

    from agent.src.banco import cliente_teste, registrar_audit_log
    teste = cliente_teste()

    for r in mudancas:
        url_anterior = r.url_original
        url_nova = r.url_final or r.url_original

        # Busca dados anteriores para audit_log
        fonte_anterior = (
            teste.table("fontes").select("*").eq("id", r.fonte_id).single().execute().data
        )

        # Aplica mudança
        teste.table("fontes").update({
            "url": url_nova,
            "validado_em": "now()",
            "validado_por": operador,
        }).eq("id", r.fonte_id).execute()

        # Registra no audit_log
        registrar_audit_log(
            client=teste,
            tabela_alterada="fontes",
            operacao="update",
            dados_anteriores=fonte_anterior,
            dados_novos={"url": url_nova, "validado_por": operador},
            operador=operador,
        )

        console.print(f"  [green]ID {r.fonte_id}[/green]: {url_anterior} → {url_nova}")

    console.print("\n[bold green]Mudanças aplicadas no banco de TESTE.[/bold green]")
    console.print("Valide a plataforma no ambiente de teste e execute scripts/promote.py para produção.")


if __name__ == "__main__":
    main()
