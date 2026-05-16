# Voto Claro

**Facilitador de fontes eleitorais para o eleitor brasileiro.**

Recebe seu estado e cidade. Entrega os links certos — filtrados por cargo — apontando para fontes oficiais e organizações independentes reconhecidas.

Não produz conteúdo. Não analisa candidatos. Não emite opinião.

> Metáfora: é um mapa de estradas, não um carro. Mostra onde ir. O eleitor dirige.

---

## O problema que resolve

O Brasil tem dados públicos sobre candidatos. O problema é que esses dados estão fragmentados em dezenas de sistemas, em formatos técnicos inacessíveis para o cidadão comum, sem contexto geográfico e sem um caminho simples até eles.

Voto Claro é esse caminho.

## O que não faz

| Não faz | Por que importa |
|---------|----------------|
| Produz conteúdo próprio | Sem responsabilidade editorial |
| Analisa ou avalia candidatos | Sem risco de parcialidade |
| Armazena dados de candidatos | Sem conflito com LGPD |
| Recebe dados do usuário | Sem cadastro, sem CPF, sem rastreio |
| Emite opinião ou recomendação | Sem influência eleitoral direta |

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js (build estático) |
| Hospedagem | Vercel + Cloudflare CDN |
| Banco de dados | PostgreSQL via Supabase |
| Agente de atualização | Python 3.11+ |

Custo estimado: **R$ 0 a R$ 50/mês**.

## Fontes mapeadas

**Oficiais**
- [TSE DivulgaCandContas](https://divulgacandcontas.tse.jus.br) — candidaturas, patrimônio, prestação de contas
- [Perfil Político (OKBR)](https://perfilpolitico.serenata.ai) — histórico de candidaturas, patrimônio
- [Querido Diário (OKBR)](https://queridodiario.ok.org.br) — diários oficiais municipais pesquisáveis

**Independentes**
- [Transparência Brasil](https://transparencia.org.br) — financiamento de campanha x contratos públicos
- [Congresso em Foco](https://congressoemfoco.uol.com.br) — histórico de votações e presença
- [Fiquem Sabendo](https://fiquemsabendo.com.br) — pedidos de acesso à informação
- [Agência Pública](https://apublica.org) — jornalismo investigativo independente

## Estrutura do repositório

```
web/        Frontend Next.js
agent/      Agente Python de verificação de URLs
infra/      Schema SQL (Supabase) e configuração Cloudflare
docs/       Documentação do projeto
```

## Como rodar localmente

### Frontend

```bash
cd web
cp .env.local.example .env.local
# preencher NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev
```

### Agente Python

```bash
cd agent
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# preencher variáveis de ambiente
python scripts/run.py --dry-run
```

## Fluxo de atualização de dados

Todo ciclo eleitoral (aprox. 6 meses antes das eleições):

1. `python agent/scripts/run.py --dry-run` — verifica URLs, gera relatório
2. Revisar relatório em `agent/reports/`
3. Aprovar ou rejeitar cada mudança
4. `python agent/scripts/run.py --apply-test` — aplica no banco de teste
5. Validar plataforma no ambiente de teste
6. `python agent/scripts/promote.py` — promove para produção
7. Confirmar plataforma em produção
8. Registrar no audit_log

O agente **nunca escreve em produção automaticamente**.

## Princípios de design

- Zero cadastro
- Mobile-first (botões 48x48px, fonte mínimo 16px)
- Uma ação por tela
- Página inicial < 200kb (funciona em 3G)
- WCAG AA (contraste mínimo 4.5:1)

## Roadmap

- **Fase 1** (0–3 meses): MVP web
- **Fase 2** (3–6 meses): testes de usabilidade, expansão de fontes, validação OKBR
- **Fase 3** (6–12 meses): PWA, notificações opcionais, modo offline

## Licença

A definir. Projeto independente, sem fins lucrativos.

---

*Voto Claro — Tecnologia para o lado do eleitor.*
