'use client'

// Página — Passo 2 de 3: selecionar cidade
// Carrega municípios do banco via Supabase.

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { getCicloAtivo, getMunicipiosPorUF } from '@/lib/queries'
import { ESTADOS } from '@/types'

export default function CidadePage() {
  const router = useRouter()
  const params = useSearchParams()
  const uf = params.get('uf') ?? ''

  const [municipios, setMunicipios] = useState<string[]>([])
  const [municipioSelecionado, setMunicipioSelecionado] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  const nomeEstado = ESTADOS.find((e) => e.uf === uf)?.nome ?? uf

  useEffect(() => {
    if (!uf) {
      router.replace('/')
      return
    }

    async function carregarMunicipios() {
      setCarregando(true)
      setErro(null)
      try {
        const ciclo = await getCicloAtivo()
        if (!ciclo) {
          setErro('Nenhum ciclo eleitoral ativo no momento.')
          return
        }
        const lista = await getMunicipiosPorUF(ciclo.id, uf)
        setMunicipios(lista)
      } catch {
        setErro('Erro ao carregar municípios. Tente novamente.')
      } finally {
        setCarregando(false)
      }
    }

    carregarMunicipios()
  }, [uf, router])

  function handleContinuar() {
    if (!municipioSelecionado) return
    router.push(`/fontes?uf=${uf}&municipio=${encodeURIComponent(municipioSelecionado)}`)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-bold mb-2">Voto Claro</h1>
        <p className="text-lg" style={{ color: 'var(--color-fg)', opacity: 0.75 }}>
          {nomeEstado}
        </p>
      </header>

      <section aria-labelledby="titulo-passo2" className="w-full max-w-sm">
        <h2 id="titulo-passo2" className="text-xl font-semibold mb-4 text-center">
          Em qual cidade você vota?
        </h2>

        {carregando && (
          <p className="text-center py-4" aria-live="polite">
            Carregando municípios...
          </p>
        )}

        {erro && (
          <p className="text-center py-4 text-red-600" role="alert">
            {erro}
          </p>
        )}

        {!carregando && !erro && (
          <>
            <div className="mb-6">
              <label htmlFor="cidade" className="block text-base font-medium mb-2">
                Município
              </label>
              <select
                id="cidade"
                value={municipioSelecionado}
                onChange={(e) => setMunicipioSelecionado(e.target.value)}
                className="w-full min-h-[3rem] px-4 rounded-lg border-2 text-base
                           bg-transparent appearance-none cursor-pointer"
                style={{ borderColor: 'var(--color-border)', color: 'var(--color-fg)' }}
                aria-required="true"
              >
                <option value="">Selecione sua cidade</option>
                {municipios.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleContinuar}
              disabled={!municipioSelecionado}
              className="btn-primary w-full"
            >
              Ver fontes
            </button>

            <button
              onClick={() => router.back()}
              className="btn-secondary w-full mt-3"
            >
              Voltar
            </button>
          </>
        )}
      </section>

      <div className="mt-10 flex gap-2" role="progressbar" aria-valuenow={2} aria-valuemax={3}>
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-border)' }} aria-hidden="true" />
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-brand)' }} aria-hidden="true" />
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-border)' }} aria-hidden="true" />
        <span className="sr-only">Passo 2 de 3: selecionar cidade</span>
      </div>
    </div>
  )
}
