"""
Verificador de URLs — Voto Claro

Verifica se cada URL ativa no banco responde corretamente (HTTP 200).
Detecta redirecionamentos permanentes e atualiza URLs quando necessário.
Não escreve em produção. Gera relatório para revisão humana.
"""
from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Optional

import httpx


class StatusURL(str, Enum):
    OK = "ok"                    # 200, URL correta
    REDIRECIONADO = "redirecionado"  # 301/302 para URL diferente
    QUEBRADO = "quebrado"        # 4xx / 5xx
    TIMEOUT = "timeout"          # sem resposta no prazo
    ERRO_CONEXAO = "erro_conexao"  # DNS, SSL, etc.


@dataclass
class ResultadoVerificacao:
    fonte_id: int
    url_original: str
    status: StatusURL
    codigo_http: Optional[int] = None
    url_final: Optional[str] = None    # preenchida se houve redirecionamento
    mensagem: Optional[str] = None
    verificado_em: str = field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )

    @property
    def requer_atencao(self) -> bool:
        return self.status != StatusURL.OK

    @property
    def url_mudou(self) -> bool:
        return (
            self.status == StatusURL.REDIRECIONADO
            and self.url_final is not None
            and self.url_final != self.url_original
        )


class Verificador:
    """
    Verifica URLs de forma assíncrona com concorrência controlada.

    Uso:
        async with Verificador() as v:
            resultado = await v.verificar(fonte_id=1, url="exemplo.com")
    """

    def __init__(
        self,
        timeout_segundos: int = 15,
        max_concorrentes: int = 10,
    ) -> None:
        self.timeout = httpx.Timeout(timeout_segundos)
        self._semaforo = asyncio.Semaphore(max_concorrentes)
        self._client: Optional[httpx.AsyncClient] = None

    async def __aenter__(self) -> "Verificador":
        self._client = httpx.AsyncClient(
            timeout=self.timeout,
            follow_redirects=True,   # detecta destino final
            headers={"User-Agent": "VotoClaro-Bot/1.0 (+https://github.com/votoclaro)"},
        )
        return self

    async def __aexit__(self, *_: object) -> None:
        if self._client:
            await self._client.aclose()

    async def verificar(self, fonte_id: int, url: str) -> ResultadoVerificacao:
        """
        Verifica uma URL. Normaliza para https:// se não tiver protocolo.
        """
        url_normalizada = url if url.startswith("http") else f"https://{url}"

        async with self._semaforo:
            return await self._checar(fonte_id, url_normalizada)

    async def _checar(self, fonte_id: int, url: str) -> ResultadoVerificacao:
        assert self._client is not None, "Use 'async with Verificador()'"

        try:
            response = await self._client.get(url)

            url_final = str(response.url)
            houve_redirect = url_final.rstrip("/") != url.rstrip("/")

            if response.status_code == 200:
                status = StatusURL.REDIRECIONADO if houve_redirect else StatusURL.OK
            elif 300 <= response.status_code < 400:
                # Redirecionamento não seguido (improvável com follow_redirects=True)
                status = StatusURL.REDIRECIONADO
            else:
                status = StatusURL.QUEBRADO

            return ResultadoVerificacao(
                fonte_id=fonte_id,
                url_original=url,
                status=status,
                codigo_http=response.status_code,
                url_final=url_final if houve_redirect else None,
            )

        except httpx.TimeoutException:
            return ResultadoVerificacao(
                fonte_id=fonte_id,
                url_original=url,
                status=StatusURL.TIMEOUT,
                mensagem="Sem resposta dentro do prazo configurado.",
            )

        except (httpx.ConnectError, httpx.RemoteProtocolError) as exc:
            return ResultadoVerificacao(
                fonte_id=fonte_id,
                url_original=url,
                status=StatusURL.ERRO_CONEXAO,
                mensagem=str(exc),
            )

    async def verificar_em_lote(
        self,
        fontes: list[dict],
    ) -> list[ResultadoVerificacao]:
        """
        Verifica uma lista de fontes em paralelo.

        Args:
            fontes: lista de dicts com chaves 'id' e 'url'

        Returns:
            Lista de ResultadoVerificacao, na mesma ordem de entrada.
        """
        tarefas = [
            self.verificar(fonte_id=f["id"], url=f["url"])
            for f in fontes
        ]
        return list(await asyncio.gather(*tarefas))
