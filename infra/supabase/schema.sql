-- ─────────────────────────────────────────────────────────────────────────────
-- Voto Claro — Schema principal
-- Banco: PostgreSQL via Supabase
-- Versão: 1.0 | Maio 2026
-- ─────────────────────────────────────────────────────────────────────────────
-- Executar em ordem: schema.sql → policies.sql → seed.sql

-- Extensão para UUIDs (opcional, usamos serial por simplicidade)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Tipos enumerados ─────────────────────────────────────────────────────────

CREATE TYPE tipo_eleicao AS ENUM ('federal', 'municipal');

CREATE TYPE tipo_fonte AS ENUM ('oficial', 'independente', 'jornalismo');

CREATE TYPE tipo_cargo AS ENUM (
  'presidente',
  'governador',
  'senador',
  'deputado_federal',
  'deputado_estadual',
  'prefeito',
  'vereador'
);

-- ─── Tabelas ──────────────────────────────────────────────────────────────────

-- Ciclos eleitorais
CREATE TABLE ciclos (
  id           SERIAL PRIMARY KEY,
  ano          INTEGER NOT NULL,
  tipo         tipo_eleicao NOT NULL,
  data_inicio  DATE NOT NULL,
  data_fim     DATE NOT NULL,
  ativo        BOOLEAN NOT NULL DEFAULT FALSE,

  CONSTRAINT ciclos_ano_tipo_unique UNIQUE (ano, tipo),
  CONSTRAINT ciclos_datas_validas CHECK (data_fim > data_inicio)
);

COMMENT ON TABLE ciclos IS 'Ciclos eleitorais — define o período em que uma eleição está ativa na plataforma.';
COMMENT ON COLUMN ciclos.ativo IS 'Apenas um ciclo deve estar ativo por vez. Controle via RLS e lógica do agente.';

-- Cargos por UF (e por município para cargos locais)
CREATE TABLE cargos_por_uf (
  id        SERIAL PRIMARY KEY,
  ciclo_id  INTEGER NOT NULL REFERENCES ciclos(id) ON DELETE CASCADE,
  uf        CHAR(2) NOT NULL,            -- sigla do estado: 'SP', 'RJ', etc.
  municipio TEXT,                         -- NULL = cargo estadual/federal
  cargo     tipo_cargo NOT NULL,
  ativo     BOOLEAN NOT NULL DEFAULT TRUE,

  CONSTRAINT cargos_por_uf_unique UNIQUE (ciclo_id, uf, municipio, cargo)
);

CREATE INDEX idx_cargos_por_uf_ciclo_uf ON cargos_por_uf (ciclo_id, uf);
CREATE INDEX idx_cargos_por_uf_municipio ON cargos_por_uf (municipio) WHERE municipio IS NOT NULL;

COMMENT ON TABLE cargos_por_uf IS 'Cargos disponíveis por UF (e município para cargos locais) em cada ciclo eleitoral.';
COMMENT ON COLUMN cargos_por_uf.municipio IS 'NULL indica cargo estadual ou federal (não vinculado a município específico).';

-- Fontes de informação
CREATE TABLE fontes (
  id             SERIAL PRIMARY KEY,
  cargo_id       INTEGER NOT NULL REFERENCES cargos_por_uf(id) ON DELETE CASCADE,
  nome_fonte     TEXT NOT NULL,
  url            TEXT NOT NULL,
  tipo           tipo_fonte NOT NULL,
  descricao_curta TEXT NOT NULL,          -- máximo sugerido: 120 caracteres
  ativo          BOOLEAN NOT NULL DEFAULT TRUE,
  validado_em    TIMESTAMPTZ,
  validado_por   TEXT,

  CONSTRAINT fontes_url_cargo_unique UNIQUE (cargo_id, url)
);

CREATE INDEX idx_fontes_cargo_id ON fontes (cargo_id);
CREATE INDEX idx_fontes_ativo ON fontes (ativo) WHERE ativo = TRUE;

COMMENT ON TABLE fontes IS 'Links para fontes de informação eleitoral, organizados por cargo.';
COMMENT ON COLUMN fontes.url IS 'URL sem protocolo (ex: divulgacandcontas.tse.jus.br). O frontend adiciona https://.';
COMMENT ON COLUMN fontes.descricao_curta IS 'Descrição do que o usuário encontrará nesta fonte. Máximo 120 caracteres.';

-- Auditoria completa de todas as alterações
CREATE TABLE audit_log (
  id                SERIAL PRIMARY KEY,
  tabela_alterada   TEXT NOT NULL,
  operacao          TEXT NOT NULL CHECK (operacao IN ('insert', 'update', 'delete')),
  dados_anteriores  JSONB,
  dados_novos       JSONB NOT NULL,
  operador          TEXT NOT NULL,
  criado_em         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_log_tabela ON audit_log (tabela_alterada);
CREATE INDEX idx_audit_log_criado_em ON audit_log (criado_em DESC);

COMMENT ON TABLE audit_log IS 'Registro imutável de todas as alterações no banco. Base para rollback em < 5 minutos.';
