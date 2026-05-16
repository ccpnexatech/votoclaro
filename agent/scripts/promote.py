"""
Script de promoção teste → produção — Voto Claro

Promove mudanças validadas do banco de TESTE para PRODUÇÃO.
Requer confirmação dupla explícita (2FA via terminal).
Registra tudo no audit_log de produção.

Fluxo (Passos 6-8 do processo de atualização):
  6. Executar este script
  7. Confirmar plataforma em produção
  8. Registrar no audit_log (feito automaticamente pelo script)

Uso:
  python agent/scripts/promote.py --operador "nome@email.com"
"""
from __future__ import annotations

import sys
from pathlib import Path

import click
from rich.console import Console

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from agent.src.banco import (
    cliente_producao_service,
    cliente_teste,
    registrar_audit_log,
)

console = Console()


@click.command()
@click.option("--operador", required=True,
              help="Identificação do operador (obrigatório para audit_log).")
@click.option("--fonte-ids", required=True,
              help="IDs das fontes a promover, separados por vírgula. Ex: 1,3,7")
def main(operador: str, fonte_ids: str) -> None:
    """Promove mudanças do banco de TESTE para PRODUÇÃO."""

    console.rule("[bold red]PROMOÇÃO PARA PRODUÇÃO — Voto Claro[/bold red]")
    console.print("[bold yellow]Esta operação altera o banco de PRODUÇÃO.[/bold yellow]")
    console.print(f"Operador: [bold]{operador}[/bold]")
    console.print()

    ids = [int(i.strip()) for i in fonte_ids.split(",")]
    console.print(f"Fontes a promover: {ids}")

    # Confirmação dupla
    console.print("\n[red]CONFIRMAÇÃO 1 DE 2:[/red]")
    c1 = input("  Você revisou o relatório e validou o ambiente de teste? Digite 'confirmo': ")
    if c1.strip().lower() != "confirmo":
        console.print("[red]Cancelado.[/red]")
        return

    console.print("\n[red]CONFIRMAÇÃO 2 DE 2:[/red]")
    c2 = input("  Você tem autorização para alterar produção? Digite o seu email: ")
    if "@" not in c2 or c2.strip() != operador:
        console.print("[red]Email não confere com --operador. Cancelado.[/red]")
        return

    # Conecta em ambos os bancos
    teste = cliente_teste()
    prod = cliente_producao_service()

    promovidos = 0
    erros = 0

    for fonte_id in ids:
        try:
            # Busca dados do banco de teste
            resultado_teste = (
                teste.table("fontes").select("*").eq("id", fonte_id).single().execute()
            )
            fonte_teste = resultado_teste.data
            if not fonte_teste:
                console.print(f"  [yellow]ID {fonte_id}: não encontrado no banco de teste. Pulando.[/yellow]")
                continue

            # Busca dados anteriores em produção para audit_log
            resultado_prod = (
                prod.table("fontes").select("*").eq("id", fonte_id).single().execute()
            )
            fonte_prod_anterior = resultado_prod.data

            # Aplica em produção — apenas campos seguros (não o id, não cargo_id)
            campos_a_atualizar = {
                "url": fonte_teste["url"],
                "ativo": fonte_teste["ativo"],
                "validado_em": fonte_teste["validado_em"],
                "validado_por": operador,
            }
            prod.table("fontes").update(campos_a_atualizar).eq("id", fonte_id).execute()

            # Registra no audit_log de produção
            registrar_audit_log(
                client=prod,
                tabela_alterada="fontes",
                operacao="update",
                dados_anteriores=fonte_prod_anterior,
                dados_novos=campos_a_atualizar,
                operador=operador,
            )

            console.print(f"  [green]ID {fonte_id}: promovido com sucesso.[/green]")
            promovidos += 1

        except Exception as exc:
            console.print(f"  [red]ID {fonte_id}: ERRO — {exc}[/red]")
            erros += 1

    console.print()
    console.rule()
    console.print(f"[bold]Concluído:[/bold] {promovidos} promovido(s), {erros} erro(s).")

    if erros:
        console.print("[yellow]Verifique os erros acima. Rollback disponível via audit_log.[/yellow]")
    else:
        console.print("[green]Todas as mudanças foram promovidas e registradas no audit_log.[/green]")
        console.print("[bold]Passo 7:[/bold] Confirme a plataforma em produção agora.")


if __name__ == "__main__":
    main()
