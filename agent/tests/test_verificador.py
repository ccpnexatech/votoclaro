"""
Testes unitários do verificador de URLs — Voto Claro

Usa respx para mockar requisições httpx sem acessar a internet.
"""
from __future__ import annotations

import pytest
import respx
import httpx

from agent.src.verificador import StatusURL, Verificador


@pytest.mark.asyncio
async def test_url_ok():
    """URL que retorna 200 deve ter status OK."""
    with respx.mock:
        respx.get("https://exemplo.com").mock(return_value=httpx.Response(200))

        async with Verificador() as v:
            resultado = await v.verificar(fonte_id=1, url="https://exemplo.com")

    assert resultado.status == StatusURL.OK
    assert resultado.codigo_http == 200
    assert not resultado.url_mudou


@pytest.mark.asyncio
async def test_url_quebrada():
    """URL que retorna 404 deve ter status QUEBRADO."""
    with respx.mock:
        respx.get("https://exemplo.com/pagina").mock(return_value=httpx.Response(404))

        async with Verificador() as v:
            resultado = await v.verificar(fonte_id=2, url="https://exemplo.com/pagina")

    assert resultado.status == StatusURL.QUEBRADO
    assert resultado.codigo_http == 404


@pytest.mark.asyncio
async def test_url_sem_protocolo():
    """URL sem protocolo deve ser normalizada para https://."""
    with respx.mock:
        respx.get("https://exemplo.com").mock(return_value=httpx.Response(200))

        async with Verificador() as v:
            resultado = await v.verificar(fonte_id=3, url="exemplo.com")

    assert resultado.url_original == "https://exemplo.com"
    assert resultado.status == StatusURL.OK


@pytest.mark.asyncio
async def test_timeout():
    """URL que não responde deve ter status TIMEOUT."""
    with respx.mock:
        respx.get("https://lento.com").mock(side_effect=httpx.TimeoutException("timeout"))

        async with Verificador() as v:
            resultado = await v.verificar(fonte_id=4, url="https://lento.com")

    assert resultado.status == StatusURL.TIMEOUT


@pytest.mark.asyncio
async def test_lote():
    """Verificação em lote deve retornar um resultado por fonte."""
    fontes = [
        {"id": 1, "url": "https://ok.com"},
        {"id": 2, "url": "https://quebrado.com"},
    ]

    with respx.mock:
        respx.get("https://ok.com").mock(return_value=httpx.Response(200))
        respx.get("https://quebrado.com").mock(return_value=httpx.Response(500))

        async with Verificador() as v:
            resultados = await v.verificar_em_lote(fontes)

    assert len(resultados) == 2
    assert resultados[0].status == StatusURL.OK
    assert resultados[1].status == StatusURL.QUEBRADO


@pytest.mark.asyncio
async def test_requer_atencao():
    """URL quebrada deve ter requer_atencao = True."""
    with respx.mock:
        respx.get("https://erro.com").mock(return_value=httpx.Response(503))

        async with Verificador() as v:
            resultado = await v.verificar(fonte_id=5, url="https://erro.com")

    assert resultado.requer_atencao is True
