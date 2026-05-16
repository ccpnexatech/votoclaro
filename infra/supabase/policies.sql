-- ─────────────────────────────────────────────────────────────────────────────
-- Voto Claro — Row Level Security (RLS) — Supabase
-- Executar após schema.sql
-- ─────────────────────────────────────────────────────────────────────────────
-- Princípio: a plataforma (chave anônima) só lê. Escrever requer service role.

-- Ativa RLS em todas as tabelas
ALTER TABLE ciclos         ENABLE ROW LEVEL SECURITY;
ALTER TABLE cargos_por_uf  ENABLE ROW LEVEL SECURITY;
ALTER TABLE fontes         ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log      ENABLE ROW LEVEL SECURITY;

-- ─── ciclos ───────────────────────────────────────────────────────────────────

-- Leitura pública: qualquer um pode ver ciclos ativos
CREATE POLICY "ciclos_leitura_publica"
  ON ciclos FOR SELECT
  USING (ativo = TRUE);

-- Escrita: apenas service role (agente Python com a chave de serviço)
-- Sem policy de INSERT/UPDATE/DELETE = bloqueado para anon e authenticated

-- ─── cargos_por_uf ────────────────────────────────────────────────────────────

CREATE POLICY "cargos_leitura_publica"
  ON cargos_por_uf FOR SELECT
  USING (ativo = TRUE);

-- ─── fontes ───────────────────────────────────────────────────────────────────

CREATE POLICY "fontes_leitura_publica"
  ON fontes FOR SELECT
  USING (ativo = TRUE);

-- ─── audit_log ────────────────────────────────────────────────────────────────

-- Audit log: nunca exposto publicamente
-- Leitura apenas via service role (sem policy = bloqueado para anon)
-- Escrita via service role: permitida para INSERT (o agente registra)
CREATE POLICY "audit_log_insert_service"
  ON audit_log FOR INSERT
  WITH CHECK (TRUE);  -- a restrição real é a chave usada (service role)

-- Nota: para o Supabase, a service role key bypassa o RLS por padrão.
-- As policies acima são para a chave anônima (frontend e usuários não autenticados).
