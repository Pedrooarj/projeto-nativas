# Uso de ferramentas de IA

Registro exigido pela [Sistemática de Avaliação, §9](https://github.com/fmarquesfilho/processos-2026-2/blob/main/docs/AVALIACAO.md#9-uso-de-ferramentas-de-ia)
da disciplina. Regra do time, alinhada à da disciplina: **toda contribuição
submetida precisa ser compreendida por quem a submeteu** — qualquer integrante pode
ser questionado sobre qualquer trecho nas apresentações.

## Regras internas

1. IA é usada para **entender e acelerar**, nunca para submeter o que não se sabe
   explicar. O teste antes de todo PR: consigo explicar cada linha?
2. Para quem está aprendendo (trilha do portal): IA serve para **explicar erros e
   conceitos**, não para gerar componentes prontos. A regra completa está em
   [`aprendendo-react.md`](aprendendo-react.md), seção 6.
3. Todo uso relevante entra na tabela abaixo, na sprint em que aconteceu.

## Registro

| Sprint | Ferramenta | Tarefa em que foi aplicada | Quem |
|---|---|---|---|
| 0 | Claude Code (Opus) | Geração do esqueleto do repositório a partir da documentação de concepção escrita pela equipe (`referencia/`): estrutura `api/` + `web/`, schema Prisma, seed, endpoints de auth/espécies/métricas, componentes de UI, design system, testes de etiqueta e contadores, e primeira versão dos docs. Todo o material foi revisado pelo PO; as regras de negócio e decisões técnicas são anteriores à geração e estão em `referencia/` | Pedro |
| 0 | Claude Code (Opus) | Organização dos artefatos da Sprint 0 (proposta, backlog, acordo de processo, roteiro do vídeo) a partir do guia da disciplina | Pedro |
| 1 | Claude Code (Fable 5.1) | Leitura da rubrica da Sprint 1 contra o estado do repositório (PRs sem aprovação formal, commits direto na `main`), criação das tarefas de processo S1-T1 a S1-T5 e da proteção da `main`. Na API, `GET /substratos` (#26), `POST /lotes` (#27) e `GET`/`POST /coletas` (#36), com os testes escritos e commitados antes da implementação. Em 25/09, leitura do guia da Sprint 1 do professor contra o repositório e reorganização do quadro (políticas de coluna, campos de prioridade, sprint, estimativa e datas). As decisões de contrato — o lote herda a espécie da coleta e a coleta fica travada na transação para o saldo valer sob concorrência — foram propostas pela ferramenta e aceitas pelo PO, que responde por elas | Pedro |
| 1 | Claude Code (Sonnet 5.5) | Usado para auxiliar na criação dos textos dos parágrafos (Tarefa 2 — A seção Sobre) e descrições dos componentes (Tarefa 4 — As sete ações) | Chistian |
| 2 | Claude Code (Fable 5.2) | Na API, `GET /publico/especies`, `GET /publico/especies/:id` (números da RN-08) e `GET /publico/mapa` (RN-04), com os testes commitados antes da implementação. No portal, os pinos do mapa (história #9), que é da trilha do PO. As telas do acervo e da página da espécie continuam com a equipe (#43 e #8) | Pedro |
| 2 | Claude Code (Opus 5.5) | Em 23/11, etapa de lint no CI (ESLint em `lint/`, sem alterar código da equipe) e rascunhos em `docs/rascunhos/`: script de métricas com dados do git e da API do GitHub, métricas DORA, fluxo de valor, opções de licença e esqueleto da retrospectiva 02. Os campos de opinião, causas e ações da retrospectiva ficaram em branco para o time, e a licença não foi escolhida pela ferramenta | Pedro |
| 2 | Claude Code (Sonnet 5.5) | Usado em 27/11 para fazer a revisão do código antes de subir o PR | Chistian |
| 2 | Claude Code (Opus 5.5) | Em 30/11: revisão comentada dos PRs #58 e #59 (conflito entre os dois e estado duplicado do quadro), resolução do conflito no ramo do #58 com build testado, PR de prova #60, e a versão final de `metricas-02.md`, `fluxo-de-valor.md` e `retrospectiva-02.md` a partir dos rascunhos de 23/11 e do script de métricas. As telas de #5, #6, #8 e #10 são da equipe | Pedro |

> Os fluxos centrais do produto — coletas, lotes, quadro, transições, destino final,
> acervo público e mapa — estão **reservados à equipe** e serão implementados pelos
> integrantes nas Sprints 1 e 2 (ver [`escopo.md`](escopo.md)). O esqueleto existe para
> padronizar a base; o trabalho avaliado das sprints é da equipe. Na Sprint 1 a API de
> substratos, coletas e lotes foi feita pelo PO com a ferramenta (linha acima), porque
> as telas dependiam dela e a trilha da API é dele (CODEOWNERS); as telas continuam
> com a equipe.
