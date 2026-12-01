# Mapeamento do fluxo de valor, Sprint 2

**Corte:** 30/11/2026 23:59. **Horas corridas** (não úteis) em todo o documento.
**Fontes:** datas das issues, dos commits, dos PRs, das revisões e dos merges na API do GitHub.
**Reproduzir:** `python docs/metricas/fluxo-itens.py 59 58 57 56` (tempos por item) e
`node docs/metricas/metricas-entrega.mjs --ate=2026-11-30T23:59:00-03:00` (projeto inteiro).
**Marcadores:** todo número é medido, salvo os marcados como *estimado*, com o método ao lado.

## 1. O fluxo real, da ideia ao "no ar"

```mermaid
flowchart LR
  A["História criada<br/>(issue no quadro)"] -->|"espera no backlog<br/>mediana 35 dias"| B["Em progresso<br/>(1º commit)"]
  B -->|"desenvolvimento<br/>mediana 3 min até o PR*"| C["PR aberto"]
  C -->|"fila de revisão<br/>mediana 23 min, máx. 6,8 dias"| D["1ª revisão<br/>de outro integrante"]
  D -->|"ajustes + CI<br/>mediana 1,4 h"| E["Merge na main<br/>(CI verde = implantação)"]
  E -.->|"etapa ainda não existe:<br/>servidor do DCT em combinação"| F["No ar"]
```

\* O relógio do desenvolvimento começa no primeiro commit. Quem trabalha localmente e faz um commit
só no fim aparece com minutos de desenvolvimento.

Etapas que o quadro não mostra: a espera pela revisão (o PR existe, mas ninguém o abriu), a espera
pelo merge depois da aprovação, o CI (cerca de 45 s por execução) e a publicação, que ainda não
existe. Medianas acima: 27 PRs mesclados do projeto (14 com issue ligada para a espera no backlog,
24 com revisão humana registrada).

## 2. Quatro itens concluídos na Sprint 2

| Etapa | #5 quadro e transição (PR #59, Levy) | #6 destino final (PR #58, Levy) | #10 visitas (PR #57, Chistian) | #8 página da espécie (PR #56, Chistian) |
|---|---|---|---|---|
| História criada | 10/09 | 10/09 | 10/09 | 10/09 |
| Espera no backlog (issue até 1º commit) | 1.959 h (81,6 dias) | 1.959 h (81,6 dias) | 1.919 h (80,0 dias) | 1.786 h (74,4 dias) |
| Desenvolvimento (1º commit até o PR) | 0,4 h | 0,1 h | 16,0 h | 11,1 h |
| Fila de revisão (PR até a 1ª revisão) | 0,3 h | 1,1 h | 23,8 h | 0,2 h |
| Revisão até o merge | 3,3 h | 3,4 h | 1,7 h | 16,9 h |
| **Lead time** (issue até o merge) | **1.963 h (81,8 dias)** | **1.964 h (81,8 dias)** | **1.961 h (81,7 dias)** | **1.815 h (75,6 dias)** |
| Processamento, *estimado* | 2,5 h | 4,6 h | 1,3 h | 4,1 h |
| **Eficiência de fluxo** (processamento ÷ lead time) | **0,1%** | **0,2%** | **0,1%** | **0,2%** |
| Lead time desde o 1º commit | 4,0 h | 4,6 h | 41,6 h | 28,2 h |
| Eficiência desde o 1º commit | 62% | 98% | 3% | 15% |

**Média dos quatro itens:** lead time de 80,2 dias e eficiência de fluxo de **0,15%**. Contando só
a partir do primeiro commit, lead time de 19,6 h e eficiência de 45%.

**Como o processamento foi estimado:** não houve apontamento de horas. Os commits de cada PR foram
agrupados em sessões (commits com até 3 h de intervalo formam uma sessão), e cada sessão conta do
primeiro ao último commit, com no mínimo 30 min. É um piso: estudo e trabalho antes do primeiro
commit não aparecem. No #58, a sessão inclui o commit que resolveu o conflito com o #59, por isso a
eficiência desde o 1º commit chega a 98%.

## 3. Gargalos

### Gargalo 1: a história espera meses antes de começar

**O número:** 99% do lead time dos quatro itens foi espera no backlog (de 74 a 82 dias, contra
19,6 h em média depois do primeiro commit). No projeto inteiro, a mediana da issue até o primeiro
commit é de **35,1 dias** (n = 14). As quatro histórias do sistema do viveiro e do portal tiveram o
primeiro commit entre 23 e 30/11, a uma semana do fim.

Parte dessa espera é planejamento legítimo (as histórias foram criadas juntas na Sprint 0 e a API de
que dependiam só ficou pronta em 23/11). Mas a API de lotes e visitas também ficou parada: os PRs
#50 e #51 estavam prontos em 18/11 e só foram revisados em 23/11, e as telas só começaram depois.

### Gargalo 2: a fila de revisão, até 23/11

**O número:** os três PRs que ficaram prontos em 18/11 (#49, #50 e #51) esperaram **2,0, 5,1 e 4,9
dias** pela primeira revisão. O acordo da equipe era revisar em até 24 h. Esse foi o gargalo
atacado na sprint (seção 4), porque a API parada travava as telas de Levy e Chistian.

## 4. Melhoria testada e medida

| | |
|---|---|
| **Mudança no processo** | A partir de 23/11, um responsável por puxar a fila: o PO confere os PRs prontos todo dia, cobra a revisão no grupo e leva a fila às daily meetings de 23 e 25/11 |
| **Responsável** | Pedro |
| **Período** | 23 a 30/11 (uma semana) |
| **Métrica-alvo** | % dos PRs prontos com a primeira revisão em até 24 h (a mesma que mostrou o gargalo). Alvo: 100%, mediana da fila abaixo de 24 h |
| **Antes** (01 a 22/11) | **0 de 3** em até 24 h; fila mediana de **4,9 dias** (#49, #50, #51) |
| **Depois** (23 a 30/11) | **10 de 10** em até 24 h; fila mediana de **16 min** (#52 a #59, #61 e #63; maior espera, #57, com 23,8 h) |
| **Resultado** | Alvo atingido. Ressalva: a semana depois da mudança é a última da sprint, quando todos estavam focados na entrega, então parte do efeito pode ser o prazo e não a mudança |

### Próxima melhoria, para o gargalo 1

| | |
|---|---|
| **Mudança** | Nenhuma história fica mais de 7 dias em "Pronto para começar" sem PR em rascunho; quem não conseguir começar devolve a história no checkpoint semanal |
| **Responsável** | Scrum Master do próximo projeto |
| **Métrica-alvo** | Mediana da issue (ou da entrada em "Em progresso") até o primeiro commit: de 35 dias para no máximo 7 dias |
| **Como medir** | `node docs/metricas/metricas-entrega.mjs`, linha "Espera (issue criada até 1º commit)" |

## 5. Como ler com cuidado

- As etapas não somam entre si: cada uma tem o próprio n, e a soma de medianas não é a mediana do
  total.
- A espera no backlog mistura ordem de prioridade (esperar a API ficar pronta) e desperdício.
- O merge na `main` é a última etapa medida. Quando o sistema estiver no servidor do DCT, a etapa
  "merge até no ar" entra no mapa.
