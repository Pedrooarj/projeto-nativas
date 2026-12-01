import { useEffect, useState } from "react";
import { Botao } from "../../componentes/ui/Botao";
import { Campo } from "../../componentes/ui/Campo";
import { Modal } from "../../componentes/ui/Modal";
import { BotaoFiltros } from "../../componentes/ui/BotaoFiltros";
import { ContagemDeResultados, Paginacao, usePaginacao } from "../../componentes/ui/Paginacao";
import { normalizar } from "../../lib/texto";
import { Toast } from "../../componentes/ui/Toast";
import {
  criarColeta,
  ErroDaApi,
  listarColaboradores,
  listarColetas,
  listarEspecies,
  type Coleta,
  type DadosDeColeta,
} from "../../lib/api";
import { formatarData, hojeLocal } from "../../lib/datas";

type FormularioDeColeta = {
  especieId: string;
  matrizLat: string;
  matrizLng: string;
  qtdSementes: string;
  dataColeta: string;
  localDescricao: string;
  colaboradorId: string;
};

type FiltroDeSaldo = "todas" | "com" | "sem";

const estiloDoFiltro =
  "min-h-toque w-full rounded-campo border border-bordaForte bg-white px-4 text-16 text-tinta focus:border-verdeEscuro";

type OpcaoDeEspecie ={ id: string; nomeComum: string; nomeCientifico: string };
type OpcaoDeColaborador = { id: string; nome: string };

function formularioInicial(colaboradorId: string): FormularioDeColeta {
  return {
    especieId: "",
    matrizLat: "",
    matrizLng: "",
    qtdSementes: "",
    dataColeta: hojeLocal(),
    localDescricao: "",
    colaboradorId,
  };
}

export function Sementes() {
  const [coletas, setColetas] = useState<Coleta[]>([]);
  const [especies, setEspecies] = useState<OpcaoDeEspecie[]>([]);
  const [colaboradores, setColaboradores] = useState<OpcaoDeColaborador[]>([]);
  const [filtroEspecieId, setFiltroEspecieId] = useState("");
  const [busca, setBusca] = useState("");
  const [filtroSaldo, setFiltroSaldo] = useState<FiltroDeSaldo>("todas");
  const [carregando, setCarregando] = useState(true);
  const [erroDaLista, setErroDaLista] = useState<string | null>(null);

  const [modalAberto, setModalAberto] = useState(false);
  const [formulario, setFormulario] = useState<FormularioDeColeta>(formularioInicial(""));
  const [erroDoFormulario, setErroDoFormulario] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const [buscandoLocalizacao, setBuscandoLocalizacao] = useState(false);
  const [erroDaLocalizacao, setErroDaLocalizacao] = useState<string | null>(null);

  const [aviso, setAviso] = useState<string | null>(null);

  // Espécies e colaboradores para os <select> do formulário (e o filtro de espécie).
  useEffect(() => {
    listarEspecies()
      .then(setEspecies)
      .catch((problema: ErroDaApi) => setErroDaLista(problema.message));

    listarColaboradores()
      .then(setColaboradores)
      .catch((problema: ErroDaApi) => setErroDaLista(problema.message));
  }, []);

  // Recarrega a lista sempre que o filtro de espécie muda.
  useEffect(() => {
    setCarregando(true);
    listarColetas(filtroEspecieId || undefined)
      .then((lista) => {
        setColetas(lista);
        setErroDaLista(null);
      })
      .catch((problema: ErroDaApi) => setErroDaLista(problema.message))
      .finally(() => setCarregando(false));
  }, [filtroEspecieId]);

  async function recarregar() {
    const lista = await listarColetas(filtroEspecieId || undefined);
    setColetas(lista);
  }

  function abrirNova() {
    setFormulario(formularioInicial(""));
    setErroDoFormulario(null);
    setErroDaLocalizacao(null);
    setModalAberto(true);
  }

  function mudarCampo(campo: keyof FormularioDeColeta, valor: string) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  }

  function usarMinhaLocalizacao() {
    setErroDaLocalizacao(null);

    if (!("geolocation" in navigator)) {
      setErroDaLocalizacao("Este aparelho não oferece localização. Digite as coordenadas.");
      return;
    }

    setBuscandoLocalizacao(true);

    navigator.geolocation.getCurrentPosition(
      (posicao) => {
        setFormulario((atual) => ({
          ...atual,
          matrizLat: posicao.coords.latitude.toFixed(6),
          matrizLng: posicao.coords.longitude.toFixed(6),
        }));
        setBuscandoLocalizacao(false);
      },
      (erro) => {
        setBuscandoLocalizacao(false);
        if (erro.code === erro.PERMISSION_DENIED) {
          setErroDaLocalizacao(
            "Sem permissão para usar a localização. Libere no navegador ou digite as coordenadas.",
          );
        } else if (erro.code === erro.TIMEOUT) {
          setErroDaLocalizacao("Demorou demais para achar sua posição. Tente de novo ou digite.");
        } else {
          setErroDaLocalizacao("Não consegui obter sua posição. Digite as coordenadas.");
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setErroDoFormulario(null);
    setSalvando(true);

    // A validação de verdade (lat -90..90, lng -180..180 etc.) é da API.
    const dados: DadosDeColeta = {
      especieId: formulario.especieId,
      qtdSementes: Number(formulario.qtdSementes),
      matrizLat: Number(formulario.matrizLat.trim().replace(",", ".")),
      matrizLng: Number(formulario.matrizLng.trim().replace(",", ".")),
      ...(formulario.dataColeta ? { dataColeta: formulario.dataColeta } : {}),
      ...(formulario.localDescricao.trim()
        ? { localDescricao: formulario.localDescricao.trim() }
        : {}),
      colaboradorId: formulario.colaboradorId,
    };

    try {
      await criarColeta(dados);
      setAviso("Coleta registrada.");

      setModalAberto(false);

      // Se o filtro esconderia a coleta recém-salva, limpa o filtro (o effect recarrega).
      if (filtroEspecieId && filtroEspecieId !== dados.especieId) {
        setFiltroEspecieId("");
      } else {
        await recarregar();
      }
    } catch (problema) {
      setErroDoFormulario(mensagemDeErro(problema));
    } finally {
      setSalvando(false);
    }
  }

  const termo = normalizar(busca.trim());
  const filtradas = coletas.filter((coleta) => {
    const bateBusca =
      termo === "" ||
      normalizar(coleta.especie.nomeComum).includes(termo) ||
      normalizar(coleta.especie.nomeCientifico).includes(termo);
    const bateSaldo =
      filtroSaldo === "todas" ||
      (filtroSaldo === "com" ? coleta.saldo > 0 : coleta.saldo <= 0);
    return bateBusca && bateSaldo;
  });
  const paginacao = usePaginacao(filtradas, 10, `${termo}|${filtroSaldo}|${filtroEspecieId}`);

  function CartaoDaColeta({ coleta }: { coleta: Coleta }) {
    return (
      <li className="flex flex-wrap items-center justify-between gap-4 rounded-cartao border border-borda bg-white px-5 py-4">
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="font-display text-18 tracking-titulo text-tinta">{coleta.especie.nomeComum}</span>
            <em className="text-14 text-cinza">{coleta.especie.nomeCientifico}</em>
          </p>
          <p className="mt-1 text-13 text-cinza">
            {formatarData(coleta.dataColeta)} · {coleta.localDescricao || "sem descrição do local"} ·{" "}
            {coleta.colaborador.nome}
          </p>
          <p className="mt-2 font-mono text-12 text-cinza">
            coletadas <span className="text-tinta">{coleta.qtdSementes}</span>
            {"   "}usadas <span className="text-tinta">{coleta.sementesUsadas}</span>
            {"   "}matriz {coleta.matrizLat.toFixed(5)}, {coleta.matrizLng.toFixed(5)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-11 uppercase tracking-rotulo text-madeira">Saldo</p>
          <p className="font-display text-32 leading-none tracking-titulo text-verdeEscuro">{coleta.saldo}</p>
        </div>
      </li>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="rotulo">
            {coletas.length} coletas · {coletas.reduce((soma, coleta) => soma + coleta.saldo, 0)} sementes disponíveis
          </p>
          <h1 className="mt-2 text-32 text-tinta sistema:text-[40px]">Banco de sementes</h1>
          <p className="mt-2 max-w-[60ch] text-15 text-cinza">
            Registro das coletas de sementes em campo: de qual matriz vieram, quantas sementes
            foram coletadas e quanto ainda resta no banco de sementes.
          </p>
        </div>

        <Botao onClick={abrirNova}>+ Registrar coleta</Botao>
      </div>

      <div className="mt-8 flex items-end gap-3">
        <div className="min-w-0 flex-1 sistema:max-w-[480px]">
          <Campo
            id="buscaSemente"
            rotulo="Buscar espécie"
            valor={busca}
            aoMudar={setBusca}
            placeholder="nome comum ou científico"
          />
        </div>
        <BotaoFiltros ativos={(filtroEspecieId ? 1 : 0) + (filtroSaldo !== "todas" ? 1 : 0)}>
        <div className="flex flex-col gap-2">
          <label htmlFor="filtroEspecie" className="rotulo">
            Filtrar por espécie
          </label>
          <select
            id="filtroEspecie"
            value={filtroEspecieId}
            onChange={(evento) => setFiltroEspecieId(evento.target.value)}
            className={estiloDoFiltro}
          >
            <option value="">Todas as espécies</option>
            {especies.map((especie) => (
              <option key={especie.id} value={especie.id}>
                {especie.nomeComum}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="filtroSaldo" className="rotulo">
            Saldo
          </label>
          <select
            id="filtroSaldo"
            value={filtroSaldo}
            onChange={(evento) => setFiltroSaldo(evento.target.value as FiltroDeSaldo)}
            className={estiloDoFiltro}
          >
            <option value="todas">Todas</option>
            <option value="com">Com saldo</option>
            <option value="sem">Sem saldo</option>
          </select>
        </div>
        </BotaoFiltros>
      </div>

      {erroDaLista ? (
        <p className="mt-6 rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">
          {erroDaLista}
        </p>
      ) : null}

      <div className="mt-6">
        {carregando ? (
          <p className="text-15 text-cinza">Carregando coletas...</p>
        ) : coletas.length === 0 ? (
          <p className="rounded-cartao border border-dashed border-bordaForte bg-white px-4 py-5 text-14 text-cinza">
            {filtroEspecieId
              ? "Nenhuma coleta registrada para essa espécie."
              : "Nenhuma coleta registrada ainda. Registre a primeira para o banco de sementes começar."}
          </p>
        ) : (
          <>
            <ContagemDeResultados total={filtradas.length} />
            {filtradas.length === 0 ? (
              <p className="mt-3 rounded-cartao border border-dashed border-bordaForte bg-white px-4 py-5 text-14 text-cinza">
                Nenhum registro com esse filtro.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-3">
                {paginacao.itens.map((coleta) => (
                  <CartaoDaColeta key={coleta.id} coleta={coleta} />
                ))}
              </ul>
            )}
            <Paginacao
              pagina={paginacao.pagina}
              totalDePaginas={paginacao.totalDePaginas}
              irPara={paginacao.irPara}
            />
          </>
        )}
      </div>

      <Modal
        aberto={modalAberto}
        titulo="Registrar coleta"
        aoFechar={() => setModalAberto(false)}
      >
        <form onSubmit={salvar} className="flex flex-col gap-5">
          <div>
            <label htmlFor="especieId" className="text-15 text-cinza">
              Espécie
            </label>
            <select
              id="especieId"
              value={formulario.especieId}
              onChange={(evento) => mudarCampo("especieId", evento.target.value)}
              required
              className="mt-1 block w-full rounded-campo border px-3 py-2 text-15"
            >
              <option value="">Selecione...</option>
              {especies.map((especie) => (
                <option key={especie.id} value={especie.id}>
                  {especie.nomeComum} ({especie.nomeCientifico})
                </option>
              ))}
            </select>
          </div>

          <Campo
            id="qtdSementes"
            rotulo="Quantidade de sementes"
            tipo="numero"
            valor={formulario.qtdSementes}
            aoMudar={(valor) => mudarCampo("qtdSementes", valor)}
            obrigatorio
          />

          <Campo
            id="dataColeta"
            rotulo="Data da coleta"
            tipo="data"
            valor={formulario.dataColeta}
            aoMudar={(valor) => mudarCampo("dataColeta", valor)}
            obrigatorio
          />

          <div>
            <label htmlFor="colaboradorId" className="text-15 text-cinza">
              Quem está registrando
            </label>
            <select
              id="colaboradorId"
              value={formulario.colaboradorId}
              onChange={(evento) => mudarCampo("colaboradorId", evento.target.value)}
              required
              className="mt-1 block w-full rounded-campo border px-3 py-2 text-15"
            >
              <option value="">Selecione...</option>
              {colaboradores.map((colaborador) => (
                <option key={colaborador.id} value={colaborador.id}>
                  {colaborador.nome}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="flex flex-col gap-4">
            <legend className="text-15 text-cinza">Coordenada da árvore matriz</legend>

            <div>
              <button
                type="button"
                onClick={usarMinhaLocalizacao}
                disabled={buscandoLocalizacao}
                className="min-h-toque w-full rounded-campo border border-azul bg-white px-4 text-15 text-azul hover:bg-azulTint disabled:opacity-60"
              >
                {buscandoLocalizacao ? "Buscando sua posição..." : "Usar minha localização"}
              </button>
              <p className="mt-2 text-14 text-cinza">
                Ou digite as coordenadas nos campos abaixo.
              </p>
              {erroDaLocalizacao ? (
                <p className="mt-2 rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">
                  {erroDaLocalizacao}
                </p>
              ) : null}
            </div>

            <Campo
              id="matrizLat"
              rotulo="Latitude"
              valor={formulario.matrizLat}
              aoMudar={(valor) => mudarCampo("matrizLat", valor)}
              placeholder="-5.8000"
              ajuda="Entre -90 e 90."
              obrigatorio
            />

            <Campo
              id="matrizLng"
              rotulo="Longitude"
              valor={formulario.matrizLng}
              aoMudar={(valor) => mudarCampo("matrizLng", valor)}
              placeholder="-35.2000"
              ajuda="Entre -180 e 180."
              obrigatorio
            />
          </fieldset>

          <Campo
            id="localDescricao"
            rotulo="Descrição do local"
            valor={formulario.localDescricao}
            aoMudar={(valor) => mudarCampo("localDescricao", valor)}
            ajuda="Ajuda a achar a árvore de novo no ano seguinte: ponto de referência, trilha, cerca."
            multilinha
          />

          {erroDoFormulario ? (
            <p className="rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">
              {erroDoFormulario}
            </p>
          ) : null}

          <Botao type="submit" larguraTotal desabilitado={salvando}>
            {salvando ? "Salvando..." : "Registrar coleta"}
          </Botao>
        </form>
      </Modal>

      {aviso ? <Toast mensagem={aviso} aoFechar={() => setAviso(null)} /> : null}
    </div>
  );
}

/** Junta a mensagem da API com os detalhes campo a campo, quando houver. */
function mensagemDeErro(problema: unknown): string {
  if (!(problema instanceof ErroDaApi)) return "Não consegui salvar. Tente de novo.";

  if (problema.detalhes && problema.detalhes.length > 0) {
    return problema.detalhes
      .map((detalhe) => `${detalhe.campo}: ${detalhe.mensagem}`)
      .join(" · ");
  }

  return problema.message;
}