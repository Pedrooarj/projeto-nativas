# Retrospectiva final (Sprint 2)

**Período:** 01/11 a 30/11/2026 · **Equipe:** Pedro (PO e SM), Chistian, Levy
**Registro:** Pedro, a partir dos dados do repositório; Chistian e Levy revisam e complementam no PR
da entrega.
**Fonte dos números:** [metricas-02.md](metricas-02.md), [fluxo-de-valor.md](fluxo-de-valor.md) e
[metricas-sprint-1.md](metricas-sprint-1.md). Comando: `node docs/metricas/metricas-entrega.mjs --ate=2026-11-30T23:59:00-03:00`.

## 1. Fatos

**Entrega**
- 13 PRs mesclados na `main` na Sprint 2: Pedro 9 (#49 a #55, #61 e #63), Chistian 2 (#56, #57) e
  Levy 2 (#58, #59). Todo integrante integrou ao menos um PR.
- Histórias do MVP fechadas: mapa público (#9), página da espécie com os números da RN-08 (#8),
  visitas ao viveiro (#10), quadro de lotes com transição de etapa (#5) e destino final do lote (#6),
  além das APIs de lotes, visitas e importação do acervo. Abertas no corte: #13 e #23.
- Pipeline: CI com lint, testes da API e build do portal em todo push e PR; `main` protegida (PR com
  1 aprovação e checks obrigatórios, valendo para administradores); `docker compose up` sobe banco,
  API e portal do zero (69 s numa cópia limpa em 30/11). Prova do bloqueio no PR
  [#60](https://github.com/Pedrooarj/projeto-nativas/pull/60).
- 0 falhas do CI na `main` em 34 execuções no semestre.

**Fluxo**
- 12 dos 13 merges da sprint aconteceram entre 23 e 30/11. Por semana: 0, 0, 1, 7 e 5.
- As quatro histórias da equipe (#5, #6, #8, #10) tiveram o primeiro commit entre 23 e 30/11; a
  eficiência de fluxo delas foi de 0,15%, porque 99% do lead time foi espera no backlog.
- A fila de revisão travou a API de 18 a 23/11 (#49, #50, #51 esperaram 2,0, 5,1 e 4,9 dias). Depois
  da melhoria de 23/11, 10 de 10 PRs tiveram a primeira revisão em até 24 h.

**Commits sem merge na Sprint 2:** Pedro 18, Chistian 11, Levy 5. Commit não mede toda a
participação (estudo, revisão, reunião e trabalho local sem push ficam de fora).

## 2. As ações da retrospectiva 01, conferidas

Ações de [retrospectiva-sprint-1.md](retrospectiva-sprint-1.md), seção 3.

| # | Ação | Evidência | Cumprida? |
|---|---|---|---|
| 1 | Revisar PR em até 24 h e no máximo 2 PRs em revisão | 10 de 13 PRs prontos revisados em até 24 h; os 3 fora (#49, #50, #51) ficaram prontos em 18/11 e somaram 3 em revisão ao mesmo tempo, acima do limite de 2. De 23/11 em diante, 10 de 10 dentro do prazo | **Parcial.** Falhou na semana de 18/11 e foi corrigida com um responsável pela fila (fluxo-de-valor.md §4) |
| 2 | Abrir PR em rascunho na primeira semana de cada história | Nenhuma das histórias #5, #6, #8 e #10 teve PR em rascunho: os PRs foram abertos já prontos, entre 24 e 30/11, de 75 a 82 dias depois da criação da issue | **Não.** É a causa do gargalo 1 do mapa do fluxo |
| 3 | Registrar a capacidade de cada um em pontos na Planning e redistribuir no checkpoint | Não há registro de capacidade no repositório nem no quadro. A redistribuição aconteceu em 18/11, quando o PO assumiu as APIs de lotes e visitas para destravar as telas | **Não**, como combinado. Houve redistribuição, mas tarde |

Combinados da seção 4 da retrospectiva 01:
- **Pair programming de Levy e Chistian com `Co-authored-by`:** não há nenhum commit com
  `Co-authored-by` entre os dois na Sprint 2. Não cumprido.
- **Checkpoint semanal registrado no grupo:** houve cobrança no grupo a partir de 23/11 e as daily
  meetings com o professor em 23 e 25/11; não houve checkpoint nas semanas de 02 a 15/11.
- **TDD e revisão com `main` protegida:** mantidos. As APIs da sprint têm os testes commitados antes da
  implementação, e nenhum PR entrou sem aprovação.

## 3. A evolução do processo, da Sprint 1 ao fim

| | Sprint 1 (14/09 a 16/10) | Sprint 2 (01 a 30/11) |
|---|---|---|
| PRs mesclados | 13 até 16/10 | 13 |
| Merges por semana | 3, 2, 2, 0, 6 | 0, 0, 1, 7, 5 |
| Cycle time médio (abertura do PR até o merge) | 2,4 dias | 2,6 dias |
| Lead time das histórias de produto (issue até o merge) | 35 a 36 dias | 75 a 82 dias |
| Maior espera por revisão | 12 dias (#34) | 5,1 dias (#50) |
| PRs revisados em até 24 h | sem medição (acordo criado em 18/09) | 10 de 13 (10 de 10 depois de 23/11) |
| WIP em revisão, pior momento | 4 (25/09) | 3 (18 a 23/11) |
| Falhas do CI na `main` | 0 | 0 |
| Pipeline | build e testes | lint, testes, build, checks obrigatórios e `docker compose` |

**Leitura:** a revisão melhorou (a pior espera caiu de 12 para 5 dias, e depois da melhoria todo PR
foi revisado no mesmo dia) e o pipeline ficou completo. O padrão de entregar no fim não mudou: na
Sprint 1 foram 6 de 13 PRs na última semana; na Sprint 2, 12 de 13 nos últimos 8 dias. O lead time
das histórias dobrou porque elas ficaram mais tempo no backlog.

## 4. O uso de IA

Registro completo em [uso-de-ia.md](uso-de-ia.md).

**Onde ajudou**
- Nas APIs (Sprints 1 e 2), com os testes escritos antes da implementação: as telas da equipe
  consumiram contratos testados, e a `main` não quebrou.
- No pipeline e na medição: lint no CI, `docker compose`, e o script que tira as métricas do GitHub
  (reprodutível, em vez de contagem à mão).
- Na revisão: os comentários dos PRs #58 e #59 apontaram o conflito entre os dois antes do merge, e a
  resolução foi testada com build antes de subir.

**Onde atrapalhou**
- Concentrou a produção no PO: 9 dos 13 PRs da sprint saíram do PO com a ferramenta, em lotes
  grandes, e três deles ficaram prontos no mesmo dia (18/11), criando a fila de revisão que travou o
  fluxo.
- Os rascunhos gerados precisaram de correção depois da revisão (commits `619c8f8` e `98349e6`): a
  ferramenta produz rápido, mas o texto precisa de alguém que confira cada número.
- Revisar código gerado em volume é mais lento do que gerá-lo, e isso pesou sobre os outros dois
  integrantes.

**O que faríamos diferente**
- Usar a IA para destravar a equipe (revisão, pareamento, exemplos) mais do que para produzir lotes
  grandes, e abrir um PR gerado por vez.
- Manter a regra deste projeto: quem usa a ferramenta registra o uso e precisa conseguir explicar o
  que foi feito.

## 5. Causas

**Problema escolhido:** as histórias da equipe só começaram na última semana (5 Porquês).
1. Por que #5, #6, #8 e #10 tiveram o primeiro commit entre 23 e 30/11? Porque dependiam das APIs de
   lotes, visitas e espécies, que só entraram na `main` em 20 e 23/11.
2. Por que as APIs entraram tão tarde? Porque foram começadas em 13 e 18/11 e, prontas, esperaram até
   5 dias pela revisão.
3. Por que começaram só em novembro? Porque de 19/10 a 15/11 não houve trabalho no repositório
   (prova da disciplina e outras entregas), e ninguém sinalizou que a sprint estava parada.
4. Por que ninguém sinalizou? Porque o checkpoint semanal e o registro de capacidade, combinados na
   retrospectiva 01, não aconteceram.
5. Por que não aconteceram? Porque não tinham um momento fixo nem um responsável que verificasse.

**Causa raiz:** os combinados de acompanhamento (checkpoint, capacidade, PR em rascunho) não tinham
data fixa nem dono, então a sprint ficou quatro semanas sem que o atraso aparecesse.

## 6. Ações para um próximo projeto

| # | Ação | Responsável | Prazo | Como verificar |
|---|---|---|---|---|
| 1 | Checkpoint semanal em dia e hora fixos, com a pergunta "o que está parado?" registrada no quadro | Scrum Master | Primeira semana do projeto | Um registro por semana; nenhuma semana sem merge sem justificativa escrita |
| 2 | História com mais de 7 dias em "Pronto para começar" sem PR em rascunho volta para o checkpoint | Cada autor; SM verifica | Desde a primeira Planning | Mediana da issue até o primeiro commit de no máximo 7 dias (hoje, 35) |
| 3 | Manter um responsável diário pela fila de revisão, com rodízio semanal | Rodízio entre os integrantes | Desde a primeira semana | 100% dos PRs prontos revisados em até 24 h (a melhoria desta sprint atingiu 10 de 10) |
