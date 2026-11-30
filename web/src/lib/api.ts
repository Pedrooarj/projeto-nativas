import type {
  Estagio,
  MetodoQuebra,
  Papel,
  SetorViveiro,
  TipoDestino,
  TipoRecipiente,
} from "./dominio";

/**
 * Único lugar do front que fala com a API.
 *
 * Toda função aqui é tipada: quem chama sabe o que volta sem abrir o navegador.
 * Se você precisa de um endpoint novo, adicione uma função no fim do arquivo em
 * vez de chamar fetch solto na tela.
 */

const URL_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3333/api/v1";

const CHAVE_DO_TOKEN = "nativas.token";

export function lerToken(): string | null {
  return localStorage.getItem(CHAVE_DO_TOKEN);
}

export function guardarToken(token: string) {
  localStorage.setItem(CHAVE_DO_TOKEN, token);
}

export function apagarToken() {
  localStorage.removeItem(CHAVE_DO_TOKEN);
}

export type DetalheDeErro = { campo: string; mensagem: string };

/** Todo erro vindo da API chega na tela como um ErroDaApi. */
export class ErroDaApi extends Error {
  status: number;
  erro: string;
  detalhes?: DetalheDeErro[];

  constructor(status: number, erro: string, mensagem: string, detalhes?: DetalheDeErro[]) {
    super(mensagem);
    this.name = "ErroDaApi";
    this.status = status;
    this.erro = erro;
    this.detalhes = detalhes;
  }
}

type Opcoes = {
  metodo?: "GET" | "POST" | "PATCH" | "DELETE";
  corpo?: unknown;
};

async function requisitar<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const token = lerToken();

  const resposta = await fetch(URL_BASE + caminho, {
    method: opcoes.metodo ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo),
  }).catch(() => {
    throw new ErroDaApi(0, "sem_conexao", "Não consegui falar com a API. Ela está rodando?");
  });

  if (resposta.status === 204) return undefined as T;

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    throw new ErroDaApi(
      resposta.status,
      dados?.erro ?? "erro_interno",
      dados?.mensagem ?? "Algo deu errado.",
      dados?.detalhes,
    );
  }

  return dados as T;
}

export type Usuario = {
  id: string;
  email: string;
  papel: Papel;
};

export type Metricas = {
  sementesColetadas: number;
  mudasNoViveiro: number;
  plantiosDefinitivos: number;
  visitasRecebidas: number;
  atualizadoEm: string;
};

export type Colaborador = {
  id: string;
  nome: string;
};

export type Substrato = {
  id: string;
  nome: string;
};

/** Uma coleta do banco de sementes. `saldo` é o que ainda pode virar lote (RN-05). */
export type Coleta = {
  id: string;
  especieId: string;
  matrizLat: number;
  matrizLng: number;
  qtdSementes: number;
  dataColeta: string;
  localDescricao: string | null;
  fotoUrl: string | null;
  colaboradorId: string;
  criadoEm: string;
  especie: { nomeComum: string; nomeCientifico: string };
  colaborador: { nome: string };
  sementesUsadas: number;
  saldo: number;
};

export type DadosDeColeta = {
  especieId: string;
  qtdSementes: number;
  dataColeta?: string;
  matrizLat: number;
  matrizLng: number;
  localDescricao?: string;
  colaboradorId: string;
};

export type Especie = {
  id: string;
  nomeComum: string;
  nomeCientifico: string;
  familia: string;
  descricao: string | null;
  porte: string | null;
  epocaFloracao: string | null;
  epocaFrutificacao: string | null;
  usos: string[];
  fotoPrincipalUrl: string | null;
  galeria: string[];
  criadoEm: string;
};

export type DadosDeEspecie = {
  nomeComum: string;
  nomeCientifico: string;
  familia: string;
  descricao?: string;
  porte?: string;
  epocaFloracao?: string;
  epocaFrutificacao?: string;
  usos?: string[];
};

/** Destino final do lote (RN-04). As coordenadas saem do Postgres como texto. */
export type Destino = {
  id: string;
  loteId: string;
  tipo: TipoDestino;
  data: string;
  quantidade: number;
  destinoLat: string | null;
  destinoLng: string | null;
  localDescricao: string | null;
  destinatario: string | null;
  causa: string | null;
  colaboradorId: string;
  colaborador: { nome: string };
};

export type Lote = {
  id: string;
  tagUnica: string;
  especieId: string;
  coletaId: string;
  dataPlantio: string;
  qtdSementes: number;
  qtdMudasVivas: number | null;
  tipoRecipiente: TipoRecipiente;
  tratamentoSemente: MetodoQuebra;
  substratoId: string;
  setor: SetorViveiro;
  identificacaoFina: string | null;
  fotoUrl: string | null;
  estagioAtual: Estagio;
  colaboradorId: string;
  criadoEm: string;
  especie: { nomeComum: string; nomeCientifico: string };
  colaborador: { nome: string };
  substrato: { nome: string };
  destino?: Destino | null;
};

/** Cartão do quadro de lotes (GET /lotes/quadro). */
export type LoteDoQuadro = {
  id: string;
  tagUnica: string;
  estagioAtual: Estagio;
  dataPlantio: string;
  qtdSementes: number;
  qtdMudasVivas: number | null;
  tipoRecipiente: TipoRecipiente;
  setor: SetorViveiro;
  identificacaoFina: string | null;
  especie: { nomeComum: string; nomeCientifico: string };
  destino: { tipo: TipoDestino; data: string; quantidade: number } | null;
};

export type QuadroDeLotes = {
  etapa1: LoteDoQuadro[];
  etapa2: LoteDoQuadro[];
  destinoFinal: LoteDoQuadro[];
};

/** Corpo de POST /lotes/:id/destino. A API exige os campos de cada tipo (RN-04). */
export type DadosDeDestino = {
  tipo: TipoDestino;
  data: string;
  quantidade: number;
  latitude?: number;
  longitude?: number;
  localDescricao?: string;
  destinatario?: string;
  causa?: string;
  colaboradorId: string;
};

/** Corpo de POST /lotes. A espécie não vai: a API copia da coleta (RN-05). */
export type DadosDeLote = {
  coletaId: string;
  qtdSementes: number;
  dataPlantio?: string;
  tipoRecipiente: "TUBETE" | "SEMENTEIRA";
  tratamentoSemente: MetodoQuebra;
  substratoId: string;
  setor: SetorViveiro;
  identificacaoFina?: string;
  qtdMudasVivas?: number;
  colaboradorId: string;
};

/** Corpo de POST /lotes/:id/transicao (RN-03). O lote só avança para a etapa 2. */
export type DadosDeTransicao = {
  estagioNovo: "ESTAGIO_2";
  tipoRecipiente: "SACO" | "CANO";
  setor: SetorViveiro;
  identificacaoFina?: string;
  qtdMudasVivas?: number;
  data?: string;
  observacao?: string;
  colaboradorId: string;
};

export function entrar(email: string, senha: string) {
  return requisitar<{ token: string; usuario: Usuario }>("/auth/login", {
    metodo: "POST",
    corpo: { email, senha },
  });
}

export function buscarUsuarioLogado() {
  return requisitar<Usuario>("/auth/eu");
}

export function buscarMetricas() {
  return requisitar<Metricas>("/publico/metricas");
}

export function listarColaboradores() {
  return requisitar<Colaborador[]>("/colaboradores");
}

export function listarSubstratos() {
  return requisitar<Substrato[]>("/substratos");
}

/** Sem filtro lista o banco de sementes inteiro; com `especieId`, só as coletas daquela espécie. */
export function listarColetas(especieId?: string) {
  const consulta = especieId ? `?especieId=${encodeURIComponent(especieId)}` : "";
  return requisitar<Coleta[]>(`/coletas${consulta}`);
}

export function criarColeta(dados: DadosDeColeta) {
  return requisitar<Coleta>("/coletas", { metodo: "POST", corpo: dados });
}

export function listarEspecies(busca?: string) {
  const consulta = busca ? `?busca=${encodeURIComponent(busca)}` : "";
  return requisitar<Especie[]>(`/especies${consulta}`);
}

export function buscarEspecie(id: string) {
  return requisitar<Especie>(`/especies/${id}`);
}

export function criarEspecie(dados: DadosDeEspecie) {
  return requisitar<Especie>("/especies", { metodo: "POST", corpo: dados });
}

export function atualizarEspecie(id: string, dados: Partial<DadosDeEspecie>) {
  return requisitar<Especie>(`/especies/${id}`, { metodo: "PATCH", corpo: dados });
}

/**
 * Erro 409 vem com o saldo da coleta em `detalhes` (RN-05); 422 vem com a lista
 * campo a campo, no mesmo formato da tela de espécies.
 */
export function criarLote(dados: DadosDeLote) {
  return requisitar<Lote>("/lotes", { metodo: "POST", corpo: dados });
}

export function buscarQuadro() {
  return requisitar<QuadroDeLotes>("/lotes/quadro");
}

export function registrarTransicao(loteId: string, dados: DadosDeTransicao) {
  return requisitar<Lote>(`/lotes/${loteId}/transicao`, { metodo: "POST", corpo: dados });
}

export function registrarDestino(loteId: string, dados: DadosDeDestino) {
  return requisitar<Lote>(`/lotes/${loteId}/destino`, { metodo: "POST", corpo: dados });
}

type EspecieDoPonto = { id: string; nomeComum: string; nomeCientifico: string };

/** Árvore matriz no mapa público: a coordenada registrada na coleta. `data` vem como AAAA-MM-DD. */
export type PontoMatriz = {
  id: string;
  lat: number;
  lng: number;
  data: string;
  localDescricao: string | null;
  fotoUrl: string | null;
  especie: EspecieDoPonto;
};

/** Plantio definitivo no mapa público. Doação e perda não aparecem (RN-04). */
export type PontoPlantio = {
  id: string;
  lat: number;
  lng: number;
  data: string;
  localDescricao: string | null;
  etiqueta: string;
  quantidade: number;
  fotoUrl: string | null;
  especie: EspecieDoPonto;
};

export type MapaPublico = {
  matrizes: PontoMatriz[];
  plantios: PontoPlantio[];
};

export function buscarMapaPublico() {
  return requisitar<MapaPublico>("/publico/mapa");
}

/** Números do que o projeto já fez com a espécie (RN-08). Calculados pela API. */
export type NumerosDaEspecie = {
  coletas: number;
  sementesColetadas: number;
  mudasProduzidas: number;
  plantiosDefinitivos: number;
  germinacao: { taxa: number | null; lotesConsiderados: number };
  tratamentos: { tratamento: string; lotes: number }[];
};

/** Resposta de GET /publico/especies/:id. */
export type EspeciePublicaDados = Omit<Especie, "criadoEm"> & {
  numeros: NumerosDaEspecie;
};

export function buscarEspeciePublica(id: string) {
  return requisitar<EspeciePublicaDados>(`/publico/especies/${encodeURIComponent(id)}`);
}

/** Item da lista pública do acervo: só o que o cartão precisa. */
export type EspecieDoAcervo = Pick<
  Especie,
  "id" | "nomeComum" | "nomeCientifico" | "familia" | "fotoPrincipalUrl"
>;

/** Lista pública do acervo, sem login. O filtro é feito na tela. */
export function listarEspeciesPublicas() {
  return requisitar<EspecieDoAcervo[]>("/publico/especies");
}

export type Visita = {
  id: string;
  data: string;
  instituicao: string;
  numeroPessoas: number;
  observacao: string | null;
  colaborador: { nome: string };
};

export type DadosDeVisita = {
  data?: string;
  instituicao: string;
  numeroPessoas: number;
  observacao?: string;
  colaboradorId: string;
};

export function listarVisitas() {
  return requisitar<Visita[]>("/visitas");
}

export function criarVisita(dados: DadosDeVisita) {
  return requisitar<Visita>("/visitas", { metodo: "POST", corpo: dados });
}