# Roteiro do vídeo da Sprint 2 (entrega final), 5 minutos

Estrutura pedida no guia da Sprint 2. Cada integrante grava a própria parte (tela + voz), e as partes
são juntadas na ordem abaixo. O vídeo vai ao YouTube como **não listado** e o link entra no README.

**Antes de gravar:** `docker compose up --build` rodando, login feito em
<http://localhost:4173/sistema/login> (conta da coordenação do README), e abertas as abas do PR #60,
da aba Actions e dos documentos `metricas-02.md`, `fluxo-de-valor.md` e `retrospectiva-02.md` no
GitHub. Gravar em 1080p, sem música, falando devagar. Cada parte com a duração indicada: se passar,
cortar fala, não a demonstração.

| Tempo | Quem | Parte |
|---|---|---|
| 0:00 a 0:30 | Pedro | O que a sprint entregou |
| 0:30 a 1:30 | Pedro | Pipeline: PR bloqueado e CI verde |
| 1:30 a 2:30 | Levy | `docker compose up` e o sistema do viveiro |
| 2:30 a 3:15 | Chistian | O portal e as métricas DORA |
| 3:15 a 4:00 | Pedro | O mapa do fluxo: gargalo e melhoria |
| 4:00 a 5:00 | Levy e Chistian | Retrospectiva final |

---

## 0:00 a 0:30 · Pedro · O que a sprint entregou

**Tela:** README no GitHub, rolando até a checklist da Sprint 2.

> "Somos a equipe Nativas: Pedro, Levy e Chistian. O Nativas é o sistema do viveiro do Projeto
> Nativas, do CERES, em Caicó: registra coletas de sementes, lotes de mudas e o destino de cada
> muda, e mostra isso num portal público. Nesta última sprint, fechamos o MVP de ponta a ponta,
> protegemos a main com o CI, subimos tudo com docker compose e medimos o nosso processo com dados
> do próprio repositório."

## 0:30 a 1:30 · Pedro · Pipeline

**Tela 1:** `.github/workflows/ci.yml` e a aba Actions com a main verde.

> "O CI roda em todo push e em todo pull request: lint, os testes da API com um Postgres de verdade
> e o build do portal, em menos de um minuto. A main está verde: 34 execuções no semestre, nenhuma
> falha."

**Tela 2:** Settings → Branches (ou o resultado do `gh api .../branches/main/protection`).

> "A main é protegida: só entra por PR, com uma aprovação de outro integrante e os checks
> obrigatórios, e a regra vale também para administradores."

**Tela 3:** o PR #60, com o check vermelho e o botão de merge bloqueado.

> "Para provar, abrimos o PR 60, que quebra um teste de propósito: o job de testes falha e o GitHub
> não deixa mesclar."

## 1:30 a 2:30 · Levy · `docker compose up` e o sistema do viveiro

**Tela 1:** terminal numa pasta limpa: `docker compose up --build` (cortar a espera do build) até os
contêineres ficarem `healthy`.

> "Numa máquina só com Docker, um comando sobe o banco, a API e o portal. Cada serviço espera o
> anterior ficar saudável, e na primeira vez a API cria os dados de exemplo."

**Tela 2:** login → Lotes. Mostrar o quadro por etapa, criar um lote pelo botão "+ Novo lote" (abre
um modal), avançar um lote da Etapa 1 para a Etapa 2 (recipiente e setor) e registrar o destino de
outro lote como plantio, com local.

> "No sistema do viveiro, fiz o quadro de lotes e o destino final. O quadro mostra cada lote na sua
> etapa. Aqui eu avanço um lote para a Etapa 2, escolhendo o recipiente e o setor. E aqui registro o
> destino final: plantio, com a quantidade e o local. O lote passa para finalizado, e o
> plantio passa a contar no portal."

## 2:30 a 3:15 · Chistian · O portal e as métricas DORA

**Tela 1:** portal → acervo → página de uma espécie com os números do projeto; depois, no sistema, a
tela de visitas.

> "No portal, fiz a página de cada espécie, com os números reais do projeto, e no sistema o registro
> de visitas ao viveiro."

**Tela 2:** `docs/metricas-02.md`, tabela da seção 3 e a de merges por semana.

> "Como o sistema ainda não está no ar, contamos como implantação cada merge na main com o CI verde.
> Na Sprint 2 foram 13, mas 12 deles nos últimos oito dias: por semana, zero, zero, um, sete e cinco.
> O lead time mediano foi de 1,7 dia, e a taxa de falha na main foi zero. Os comandos para repetir
> cada número estão no documento."

## 3:15 a 4:00 · Pedro · O mapa do fluxo

**Tela:** `docs/fluxo-de-valor.md`: o diagrama, a tabela dos quatro itens e a seção 4.

> "No mapa do fluxo, medimos quatro histórias da ponta ao merge. A eficiência de fluxo foi de 0,15
> por cento: 99 por cento do tempo, a história ficou esperando no backlog. Durante a sprint, o
> gargalo visível foi a fila de revisão: três PRs da API esperaram até cinco dias. A melhoria foi ter
> um responsável conferindo a fila todo dia, a partir de 23/11. A métrica era a porcentagem de PRs
> revisados em até 24 horas: antes, zero de três; depois, dez de dez."

## 4:00 a 5:00 · Levy e Chistian · Retrospectiva final

**Tela:** `docs/retrospectiva-02.md`, seções 2 e 3.

**Chistian (30 s):**
> "Conferimos as ações da retrospectiva 1. A revisão em 24 horas foi cumprida em parte: falhou na
> semana de 18/11 e foi corrigida. O PR em rascunho na primeira semana e o registro de capacidade não
> foram cumpridos, e é por isso que as nossas histórias começaram só na última semana."

**Levy (30 s):**
> "Comparando com a Sprint 1, a pior espera por revisão caiu de 12 para 5 dias e o pipeline ficou
> completo, mas continuamos entregando no fim. Sobre IA: ajudou nas APIs com testes e na medição, e
> atrapalhou quando gerou PRs grandes de uma vez, que criaram fila. Para o próximo projeto: checkpoint
> semanal fixo, história parada há mais de sete dias volta para discussão, e um responsável pela fila
> de revisão. Obrigado!"

---

**Depois de gravar:** juntar as partes na ordem, conferir que fica entre 4:45 e 5:15, subir no
YouTube como não listado e abrir um PR que troca, no README, o texto do vídeo da Sprint 2 pelo link
e marca o último item da checklist.
