// ─── Tipos do schema do banco de dados ────────────────────────────────────────
// Mantidos em sync com infra/supabase/schema.sql

export type TipoEleicao = 'federal' | 'municipal'

export type TipoFonte = 'oficial' | 'independente' | 'jornalismo'

export type Cargo =
  | 'presidente'
  | 'governador'
  | 'senador'
  | 'deputado_federal'
  | 'deputado_estadual'
  | 'prefeito'
  | 'vereador'

export interface Ciclo {
  id: number
  ano: number
  tipo: TipoEleicao
  data_inicio: string  // ISO 8601
  data_fim: string     // ISO 8601
  ativo: boolean
}

export interface CargoPorUF {
  id: number
  ciclo_id: number
  uf: string           // sigla: 'SP', 'RJ', etc.
  municipio: string | null
  cargo: Cargo
  ativo: boolean
}

export interface Fonte {
  id: number
  cargo_id: number
  nome_fonte: string
  url: string
  tipo: TipoFonte
  descricao_curta: string
  ativo: boolean
  validado_em: string  // ISO 8601
  validado_por: string
}

export interface AuditLog {
  id: number
  tabela_alterada: string
  operacao: 'insert' | 'update'
  dados_anteriores: Record<string, unknown> | null
  dados_novos: Record<string, unknown>
  operador: string
  timestamp: string  // ISO 8601
}

// ─── Tipos de UI ──────────────────────────────────────────────────────────────

export interface FonteComCargo extends Fonte {
  cargo: CargoPorUF
}

export interface EstadoOpcao {
  uf: string
  nome: string
}

// Lista de UFs brasileiras (imutável — não vem do banco)
export const ESTADOS: EstadoOpcao[] = [
  { uf: 'AC', nome: 'Acre' },
  { uf: 'AL', nome: 'Alagoas' },
  { uf: 'AP', nome: 'Amapá' },
  { uf: 'AM', nome: 'Amazonas' },
  { uf: 'BA', nome: 'Bahia' },
  { uf: 'CE', nome: 'Ceará' },
  { uf: 'DF', nome: 'Distrito Federal' },
  { uf: 'ES', nome: 'Espírito Santo' },
  { uf: 'GO', nome: 'Goiás' },
  { uf: 'MA', nome: 'Maranhão' },
  { uf: 'MT', nome: 'Mato Grosso' },
  { uf: 'MS', nome: 'Mato Grosso do Sul' },
  { uf: 'MG', nome: 'Minas Gerais' },
  { uf: 'PA', nome: 'Pará' },
  { uf: 'PB', nome: 'Paraíba' },
  { uf: 'PR', nome: 'Paraná' },
  { uf: 'PE', nome: 'Pernambuco' },
  { uf: 'PI', nome: 'Piauí' },
  { uf: 'RJ', nome: 'Rio de Janeiro' },
  { uf: 'RN', nome: 'Rio Grande do Norte' },
  { uf: 'RS', nome: 'Rio Grande do Sul' },
  { uf: 'RO', nome: 'Rondônia' },
  { uf: 'RR', nome: 'Roraima' },
  { uf: 'SC', nome: 'Santa Catarina' },
  { uf: 'SP', nome: 'São Paulo' },
  { uf: 'SE', nome: 'Sergipe' },
  { uf: 'TO', nome: 'Tocantins' },
]

export const LABEL_CARGO: Record<Cargo, string> = {
  presidente:        'Presidente da República',
  governador:        'Governador',
  senador:           'Senador',
  deputado_federal:  'Deputado Federal',
  deputado_estadual: 'Deputado Estadual',
  prefeito:          'Prefeito',
  vereador:          'Vereador',
}

export const LABEL_TIPO_FONTE: Record<TipoFonte, string> = {
  oficial:       'Fonte oficial',
  independente:  'Organização independente',
  jornalismo:    'Jornalismo de dados',
}
