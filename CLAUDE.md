# Voto Claro — Instruções para Claude Code

## O que é este projeto

Voto Claro é um facilitador de fontes eleitorais para o eleitor brasileiro.
Recebe estado e cidade, entrega links filtrados por cargo e contexto, apontando
para fontes oficiais e organizações independentes reconhecidas.

**Não produz conteúdo. Não analisa candidatos. Não emite opinião.**

Metáfora: mapa de estradas, não carro. Mostra onde ir. O eleitor dirige.

## Estrutura de diretórios

```
/
├── web/                  # Frontend Next.js (App Router, build estático)
│   └── src/
│       ├── app/          # Rotas (page.tsx, layout.tsx)
│       ├── components/   # ui/ e layout/
│       ├── lib/          # supabase.ts, queries.ts, utils.ts
│       ├── types/        # index.ts com tipos do schema
│       └── styles/       # globals.css
├── agent/                # Agente Python de verificação de URLs
│   ├── src/              # verificador.py, relatorio.py, promotor.py
│   ├── tests/            # testes unitários
│   ├── scripts/          # CLI de operação
│   └── reports/          # saída de relatórios (não commitada)
├── infra/
│   ├── supabase/         # schema.sql, seed.sql, policies.sql
│   └── cloudflare/       # _headers, _redirects
├── docs/                 # documentação do projeto
└── .github/workflows/    # CI/CD
```

## Stack técnica

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 14+ (App Router, build estático) |
| Hospedagem | Vercel + Cloudflare CDN |
| Banco | PostgreSQL via Supabase (somente leitura na plataforma) |
| Agente | Python 3.11+ (httpx, asyncio) |
| CI | GitHub Actions |

## Regras críticas de segurança — NUNCA violar

1. **Banco de produção: somente leitura** — a plataforma NUNCA escreve em produção
2. **Credenciais SEMPRE em variáveis de ambiente** — nunca no código
3. **Agente NUNCA promove para produção automaticamente** — requer aprovação humana
4. **Rollback em < 5 minutos** via audit_log
5. **2FA obrigatório** para acesso ao processo de atualização

## Fluxo de atualização de dados (obrigatório, na ordem)

1. Rodar agente em modo verificação `python agent/scripts/run.py --dry-run`
2. Revisar relatório gerado em `agent/reports/`
3. Aprovar ou rejeitar cada mudança (arquivo de decisão)
4. Executar inserts no banco de **teste** `python agent/scripts/run.py --apply-test`
5. Validar plataforma no ambiente de teste
6. Executar script de promoção `python agent/scripts/promote.py`
7. Confirmar plataforma em produção
8. Registrar no audit_log

## Variáveis de ambiente necessárias

### web/.env.local
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

### agent/.env
```
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=   # apenas para o agente
SUPABASE_TEST_URL=
SUPABASE_TEST_SERVICE_ROLE_KEY=
SLACK_WEBHOOK_URL=            # opcional: alertas de URLs quebradas
```

## Schema do banco de dados

```sql
ciclos:         id, ano, tipo (federal|municipal), data_inicio, data_fim, ativo
cargos_por_uf:  id, ciclo_id, uf, municipio (opcional), cargo (enum), ativo
fontes:         id, cargo_id, nome_fonte, url, tipo (oficial|independente|jornalismo),
                descricao_curta, ativo, validado_em, validado_por
audit_log:      id, tabela_alterada, operacao, dados_anteriores (json),
                dados_novos (json), operador, timestamp
```

## Princípios de design inegociáveis

- **Zero cadastro**: sem CPF, sem conta, sem termos longos
- **Mobile-first**: botões mínimo 48x48px, fonte mínimo 16px, sem scroll horizontal
- **Uma ação por tela**: nunca mais de 3 opções na mesma tela
- **Página inicial leve**: < 200kb, funciona em 3G
- **WCAG AA**: contraste mínimo 4.5:1 (texto normal), 3:1 (texto grande)
- **Ícones sempre com texto**: nunca ícone sozinho

## Fontes validadas (não alterar sem revisão)

| Fonte | URL | Tipo |
|-------|-----|------|
| TSE DivulgaCandContas | divulgacandcontas.tse.jus.br | oficial |
| Perfil Político (OKBR) | perfilpolitico.serenata.ai | oficial |
| Querido Diário (OKBR) | queridodiario.ok.org.br | oficial |
| Transparência Brasil | transparencia.org.br | independente |
| Congresso em Foco | congressoemfoco.uol.com.br | independente |
| Fiquem Sabendo | fiquemsabendo.com.br | independente |
| Agência Pública | apublica.org | jornalismo |

## Comandos frequentes

```bash
# Frontend
cd web && npm run dev          # dev server
cd web && npm run build        # build estático
cd web && npm run lint         # lint

# Agente Python
cd agent && python -m pytest   # testes
cd agent && python scripts/run.py --dry-run     # verifica URLs (sem escrita)
cd agent && python scripts/run.py --apply-test  # aplica no banco de teste
cd agent && python scripts/promote.py           # promove teste -> produção

# Infra
# Schema no Supabase:
# psql $DATABASE_URL < infra/supabase/schema.sql
# psql $DATABASE_URL < infra/supabase/seed.sql
```

## Contexto jurídico-político

O projeto só direciona para fontes oficiais e reconhecidas:
- Sem responsabilidade editorial
- Sem risco de parcialidade
- Sem conflito com LGPD (não armazena dados do usuário)
- Protegido contra takedowns: argumento jurídico fraco contra redirecionamento para TSE

## Roadmap

- **Fase 1** (0–3 meses): MVP web — estado/cidade, cargos, links, banco básico, agente, deploy
- **Fase 2** (3–6 meses): testes de usabilidade, acessibilidade, expansão de fontes, OKBR
- **Fase 3** (6–12 meses): PWA, notificações opcionais, modo offline básico

## Ao sugerir mudanças de escopo

Verificar se não viola:
1. Zero cadastro / zero coleta de dados do usuário
2. Zero conteúdo próprio / zero análise de candidatos
3. Somente leitura em produção
4. Custo alvo: R$ 0 a R$ 50/mês
