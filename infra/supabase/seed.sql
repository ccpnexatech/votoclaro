-- ─────────────────────────────────────────────────────────────────────────────
-- Voto Claro — Seed inicial
-- Fontes validadas conforme VotoClaro_Arquitetura_v1.docx
-- Executar após schema.sql e policies.sql
-- ─────────────────────────────────────────────────────────────────────────────

-- ─── Ciclo eleitoral 2026 ────────────────────────────────────────────────────
INSERT INTO ciclos (ano, tipo, data_inicio, data_fim, ativo) VALUES
  (2026, 'federal', '2026-01-01', '2026-10-31', TRUE);

-- ─── Cargos federais (sem municipio — valem para todos os estados) ────────────
-- Exemplo para SP — replicar para demais UFs conforme necessidade

INSERT INTO cargos_por_uf (ciclo_id, uf, municipio, cargo) VALUES
  (1, 'SP', NULL, 'presidente'),
  (1, 'SP', NULL, 'senador'),
  (1, 'SP', NULL, 'deputado_federal'),
  (1, 'SP', NULL, 'governador'),
  (1, 'SP', NULL, 'deputado_estadual'),
  -- Municípios exemplos para São Paulo
  (1, 'SP', 'São Paulo', 'prefeito'),
  (1, 'SP', 'São Paulo', 'vereador'),
  (1, 'SP', 'Campinas', 'prefeito'),
  (1, 'SP', 'Campinas', 'vereador');

-- ─── Fontes — TSE DivulgaCandContas ──────────────────────────────────────────
-- Fonte oficial do TSE: candidaturas, patrimônio, prestação de contas, proposta

-- Para cargo de presidente (id 1 no seed acima)
INSERT INTO fontes (cargo_id, nome_fonte, url, tipo, descricao_curta, validado_em, validado_por) VALUES
  (1, 'TSE DivulgaCandContas', 'divulgacandcontas.tse.jus.br',
   'oficial', 'Candidaturas, patrimônio declarado e prestação de contas — fonte oficial do TSE.',
   NOW(), 'seed-inicial'),

  (1, 'Perfil Político (OKBR)', 'perfilpolitico.serenata.ai',
   'oficial', 'Histórico de candidaturas, patrimônio declarado e mudanças de partido.',
   NOW(), 'seed-inicial'),

  (1, 'Transparência Brasil', 'transparencia.org.br',
   'independente', 'Cruzamento de financiamento de campanha com contratos públicos.',
   NOW(), 'seed-inicial');

-- Para cargo de senador (id 2)
INSERT INTO fontes (cargo_id, nome_fonte, url, tipo, descricao_curta, validado_em, validado_por) VALUES
  (2, 'TSE DivulgaCandContas', 'divulgacandcontas.tse.jus.br',
   'oficial', 'Candidaturas, patrimônio declarado e prestação de contas — fonte oficial do TSE.',
   NOW(), 'seed-inicial'),

  (2, 'Congresso em Foco', 'congressoemfoco.uol.com.br',
   'independente', 'Histórico de votações, presença e propostas de deputados e senadores.',
   NOW(), 'seed-inicial'),

  (2, 'Fiquem Sabendo', 'fiquemsabendo.com.br',
   'jornalismo', 'Pedidos de acesso à informação e datasets liberados via LAI.',
   NOW(), 'seed-inicial');

-- Para cargo de deputado federal (id 3)
INSERT INTO fontes (cargo_id, nome_fonte, url, tipo, descricao_curta, validado_em, validado_por) VALUES
  (3, 'TSE DivulgaCandContas', 'divulgacandcontas.tse.jus.br',
   'oficial', 'Candidaturas, patrimônio declarado e prestação de contas — fonte oficial do TSE.',
   NOW(), 'seed-inicial'),

  (3, 'Congresso em Foco', 'congressoemfoco.uol.com.br',
   'independente', 'Histórico de votações, presença e propostas de deputados e senadores.',
   NOW(), 'seed-inicial'),

  (3, 'Agência Pública', 'apublica.org',
   'jornalismo', 'Jornalismo investigativo independente com filtro por tema e estado.',
   NOW(), 'seed-inicial');

-- Para governador (id 4)
INSERT INTO fontes (cargo_id, nome_fonte, url, tipo, descricao_curta, validado_em, validado_por) VALUES
  (4, 'TSE DivulgaCandContas', 'divulgacandcontas.tse.jus.br',
   'oficial', 'Candidaturas, patrimônio declarado e prestação de contas — fonte oficial do TSE.',
   NOW(), 'seed-inicial'),

  (4, 'Perfil Político (OKBR)', 'perfilpolitico.serenata.ai',
   'oficial', 'Histórico de candidaturas, patrimônio declarado e mudanças de partido.',
   NOW(), 'seed-inicial'),

  (4, 'Transparência Brasil', 'transparencia.org.br',
   'independente', 'Cruzamento de financiamento de campanha com contratos públicos.',
   NOW(), 'seed-inicial');

-- Para prefeito São Paulo (id 6)
INSERT INTO fontes (cargo_id, nome_fonte, url, tipo, descricao_curta, validado_em, validado_por) VALUES
  (6, 'TSE DivulgaCandContas', 'divulgacandcontas.tse.jus.br',
   'oficial', 'Candidaturas, patrimônio declarado e prestação de contas — fonte oficial do TSE.',
   NOW(), 'seed-inicial'),

  (6, 'Querido Diário (OKBR)', 'queridodiario.ok.org.br',
   'oficial', 'Diários oficiais municipais em formato aberto e pesquisável.',
   NOW(), 'seed-inicial'),

  (6, 'Transparência Brasil', 'transparencia.org.br',
   'independente', 'Cruzamento de financiamento de campanha com contratos públicos.',
   NOW(), 'seed-inicial');
