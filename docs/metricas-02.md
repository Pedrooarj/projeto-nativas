# Métricas DORA, Sprint 2

**Período:** Sprint 2, de 01/11 a 30/11/2026, com o projeto inteiro (desde 10/09) ao lado para comparação.
**Corte da medição:** 30/11/2026 23:59 (horário de Brasília). **Fonte:** API do GitHub, pelo `gh`.
**Saída completa do comando (rodado às 22h30 de 30/11, com o corte no prazo):** [`metricas/saida-2026-11-30.txt`](metricas/saida-2026-11-30.txt).

## 1. O que é uma implantação neste projeto

O sistema ainda não está no ar: a hospedagem no servidor do DCT/CERES está em combinação com a
universidade. Por isso, seguindo o guia da Sprint 2, **uma implantação é um merge na `main` com o
CI verde**. Cada merge na `main` dispara o CI (lint, testes da API e build do portal) e deixa a
`main` pronta para `docker compose up`. Não há release nem tag até o corte (0 e 0).

Consequência: as métricas medem a **entrega na `main`**, não o uso em produção. Elas não devem ser
comparadas com as faixas de desempenho do relatório DORA.

## 2. Como reproduzir

Com o `gh` autenticado, na raiz do repositório (Node 20 ou mais novo, sem dependências):

```bash
node docs/metricas/metricas-entrega.mjs --ate=2026-11-30T23:59:00-03:00
```

O script só faz consultas de leitura (`gh api`, `gh pr list`, `gh run list`) e imprime todos os
números deste documento: merges por período, lead time e cycle time por PR, execuções do CI e as
filas de revisão. Para os tempos por etapa de um item:

```bash
python docs/metricas/fluxo-itens.py 59 58 57 56
```

**Limites da fonte:** uma branch apagada no GitHub sai da contagem de commits; o horário do commit
é o do autor (pode ter sido feito antes do push); um dado editado no GitHub depois do corte pode
mudar o resultado. Os PRs mesclados depois deste documento (o próprio PR dele, por exemplo) entram
se o comando for rodado com corte posterior.

## 3. As quatro métricas

| Métrica | Definição usada | Sprint 2 | Projeto inteiro |
|---|---|---|---|
| Frequência de implantação | Merges na `main` por semana | **13 merges em 4,3 semanas = 3,0 por semana**, em 4 dias distintos | 29 merges em 11 semanas = 2,6 por semana, em 12 dias |
| Tempo de espera da mudança (lead time) | Do primeiro commit do PR até o merge | **mediana 1,7 dia**, média 2,7 dias, de 1,2 h a 7,0 dias (n = 13) | mediana 9,3 h, média 2,3 dias, de 2 min a 11,5 dias (n = 29) |
| Taxa de falha de mudança | Execuções do CI na `main` que falharam (`failure`, `timed_out`, `startup_failure`) | **0 de 13 = 0%** | 0 de 34 = 0% |
| Tempo de recuperação | Do primeiro incidente na `main` até o próximo CI verde | **sem dado: nenhum incidente** | sem dado |

Indicador complementar (taxa de retrabalho): PRs mesclados cujo objetivo era corrigir um merge
anterior. Na Sprint 2, **0 de 13**. No projeto inteiro, 1 de 29 (#48, que corrigiu o link do vídeo
no README).

## 4. A distribuição, não só a média

**Merges por semana (projeto inteiro)**

| Semana | Merges | PRs |
|---|---|---|
| 14 a 20/09 | 3 | #22, #24, #25 |
| 21 a 27/09 | 2 | #37, #33 |
| 28/09 a 04/10 | 2 | #38, #34 |
| 05 a 11/10 | 0 | |
| 12 a 18/10 | 9 | #39 a #48 (fim da Sprint 1) |
| 19/10 a 15/11 | 0 | quatro semanas sem merge (prova da disciplina e adiamento da sprint) |
| 16 a 22/11 | 1 | #49 |
| 23 a 29/11 | 7 | #50 a #56 |
| 30/11 | 5 | #57, #58, #59, #61, #63 |

**Lead time por PR da Sprint 2** (primeiro commit até o merge)

| PR | Autor | Lead time | Fila de revisão | Revisão até o merge |
|---|---|---|---|---|
| #49 endpoints públicos | Pedro | 7,0 dias | 2,0 dias | 1 min |
| #50 API de lotes | Pedro | 5,1 dias | 5,1 dias | 34 min |
| #51 API de visitas | Pedro | 5,1 dias | 4,9 dias | 5,0 h |
| #52 importação do acervo | Pedro | 5,1 dias | 1 min | 5,0 h |
| #53 portal próximo ao protótipo | Pedro | 4,6 dias | 0 min | 5,2 h |
| #54 docker compose | Pedro | 4,6 dias | 0 min | 5,2 h |
| #55 lint no CI | Pedro | 1,5 h | 8 min | 0 min |
| #56 página da espécie | Chistian | 1,2 dia | 11 min | 16,9 h |
| #57 visitas ao viveiro | Chistian | 1,7 dia | 23,8 h | 1,7 h |
| #59 quadro e transição de lotes | Levy | 4,0 h | 20 min | 3,3 h |
| #58 destino final do lote | Levy | 4,6 h | 1,1 h | 3,4 h |
| #61 documentação da entrega | Pedro | 1,3 h | 1,3 h | 0 min |
| #63 visual do protótipo | Pedro | 1,2 h | 33 min | 32 min |

## 5. Interpretação

**O que os números dizem**
- **A entrega foi concentrada no fim.** 12 dos 13 merges da Sprint 2 aconteceram nos últimos 8
  dias (23 a 30/11), e 4 semanas seguidas (19/10 a 15/11) não tiveram nenhum merge. A média de 2,6
  merges por semana esconde esse padrão: por semana, a Sprint 2 teve 0, 0, 1, 7 e 5 merges.
- **O lead time alto da sprint veio da fila de revisão, não do desenvolvimento.** Os PRs #49, #50 e
  #51 ficaram prontos em 18/11 e esperaram de 2 a 5 dias pela primeira revisão. Sem essa espera, o
  lead time deles cairia para horas. Depois da cobrança diária a partir de 23/11, todos os PRs
  seguintes tiveram a primeira revisão em menos de 24 h (ver [fluxo-de-valor.md](fluxo-de-valor.md)).
- **As histórias da equipe tiveram lead time curto depois do primeiro commit** (4 a 41 h para #56 a
  #59), mas começaram tarde: o primeiro commit de cada uma foi entre 23 e 30/11.
- **A `main` nunca quebrou.** 34 de 34 execuções do CI na `main` passaram. Duas execuções em PR
  falharam e não chegaram à `main`: a do #58 num estado intermediário da resolução de conflito,
  corrigida antes do merge, e a do PR de prova [#60](https://github.com/Pedrooarj/projeto-nativas/pull/60),
  que quebra um teste de propósito e fica bloqueado.

**O que os números não dizem**
- 0% de falha mede o CI, não o uso. Sem produção, não sabemos quantos defeitos chegariam ao usuário;
  por isso o tempo de recuperação fica sem valor, em vez de zero.
- O lead time começa no primeiro commit. Trabalho local antes dele não aparece, e o tempo que a
  história passou no backlog também não (esse tempo está no mapa do fluxo).
- Com n = 13, uma semana atípica muda a mediana. Os números descrevem esta equipe neste semestre,
  não uma tendência.

## 6. O que mudaria a leitura

- Publicar no servidor do DCT e registrar cada publicação como release. A partir daí, frequência e
  lead time passam a medir a entrega ao usuário.
- Definir o que é falha em produção (erro 5xx, bug aberto por usuário), para a taxa de falha e o
  tempo de recuperação deixarem de ser substitutos.
