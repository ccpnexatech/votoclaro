import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Variáveis de ambiente NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY são obrigatórias.'
  )
}

// Cliente somente leitura — usa a chave anônima com RLS ativo no Supabase.
// A plataforma NUNCA escreve em produção. Qualquer operação de escrita
// deve ser feita via agente Python com a service role key, fora deste código.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,  // sem sessão: zero cadastro, zero rastreio
    autoRefreshToken: false,
  },
})
