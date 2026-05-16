'use client'

// Página inicial — Passo 1 de 3: selecionar estado
// Princípio: uma ação por tela. Aqui só se escolhe o estado.

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ESTADOS } from '@/types'

export default function HomePage() {
  const router = useRouter()
  const [ufSelecionada, setUfSelecionada] = useState('')

  function handleContinuar() {
    if (!ufSelecionada) return
    router.push(`/cidade?uf=${ufSelecionada}`)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Cabeçalho */}
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-fg)' }}>
          Voto Claro
        </h1>
        <p className="text-lg" style={{ color: 'var(--color-fg)', opacity: 0.75 }}>
          Encontre fontes confiáveis sobre candidatos do seu município.
        </p>
      </header>

      {/* Formulário — passo 1 */}
      <section
        aria-labelledby="titulo-passo1"
        className="w-full max-w-sm"
      >
        <h2
          id="titulo-passo1"
          className="text-xl font-semibold mb-4 text-center"
          style={{ color: 'var(--color-fg)' }}
        >
          Em qual estado você vota?
        </h2>

        <div className="mb-6">
          <label htmlFor="estado" className="block text-base font-medium mb-2">
            Estado
          </label>
          <select
            id="estado"
            value={ufSelecionada}
            onChange={(e) => setUfSelecionada(e.target.value)}
            className="w-full min-h-[3rem] px-4 rounded-lg border-2 text-base
                       bg-transparent appearance-none cursor-pointer
                       focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-fg)' }}
            aria-required="true"
          >
            <option value="">Selecione seu estado</option>
            {ESTADOS.map((estado) => (
              <option key={estado.uf} value={estado.uf}>
                {estado.nome}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleContinuar}
          disabled={!ufSelecionada}
          className="btn-primary w-full"
          aria-disabled={!ufSelecionada}
        >
          Continuar
        </button>
      </section>

      {/* Indicador de progresso — 1 de 3 */}
      <div className="mt-10 flex gap-2" role="progressbar" aria-valuenow={1} aria-valuemax={3}>
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-brand)' }} aria-hidden="true" />
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-border)' }} aria-hidden="true" />
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-border)' }} aria-hidden="true" />
        <span className="sr-only">Passo 1 de 3: selecionar estado</span>
      </div>

      {/* Transparência */}
      <aside className="mt-10 max-w-sm text-center text-sm" style={{ color: 'var(--color-fg)', opacity: 0.6 }}>
        <p>Sem cadastro. Sem CPF. Apenas links para fontes públicas.</p>
      </aside>
    </div>
  )
}
