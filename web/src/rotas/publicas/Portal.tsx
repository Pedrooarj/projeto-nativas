import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  buscarMetricas,
  ErroDaApi,
  listarEspeciesPublicas,
  type EspecieDoAcervo,
  type Metricas,
} from "../../lib/api";
import { CabecalhoPublico } from "../../componentes/publico/CabecalhoPublico";
import { LinkExterno, linkCeres, linkUfrn, RodapePortal } from "../../componentes/publico/RodapePublico";
import { IconeFoto, IconeGlobo, IconeInstagram } from "../../componentes/publico/Icones";
import { NumeroAnimado } from "../../componentes/publico/NumeroAnimado";
import { MapaPublico } from "./MapaPublico";

export function Portal() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-areia">
      <CabecalhoPublico />
      <main>
        <Inicio />
        <Sobre />
        <Acoes />
        <Contadores />
        <AcervoEmDestaque />
        <MapaPublico />
        <Parceiros />
      </main>
      <RodapePortal />
    </div>
  );
}

/** O sol da marca (el-05) em areia, para usar sobre o verde escuro. */
const SOL_CLARO = "brightness-0 invert";

function Inicio() {
  return (
    <section id="inicio" className="relative overflow-hidden bg-verdeTinta">
      {/* Fundo: carrossel com o mosaico de fotos das ações do projeto (Instagram
          @nativasceres) sob uma camada verde, para o título continuar legível. A faixa
          tem quatro cópias e anda metade da largura por volta, então o fim de uma volta
          é idêntico ao começo e a tela larga nunca vê a borda. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 grayscale-[30%]">
        <div
          data-carrossel
          className="flex h-full w-max motion-safe:animate-carrossel"
        >
          {[0, 1, 2, 3].map((copia) => (
            <img
              key={copia}
              src="/fotos/acoes-mosaico.jpg"
              alt=""
              className="h-full w-auto max-w-none shrink-0 object-cover"
            />
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-verdeTinta via-verdeEscuro/90 to-verdeEscuro/60"
      />
      {/* Sol grande em marca d'água à direita, como no protótipo. */}
      <img
        src="/marca/el-05.svg"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none absolute -right-24 top-1/2 w-[340px] -translate-y-1/2 opacity-[0.14] sistema:right-[4%] sistema:w-[560px] ${SOL_CLARO}`}
      />

      <div className="relative mx-auto flex max-w-conteudo flex-col justify-end px-5 pb-16 pt-16 sistema:min-h-[640px] sistema:pb-20 sistema:pt-20">
        <p className="rotulo-portal flex items-center gap-2 text-verdeClaro">
          <img src="/marca/el-05.svg" alt="" aria-hidden="true" className={`h-4 w-4 opacity-80 ${SOL_CLARO}`} />
          Projeto Nativas · CERES/UFRN · Caicó, RN
        </p>

        {/* O slogan é o vetor oficial da marca, não texto: com a fonte de fallback
            (Unbounded) o desenho das letras, o E em especial, fugia da marca. */}
        <h1 className="mt-6">
          <img
            src="/marca/slogan-branco.svg"
            alt="Natureza viva e forte"
            className="block h-auto w-[clamp(240px,40vw,520px)]"
          />
        </h1>

        <p className="mt-8 max-w-[32ch] text-18 text-verdePalido sistema:text-[22px]">
          Agir agroecológico para a sustentabilidade na Caatinga.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/acervo"
            className="inline-flex min-h-toque items-center rounded-botao bg-verde px-5 text-17 text-verdeTinta hover:bg-verdeHover"
          >
            Conheça o acervo
          </Link>
          <a
            href="#mapa"
            className="inline-flex min-h-toque items-center rounded-botao border border-areia/70 px-5 text-17 text-areia hover:bg-areia/10"
          >
            Veja o mapa
          </a>
        </div>
      </div>
    </section>
  );
}

function Sobre() {
  const etiquetas = ["UFRN", "CERES · Caicó", "EMCM", "Voluntários"];

  return (
    <section id="sobre" className="mx-auto max-w-conteudo px-5 py-20 sistema:py-24">
      <div className="grid gap-8 sistema:grid-cols-2 sistema:gap-16">
        <div>
          <p className="rotulo-portal text-madeira">Sobre o projeto</p>
          <h2 className="mt-4 text-titulo leading-[1.08]">
            Da semente ao <span className="destaque">plantio</span> definitivo, com quem vive o sertão.
          </h2>
        </div>

        <div className="space-y-4 text-17 text-tintaCard sistema:pt-10">
          <p>
            O Nativas é um projeto de extensão universitária do Centro de Ensino Superior do Seridó (
            <LinkExterno href={linkCeres}>CERES</LinkExterno>/<LinkExterno href={linkUfrn}>UFRN</LinkExterno>
            ), em Caicó. Coletamos sementes de árvores matrizes espalhadas pelo Seridó, produzimos mudas
            de espécies nativas da Caatinga no viveiro do campus e as levamos a plantios definitivos,
            acompanhando cada lote por etiqueta.
          </p>
          <p>
            O trabalho é feito por estudantes, docentes e técnicos da{" "}
            <LinkExterno href={linkUfrn}>UFRN</LinkExterno>, com apoio da EMCM e de voluntários da
            comunidade. Cada coleta, semeadura e plantio é registrado, e é desse registro que saem os
            números e o mapa deste portal.
          </p>
          <ul className="flex flex-wrap gap-2 pt-2">
            {etiquetas.map((etiqueta) => (
              <li
                key={etiqueta}
                className="rounded-campo border border-bordaForte bg-white px-3 py-1 font-mono text-12 uppercase tracking-rotulo text-madeira"
              >
                {etiqueta}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Acoes() {
  const acoes = [
    {
      titulo: "Coleta de sementes",
      descricao: "Reunimos sementes de espécies nativas em áreas de Caatinga, com registro do local e da data.",
    },
    {
      titulo: "Produção de mudas",
      descricao: "As sementes viram mudas no viveiro, acompanhadas até ficarem prontas para o plantio.",
    },
    {
      titulo: "Manejo",
      descricao: "Cuidamos das mudas e das áreas plantadas com rega, limpeza e acompanhamento do crescimento.",
    },
    {
      titulo: "Compostagem",
      descricao: "Transformamos resíduos orgânicos em adubo para nutrir as mudas e o solo.",
    },
    {
      titulo: "Mutirões",
      descricao: "Encontros abertos em que voluntários se juntam para trabalhar no viveiro e no campo.",
    },
    {
      titulo: "Plantios",
      descricao: "Levamos as mudas para o local definitivo e registramos cada plantio realizado.",
    },
    {
      titulo: "Visitas",
      descricao: "Recebemos escolas e grupos para conhecer o viveiro e as espécies da região.",
    },
  ];

  return (
    <section id="acoes" className="border-t border-borda">
      <div className="mx-auto max-w-conteudo px-5 py-20 sistema:py-24">
        <p className="rotulo-portal text-madeira">Nossas ações</p>
        <div className="mt-4 flex flex-col gap-4 sistema:flex-row sistema:items-end sistema:justify-between">
          <h2 className="text-titulo leading-[1.08]">
            Sete frentes, um <span className="destaque">ciclo</span>
          </h2>
          <p className="max-w-[44ch] text-16 text-tintaCard">
            Cada etapa alimenta a seguinte: o que é coletado vira muda, o que é plantado vira matriz.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 sistema:grid-cols-4">
          {acoes.map((acao, indice) => (
            <li key={acao.titulo} className="rounded-cartao border border-borda bg-areiaColuna p-5">
              <p className="font-mono text-12 text-cinzaMeta">{String(indice + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-18 text-verdeEscuro">{acao.titulo}</h3>
              <p className="mt-2 text-14 text-tintaCard">{acao.descricao}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * Os quatro contadores do portal (RN-07).
 *
 * Esta é a seção que prova que o portal e o sistema são o mesmo dado: os
 * números vêm de GET /publico/metricas, calculados dos registros reais do
 * viveiro. Ninguém edita número aqui.
 */
function Contadores() {
  const [metricas, setMetricas] = useState<Metricas | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    buscarMetricas()
      .then(setMetricas)
      .catch((problema: ErroDaApi) => setErro(problema.message));
  }, []);

  const itens = [
    { rotulo: "Sementes coletadas", valor: metricas?.sementesColetadas },
    { rotulo: "Mudas no viveiro", valor: metricas?.mudasNoViveiro },
    { rotulo: "Plantios definitivos", valor: metricas?.plantiosDefinitivos },
    { rotulo: "Visitas recebidas", valor: metricas?.visitasRecebidas },
  ];

  return (
    <section id="contadores" className="relative overflow-hidden bg-verdeEscuro">
      <img
        src="/marca/el-05.svg"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none absolute -left-24 top-[-60px] w-[360px] opacity-[0.12] ${SOL_CLARO}`}
      />

      <div className="relative mx-auto max-w-conteudo px-5 py-20">
        <p className="rotulo-portal text-verdeClaro">Números do projeto</p>
        <h2 className="sr-only">Números do projeto</h2>

        {erro ? (
          <p className="mt-8 rounded-cartao bg-madeiraTint px-4 py-3 text-15 text-madeira">
            Os números não carregaram agora. Tente de novo em alguns minutos.
          </p>
        ) : null}

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sistema:grid-cols-4">
          {itens.map((item) => (
            <div key={item.rotulo} className="flex flex-col border-t border-verdeClaro/40 pt-5">
              <dd className="order-1 font-display text-[40px] font-extrabold leading-none tracking-tituloForte text-verdeClaro sistema:text-[64px]">
                {item.valor === undefined ? "..." : <NumeroAnimado valor={item.valor} />}
              </dd>
              <dt className="order-2 mt-3 text-15 text-areia">{item.rotulo}</dt>
            </div>
          ))}
        </dl>

        <p className="mt-10 flex items-center gap-2 font-mono text-12 text-verdePalido">
          <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-verdeClaro" />
          atualizado automaticamente a partir dos registros do viveiro
        </p>
      </div>
    </section>
  );
}

function AcervoEmDestaque() {
  const [especies, setEspecies] = useState<EspecieDoAcervo[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    listarEspeciesPublicas()
      .then(setEspecies)
      .catch((problema: ErroDaApi) => setErro(problema.message));
  }, []);

  return (
    <section id="acervo" className="mx-auto max-w-conteudo px-5 py-20 sistema:py-24">
      <p className="rotulo-portal text-madeira">Acervo em destaque</p>
      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-titulo leading-[1.08]">
          As <span className="destaque">espécies</span> que cultivamos
        </h2>
        <Link
          to="/acervo"
          className="inline-flex min-h-toque shrink-0 items-center self-start rounded-botao bg-verde px-5 text-16 text-verdeTinta hover:bg-verdeHover sm:self-auto"
        >
          Ver todas as espécies
        </Link>
      </div>

      {erro ? (
        <p className="mt-8 rounded-cartao bg-madeiraTint px-4 py-3 text-15 text-madeira">
          As espécies não carregaram agora: {erro}
        </p>
      ) : null}

      {especies === null && !erro ? <p className="mt-8 text-15 text-cinza">Carregando espécies...</p> : null}

      {especies !== null && especies.length === 0 ? (
        <p className="mt-8 text-15 text-cinza">Ainda não há espécie cadastrada no acervo.</p>
      ) : null}

      {especies && especies.length > 0 ? (
        <ul className="mt-10 grid grid-cols-2 gap-4 sistema:grid-cols-4">
          {especies.slice(0, 8).map((especie) => (
            <li key={especie.id}>
              <Link
                to={`/acervo/${especie.id}`}
                className="group block h-full overflow-hidden rounded-cartao border border-borda bg-white transition-colors hover:border-verde"
              >
                <div className="flex aspect-[4/3] items-center justify-center bg-areiaEscura text-placeholder">
                  {especie.fotoPrincipalUrl ? (
                    <img
                      src={especie.fotoPrincipalUrl}
                      alt={especie.nomeComum}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <IconeFoto />
                  )}
                </div>
                <div className="p-4">
                  <p className="font-display text-16 tracking-titulo text-verdeEscuro group-hover:underline sistema:text-18">
                    {especie.nomeComum}
                  </p>
                  <p className="mt-1 text-14 italic text-cinza">{especie.nomeCientifico}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

type LinkDeParceiro = { tipo: "site" | "instagram"; url: string };
type Parceiro = {
  nome: string;
  descricao?: string;
  logo?: string;
  /** Foto de perfil redonda (Instagram): ganha contorno para o círculo aparecer no cartão branco. */
  logoRedondo?: boolean;
  links: LinkDeParceiro[];
};

// A ordem desta lista é a ordem pedida pela coordenação (2026-12-01).
// Sem logo oficial em mãos (EMCM e DGC/CERES), o cartão mostra o nome em texto.
const parceiros: Parceiro[] = [
  {
    nome: "UFRN",
    descricao: "Universidade Federal do Rio Grande do Norte",
    logo: "/parceiros/ufrn-logo.png",
    links: [{ tipo: "site", url: "https://ufrn.br/" }],
  },
  {
    nome: "PROEX",
    descricao: "Pró-Reitoria de Extensão da UFRN",
    logo: "/parceiros/proex.png",
    logoRedondo: true,
    links: [{ tipo: "instagram", url: "https://www.instagram.com/proexufrn/" }],
  },
  {
    nome: "CERES",
    descricao: "Centro de Ensino Superior do Seridó",
    logo: "/parceiros/ufrn-ceres.webp",
    links: [{ tipo: "site", url: "https://www.ceres.ufrn.br/" }],
  },
  {
    nome: "EMCM",
    descricao: "Escola Multicampi de Ciências Médicas",
    links: [{ tipo: "site", url: "https://emcm.ufrn.br/" }],
  },
  {
    nome: "DMA Infra",
    descricao: "Diretoria de Meio Ambiente da UFRN",
    logo: "/parceiros/dma.png",
    links: [{ tipo: "site", url: "https://meioambiente.ufrn.br/infra.html" }],
  },
  {
    nome: "DGC/CERES",
    descricao: "Departamento de Geografia do CERES",
    links: [{ tipo: "site", url: "https://sigaa.ufrn.br/sigaa/public/departamento/portal.jsf?id=234" }],
  },
  {
    nome: "LEG",
    descricao: "Laboratório de Ensino de Geografia do CERES",
    logo: "/parceiros/leg-ceres.webp",
    links: [],
  },
  {
    nome: "Arboriza Caicó",
    logo: "/parceiros/arboriza-caico.png",
    logoRedondo: true,
    links: [{ tipo: "instagram", url: "https://www.instagram.com/arborizacaico/" }],
  },
  {
    nome: "Café nos Matos",
    logo: "/parceiros/cafe-nos-matos.png",
    logoRedondo: true,
    links: [{ tipo: "instagram", url: "https://www.instagram.com/p/ChKQ95_ORFV/" }],
  },
  {
    nome: "Sabugi Ambiental",
    logo: "/parceiros/sabugi.png",
    links: [{ tipo: "site", url: "https://www.sabugiambiental.com.br/" }],
  },
];

function IconeDoLink({ tipo }: { tipo: LinkDeParceiro["tipo"] }) {
  return tipo === "instagram" ? <IconeInstagram /> : <IconeGlobo />;
}

function rotuloDoLink(parceiro: Parceiro, link: LinkDeParceiro) {
  return `${link.tipo === "instagram" ? "Instagram" : "Site"} de ${parceiro.nome} (abre em nova aba)`;
}

function Parceiros() {
  return (
    <section id="parceiros" className="border-t border-borda">
      <div className="mx-auto max-w-conteudo px-5 py-20">
        <p className="rotulo-portal text-madeira">Parceiros e apoio</p>
        <h2 className="sr-only">Parceiros e apoio</h2>

        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sistema:grid-cols-4">
          {parceiros.map((parceiro) => (
            <li
              key={parceiro.nome}
              data-parceiro={parceiro.nome}
              className={`relative flex h-full min-h-[160px] flex-col items-center justify-center gap-3 rounded-cartao border border-borda bg-white px-4 py-6 text-center transition-colors ${
                parceiro.links.length > 0 ? "hover:border-verde" : ""
              }`}
            >
              {/* O cartão inteiro leva ao primeiro link; os ícones no canto levam a cada um. */}
              {parceiro.links.length > 0 ? (
                <a
                  href={parceiro.links[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={rotuloDoLink(parceiro, parceiro.links[0])}
                  className="absolute inset-0 rounded-cartao"
                />
              ) : null}
              <div className="flex h-16 w-full items-center justify-center">
                {parceiro.logo ? (
                  <img
                    src={parceiro.logo}
                    alt=""
                    aria-hidden="true"
                    className={
                      parceiro.logoRedondo
                        ? "h-16 w-16 rounded-full object-cover ring-1 ring-bordaForte"
                        : "max-h-16 max-w-[136px] object-contain"
                    }
                  />
                ) : (
                  <span className="max-w-[24ch] text-14 leading-snug text-verdeEscuro">{parceiro.descricao}</span>
                )}
              </div>
              <span className="font-display text-16 tracking-titulo text-madeira">{parceiro.nome}</span>
              <div className="absolute right-3 top-3 z-10 flex gap-1">
                {parceiro.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={rotuloDoLink(parceiro, link)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-verdeEscuro hover:bg-broto"
                  >
                    <IconeDoLink tipo={link.tipo} />
                  </a>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
