# Projeto Nativas — Natureza viva e forte

> **DIM0510 Processos de Software · UFRN/DIMAp · 2026.2 — Equipe Nativas**
>
> | Integrante | Matrícula | GitHub | Papel |
> |---|---|---|---|
> | Pedro Otávio Medeiros de Araújo | 20230089892 | [@Pedrooarj](https://github.com/Pedrooarj) | Product Owner e Scrum Master · API, banco e mapa público |
> | Levy Fernandes Pereira | 20230052613 | [@levyingx](https://github.com/levyingx) | Desenvolvedor · sistema do viveiro |
> | Chistian Daniel Pereira da Silva | 20230053030 | [@ChisSilva](https://github.com/ChisSilva) | Desenvolvedor · portal e acervo |
>
> **Coorte de apresentação:** B (online) · **Sem integração** com outra disciplina.
> **Proposta:** [docs/proposta.md](docs/proposta.md) · **Quadro:** [GitHub Projects](https://github.com/users/Pedrooarj/projects/1/views/1) · **Vídeo da Sprint 0:** *([link](https://youtu.be/6P3KEEPGU-g))* · **Vídeo da Sprint 1:** <https://youtu.be/e5Mjlejcowc>
> **Vídeo da Sprint 2 (final):** <https://youtu.be/hMLHAlBtx7A> · **Licença:** [MIT](LICENSE)
> **Protótipo (fonte da verdade visual):** [Claude Design](https://claude.ai/code/artifact/cb3adc0e-a497-46ff-adb0-380014f34c28) · **Uso de IA:** [docs/uso-de-ia.md](docs/uso-de-ia.md)

Plataforma web do Projeto Nativas, projeto de extensão do CERES/UFRN em Caicó-RN
que coleta sementes de espécies nativas da Caatinga, produz mudas em viveiro e
replanta na região do Seridó. Hoje esse controle vive em caderno e planilha, o
que quebra a rastreabilidade da muda até a matriz de onde ela veio e deixa o
projeto sem número agregado para mostrar à universidade e aos parceiros.

São duas frentes sobre o mesmo banco de dados. O **portal público** apresenta o
projeto, o acervo de espécies e quatro contadores; o **sistema do viveiro**, com
login, registra coletas, lotes de mudas, o acompanhamento do crescimento e o
destino final de cada lote. O que a equipe registra no viveiro é o que aparece no
portal, sem planilha intermediária e sem ninguém atualizando o site à mão.

> **Estado em 30/11/2026 (entrega final da disciplina):** o MVP funciona de ponta a
> ponta. No portal: página inicial com os contadores, acervo com busca e filtro,
> página de cada espécie com os números do projeto e mapa dos plantios. No sistema
> do viveiro: coletas com saldo de sementes, lotes com etiqueta única, quadro de
> lotes por etapa com transição (recipiente e setor), destino final (plantio,
> doação ou perda) e registro de visitas. O que ficou fora do MVP está em
> [docs/escopo.md](docs/escopo.md).

## Pré-requisitos

| Ferramenta | Versão | Finalidade |
|---|---|---|
| Node.js | 20 ou mais novo | rodar a API e o front |
| Docker Desktop | qualquer versão atual | subir o Postgres e o Adminer |
| Git | qualquer versão atual | clonar o repositório |

## Subindo o projeto só com Docker

Para ver o projeto rodando numa máquina que só tem Docker (sem Node):

```bash
git clone <url-do-repositorio> nativas
cd nativas
docker compose up
```

Sobem quatro contêineres, nesta ordem, cada um esperando o anterior ficar saudável:
o banco, a API (aplica as migrações e, com o banco vazio, cria os dados de
exemplo do seed), o portal em <http://localhost:4173> e o Adminer em
<http://localhost:8080>. A API responde em <http://localhost:3333/health>.

**O que esperar:** na primeira vez, o build leva cerca de 1 a 2 minutos (69 s numa
cópia limpa em 30/11). Depois, abra <http://localhost:4173> para o portal e
<http://localhost:4173/sistema/login> para o sistema do viveiro, com uma das contas
de exemplo da seção [Entrar no sistema](#4-entrar-no-sistema). Para parar:
`docker compose down` (os dados ficam no volume; `docker compose down -v` apaga).

## Subindo o projeto para desenvolver

Testado do zero nesta ordem. São quatro passos e leva menos de 10 minutos.

### 1. Clonar e subir o banco

```bash
git clone <url-do-repositorio> nativas
cd nativas
docker compose up -d banco adminer
```

Isso sobe só dois contêineres (a API e o portal você roda com `npm run dev`): o Postgres 16 em `localhost:5433` e o Adminer em
<http://localhost:8080> (sistema `PostgreSQL`, servidor `banco`, usuário
`nativas`, senha `nativas`, base `nativas`).

> A porta do banco no host é a **5433**, não a 5432, para não brigar com um
> Postgres já instalado na máquina.

### 2. API

```bash
cd api
npm install
cp .env.example .env
npx prisma migrate dev
npm run db:seed
npm run dev
```

A API sobe em <http://localhost:3333>. Confira com
<http://localhost:3333/health> e <http://localhost:3333/api/v1/publico/metricas>.

### 3. Front

Em **outro terminal**, a partir da raiz do repositório:

```bash
cd web
npm install
cp .env.example .env.local
npm run dev
```

O portal abre em <http://localhost:5173> com os contadores já preenchidos pela
API.

### 4. Entrar no sistema

Vá em <http://localhost:5173/sistema/login> e use uma das contas do seed.

| Conta | E-mail | Senha | Pode |
|---|---|---|---|
| Coordenação | `admin@nativas.ufrn.br` | `admin123` | tudo, inclusive cadastrar e editar espécies |
| Equipe do viveiro | `equipe@nativas.ufrn.br` | `equipe123` | registrar e consultar, sem editar espécies |

Estas senhas são de ambiente local e estão aqui de propósito. Em produção elas
não existem: o `.env` fica fora do Git e as contas são criadas à mão.

## Comandos

Rodados dentro de `api/`, exceto onde indicado.

| Comando | O que faz |
|---|---|
| `npm run dev` | sobe a API com recarga automática (em `web/`, sobe o front) |
| `npm run db:migrate` | cria e aplica uma migration a partir do `schema.prisma` |
| `npm run db:seed` | apaga tudo e recria os dados de exemplo |
| `npm run db:studio` | abre o Prisma Studio para olhar o banco |
| `npm test` | roda os testes (precisa do banco no ar) |
| `npm run build` | compila para produção |

## Estrutura de pastas

```
nativas/
├── docker-compose.yml       banco, API, portal e Adminer (`docker compose up` sobe tudo)
├── CLAUDE.md                instruções para sessões de Claude Code neste repositório
├── docs/                    a documentação do projeto (links no fim deste arquivo)
├── referencia/              documentos de concepção do projeto, fonte das decisões
├── api/
│   ├── prisma/
│   │   ├── schema.prisma    fonte da verdade do modelo de dados
│   │   ├── migrations/      histórico de migrations, versionado
│   │   └── seed.ts          dados de exemplo para desenvolvimento
│   └── src/
│       ├── modules/         um módulo por entidade: rotas, service e schema Zod
│       ├── shared/          Prisma, erros, autenticação e geração de etiqueta
│       ├── app.ts           montagem do Express: middlewares e rotas
│       └── server.ts        só sobe o servidor
└── web/
    ├── public/
    │   ├── fonts/           PP Rader e TT Travels (ver README de lá)
    │   └── marca/           logo, slogan e elemento radial (ver README de lá)
    ├── tailwind.config.ts   paleta, tipografia e escala do design system
    └── src/
        ├── rotas/publicas/  portal e acervo
        ├── rotas/sistema/   telas com login
        ├── componentes/ui/  os oito componentes básicos da interface
        └── lib/             cliente da API, contexto de auth e enums do domínio
```

## Documentação

- [docs/escopo.md](docs/escopo.md) — o que o sistema faz, o que já está pronto,
  o que falta e o que ficou de fora de propósito
- [docs/regras-de-negocio.md](docs/regras-de-negocio.md) — RN-01 a RN-07, com
  detalhe suficiente para implementar sem perguntar
- [docs/como-contribuir.md](docs/como-contribuir.md) — branch, commit, PR e a
  definição de pronto
- [docs/aprendendo-react.md](docs/aprendendo-react.md) — trilha prática de React
  usando os arquivos deste repositório
- [docs/metricas-02.md](docs/metricas-02.md), [docs/fluxo-de-valor.md](docs/fluxo-de-valor.md)
  e [docs/retrospectiva-02.md](docs/retrospectiva-02.md): entrega final da Sprint 2;
  números reproduzíveis com `node docs/metricas/metricas-entrega.mjs`

## Entregas por sprint

Checklist da disciplina ([RUBRICAS.md](https://github.com/fmarquesfilho/processos-2026-2/blob/main/docs/RUBRICAS.md)), marcado conforme entra na `main`.

### Sprint 0 (entregue em 16/09)

- [x] Proposta em `docs/proposta.md`, com visão, MVP, backlog e acordo de processo
- [x] Quadro no GitHub Projects com 13 histórias estimadas
- [x] CI no GitHub Actions e template de PR com a Definição de Pronto
- [x] Vídeo de 5 minutos: <https://youtu.be/6P3KEEPGU-g>

### Sprint 1 (entrega em 16/10)

- [x] Incremento funcional em `main`: `GET /substratos`, `GET`/`POST /coletas` com saldo de sementes e `POST /lotes` com etiqueta única (PRs #33, #37 e #34); página inicial do portal (#39) e acervo público com busca e filtro (#40); telas do sistema de registro de coleta com saldo (#42, histórias #1 e #11) e de cadastro de lote com etiqueta (#45, história #2)
- [x] Kanban com políticas de coluna e WIP (3 em progresso, 2 em revisão) descritos na `proposta.md` §5 e no quadro
- [x] Prática XP com evidência: TDD na API, commit `test(...)` antes de `feat(...)` nos PRs #33, #34 e #37; revisão de código com aprovação de outro integrante e `main` protegida (#31)
- [x] Métricas de fluxo em [docs/metricas-sprint-1.md](docs/metricas-sprint-1.md)
- [x] Retrospectiva em [docs/retrospectiva-sprint-1.md](docs/retrospectiva-sprint-1.md), com fatos, causas e ações com responsável e prazo (#28)
- [x] Vídeo de 5 minutos: <https://youtu.be/e5Mjlejcowc>, roteiro em [docs/roteiro-video-sprint-1.md](docs/roteiro-video-sprint-1.md) (#29)

### Sprint 2 (entrega final em 30/11)

- [x] CI verde com lint, testes e build em todo push e PR ([.github/workflows/ci.yml](.github/workflows/ci.yml)); `main` protegida com PR, 1 aprovação e os checks obrigatórios, valendo para administradores. Prova do bloqueio: PR [#60](https://github.com/Pedrooarj/projeto-nativas/pull/60), que quebra um teste de propósito e não pode ser mesclado
- [x] Dockerfile da API e do portal e [docker-compose.yml](docker-compose.yml) com health checks e `depends_on: service_healthy`: `docker compose up` sobe do zero
- [x] Métricas DORA em [docs/metricas-02.md](docs/metricas-02.md): definição de implantação, 4 métricas com os comandos, o período, a distribuição e a interpretação
- [x] Fluxo de valor em [docs/fluxo-de-valor.md](docs/fluxo-de-valor.md): diagrama, tempos por etapa de 4 itens com a fonte, eficiência de fluxo, 2 gargalos com número e a melhoria testada (0 de 3 → 10 de 10 PRs revisados em até 24 h)
- [x] MVP de ponta a ponta; este README roda o projeto em menos de 10 minutos; licença [MIT](LICENSE) ([escolha em docs/licenca.md](docs/licenca.md))
- [x] [docs/retrospectiva-02.md](docs/retrospectiva-02.md) com as ações da retrospectiva 01 conferidas, a evolução com dados e o uso de IA avaliado
- [x] Vídeo de 5 minutos: <https://youtu.be/hMLHAlBtx7A>, roteiro em [docs/roteiro-video-sprint-2.md](docs/roteiro-video-sprint-2.md)

## Se der errado

| Sintoma | Provável causa |
|---|---|
| `port is already allocated` no `docker compose up` | outro contêiner usa a 5433 ou a 8080; mude a porta do host no `docker-compose.yml` e no `DATABASE_URL` |
| `Can't reach database server` | o contêiner não subiu: rode `docker compose ps` |
| `Variáveis de ambiente inválidas ou ausentes` | faltou o `cp .env.example .env` dentro de `api/` |
| Contadores do portal em `—` | a API não está no ar, ou o `VITE_API_URL` do `web/.env.local` aponta para o lugar errado |
| `npm test` falhando na conexão | os testes usam o banco de verdade: suba o Docker e rode as migrations antes |

## Licença

O código está sob a licença [MIT](LICENSE). Ela cobre só o código: a marca, os logos,
as fontes, as fotos, os textos e os dados das espécies seguem com os seus titulares.
As dependências mantêm as próprias licenças; o portal usa o `react-leaflet`, sob a
Hippocratic 2.1. Detalhes em [docs/licenca.md](docs/licenca.md).
