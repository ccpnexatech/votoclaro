import { supabase } from './supabase'
import type { Ciclo, CargoPorUF, Fonte } from '@/types'

// ─── Ciclo eleitoral ativo ────────────────────────────────────────────────────

export async function getCicloAtivo(): Promise<Ciclo | null> {
  const { data, error } = await supabase
    .from('ciclos')
    .select('*')
    .eq('ativo', true)
    .single()

  if (error) {
    console.error('Erro ao buscar ciclo ativo:', error.message)
    return null
  }

  return data as Ciclo
}

// ─── Cargos por UF ───────────────────────────────────────────────────────────

export async function getCargosPorUF(
  cicloId: number,
  uf: string,
  municipio?: string
): Promise<CargoPorUF[]> {
  let query = supabase
    .from('cargos_por_uf')
    .select('*')
    .eq('ciclo_id', cicloId)
    .eq('uf', uf)
    .eq('ativo', true)

  if (municipio) {
    // Busca cargos específicos do município OU cargos estaduais/federais (municipio null)
    query = query.or(`municipio.eq.${municipio},municipio.is.null`)
  } else {
    query = query.is('municipio', null)
  }

  const { data, error } = await query.order('cargo')

  if (error) {
    console.error('Erro ao buscar cargos:', error.message)
    return []
  }

  return (data ?? []) as CargoPorUF[]
}

// ─── Fontes por cargo ─────────────────────────────────────────────────────────

export async function getFontesPorCargo(cargoId: number): Promise<Fonte[]> {
  const { data, error } = await supabase
    .from('fontes')
    .select('*')
    .eq('cargo_id', cargoId)
    .eq('ativo', true)
    .order('tipo')   // oficial primeiro, independente, jornalismo

  if (error) {
    console.error('Erro ao buscar fontes:', error.message)
    return []
  }

  return (data ?? []) as Fonte[]
}

// ─── Municípios por UF ───────────────────────────────────────────────────────
// Retorna lista de municípios que têm pelo menos um cargo cadastrado

export async function getMunicipiosPorUF(
  cicloId: number,
  uf: string
): Promise<string[]> {
  const { data, error } = await supabase
    .from('cargos_por_uf')
    .select('municipio')
    .eq('ciclo_id', cicloId)
    .eq('uf', uf)
    .eq('ativo', true)
    .not('municipio', 'is', null)

  if (error) {
    console.error('Erro ao buscar municípios:', error.message)
    return []
  }

  // Deduplicar e ordenar
  const municipios = [...new Set((data ?? []).map((r) => r.municipio as string))]
  return municipios.sort((a, b) => a.localeCompare(b, 'pt-BR'))
}
