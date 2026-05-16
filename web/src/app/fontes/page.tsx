'use client'

// Página — Passo 3 de 3: lista de fontes por cargo
// É o destino final: mostra os links filtrados por cargo e tipo.

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { getCicloAtivo, getCargosPorUF, getFontesPorCargo } from '@/lib/queries'
import type { CargoPorUF, Fonte } from '@/types'
import { LABEL_CARGO, LABEL_TIPO_FONTE } from '@/types'

interface CargoComFontes {
  cargo: CargoPorUF
  fontes: Fonte[]
}

export default function FontesPage() {
  const router = useRouter()
  const params = useSearchParams()
  const uf = params.get('uf') ?? ''
  const municipio = params.get('municipio') ?? ''

  const [dados, setDados] = useState<CargoComFontes[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    if (!uf) {
      router.replace('/')
      return
    }

    async function carregarFontes() {
      setCarregando(true)
      setErro(null)
      try {
        const ciclo = await getCicloAtivo()
        if (!ciclo) {
          setErro('Nenhum ciclo eleitoral ativo no momento.')
          return
        }

        const cargos = await getCargosPorUF(ciclo.id, uf, municipio || undefined)

        const resultado: CargoComFontes[] = await Promise.all(
          cargos.map(async (cargo) => ({
            cargo,
            fontes: await getFontesPorCargo(cargo.id),
          }))
        )

        // Exibe apenas cargos que têm fontes
        setDados(resultado.filter((r) => r.fontes.length > 0))
      } catch {
        setErro('Erro ao carregar fontes. Tente novamente.')
      } finally {
        setCarregando(false)
      }
    }

    carregarFontes()
  }, [uf, municipio, router])

  const titulo = municipio ? `${municipio} — ${uf}` : uf

  return (
    <div className="min-h-screen px-4 py-8 max-w-lg mx-auto">
      <header className="mb-8">
        <button
          onClick={() => router.back()}
          className="text-sm mb-4 flex items-center gap-1"
          style={{ color: 'var(--color-brand-dk)' }}
          aria-label="Voltar para seleção de cidade"
        >
          ← Voltar
        </button>
        <h1 className="text-2xl font-bold">Fontes disponíveis</h1>
        <p className="text-base mt-1" style={{ color: 'var(--color-fg)', opacity: 0.75 }}>
          {titulo}
        </p>
      </header>

      {carregando && (
        <p className="text-center py-8" aria-live="polite">Carregando fontes...</p>
      )}

      {erro && (
        <p className="text-center py-8 text-red-600" role="alert">{erro}</p>
      )}

      {!carregando && !erro && dados.length === 0 && (
        <p className="text-center py-8" style={{ color: 'var(--color-fg)', opacity: 0.6 }}>
          Nenhuma fonte cadastrada para esta localidade no momento.
        </p>
      )}

      {!carregando && !erro && dados.length > 0 && (
        <div className="space-y-8">
          {dados.map(({ cargo, fontes }) => (
            <section key={cargo.id} aria-labelledby={`cargo-${cargo.id}`}>
              <h2
                id={`cargo-${cargo.id}`}
                className="text-lg font-semibold mb-3 pb-2 border-b"
                style={{ borderColor: 'var(--color-border)' }}
              >
                {LABEL_CARGO[cargo.cargo] ?? cargo.cargo}
              </h2>

              <ul className="space-y-3" role="list">
                {fontes.map((fonte) => (
                  <li key={fonte.id}>
                    <a
                      href={`https://${fonte.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-fonte no-underline"
                      aria-label={`${fonte.nome_fonte}: ${fonte.descricao_curta} (abre em nova aba)`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="font-semibold text-base">
                          {fonte.nome_fonte}
                        </span>
                        <span
                          className={
                            fonte.tipo === 'oficial'
                              ? 'badge-oficial'
                              : fonte.tipo === 'independente'
                              ? 'badge-independente'
                              : 'badge-jornalismo'
                          }
                        >
                          {LABEL_TIPO_FONTE[fonte.tipo]}
                        </span>
                      </div>
                      <p className="text-sm" style={{ color: 'var(--color-fg)', opacity: 0.75 }}>
                        {fonte.descricao_curta}
                      </p>
                      <p className="text-xs mt-2" style={{ color: 'var(--color-brand)' }}>
                        {fonte.url} ↗
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {/* Indicador de progresso */}
      <div className="mt-12 flex gap-2 justify-center" role="progressbar" aria-valuenow={3} aria-valuemax={3}>
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-border)' }} aria-hidden="true" />
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-border)' }} aria-hidden="true" />
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-brand)' }} aria-hidden="true" />
        <span className="sr-only">Passo 3 de 3: fontes disponíveis</span>
      </div>

      {/* Recomeçar */}
      <div className="mt-8 text-center">
        <button
          onClick={() => router.push('/')}
          className="btn-secondary"
        >
          Pesquisar outro município
        </button>
      </div>
    </div>
  )
}
