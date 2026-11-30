import { useEffect, useState } from "react";
import { ModalTransicao } from "../../componentes/lotes/ModalTransicao";
import { QuadroDeLotes } from "../../componentes/lotes/QuadroDeLotes";
import { Botao } from "../../componentes/ui/Botao";
import { Campo } from "../../componentes/ui/Campo";
import { Toast } from "../../componentes/ui/Toast";
import { ModalDestino } from "../../componentes/lotes/ModalDestino";
import { Badge } from "../../componentes/ui/Badge";
import { Card } from "../../componentes/ui/Card";
import {
  buscarQuadro,
  criarLote,
  ErroDaApi,
  listarColaboradores,
  listarColetas,
  listarSubstratos,
  type Colaborador,
  type Coleta,
  type DadosDeLote,
  type Lote,
  type LoteDoQuadro,
  type QuadroDeLotes as Quadro,
  type Substrato,
} from "../../lib/api";
import { formatarData, hojeLocal } from "../../lib/datas";
import {
  recipientesPorEstagio,
  rotuloMetodoQuebra,
  rotuloRecipiente,
  rotuloSetor,
  rotuloTipoDestino,
  type MetodoQuebra,
  type SetorViveiro,
  type TipoDestino,
  type TipoRecipiente,
} from "../../lib/dominio";

/**
 * Cadastro de lote com etiqueta automática e registro do destino final (RN-04).
 * As regras são validadas na API; a tela só repassa a mensagem.
 */

type FormularioDeLote = {
  coletaId: string;
  qtdSementes: string;
  dataPlantio: string;
  tipoRecipiente: "" | TipoRecipiente;
  tratamentoSemente: "" | MetodoQuebra;
  substratoId: string;
  setor: "" | SetorViveiro;
  identificacaoFina: string;
  qtdMudasVivas: string;
  colaboradorId: string;
};

function formularioInicial(): FormularioDeLote {
  return {
    coletaId: "",
    qtdSementes: "",
    dataPlantio: hojeLocal(),
    tipoRecipiente: "",
    tratamentoSemente: "",
    substratoId: "",
    setor: "",
    identificacaoFina: "",
    qtdMudasVivas: "",
    // RN-06: o responsável nunca vem do token (login compartilhado). A pessoa escolhe.
    colaboradorId: "",
  };
}

// RN-03: a Etapa 1 aceita apenas tubete ou sementeira.
const recipientes = recipientesPorEstagio.ESTAGIO_1;

// RN-02
const tratamentos = Object.keys(rotuloMetodoQuebra) as MetodoQuebra[];

const setores = Object.keys(rotuloSetor) as SetorViveiro[];

const classeDoSelect = "mt-1 block w-full rounded-campo border px-3 py-2 text-15";

export function Lotes() {
  const [coletas, setColetas] = useState<Coleta[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [substratos, setSubstratos] = useState<Substrato[]>([]);
  const [erroDaLista, setErroDaLista] = useState<string | null>(null);

  const [formulario, setFormulario] = useState<FormularioDeLote>(formularioInicial());
  const [erroDoFormulario, setErroDoFormulario] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  // Quando preenchido, a tela mostra a confirmação no lugar do formulário.
  const [confirmacao, setConfirmacao] = useState<Lote | null>(null);

  const [quadro, setQuadro] = useState<Quadro | null>(null);
  const [loteEmTransicao, setLoteEmTransicao] = useState<LoteDoQuadro | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  function carregarQuadro() {
    buscarQuadro()
      .then(setQuadro)
      .catch((problema: ErroDaApi) => setErroDaLista(problema.message));
  }
  // Lotes que ainda estão no viveiro.
  const [lotesNoViveiro, setLotesNoViveiro] = useState<LoteDoQuadro[]>([]);
  const [erroDoQuadro, setErroDoQuadro] = useState<string | null>(null);
  const [loteParaDestino, setLoteParaDestino] = useState<LoteDoQuadro | null>(null);
  const [confirmacaoDeDestino, setConfirmacaoDeDestino] = useState<{
    lote: Lote;
    tipo: TipoDestino;
  } | null>(null);

  useEffect(() => {
    const tratarErro = (problema: ErroDaApi) => setErroDaLista(problema.message);

    listarColetas().then(setColetas).catch(tratarErro);
    listarColaboradores().then(setColaboradores).catch(tratarErro);
    listarSubstratos().then(setSubstratos).catch(tratarErro);
    carregarQuadro();

    buscarQuadro()
      .then((quadro) => setLotesNoViveiro([...quadro.etapa1, ...quadro.etapa2]))
      .catch((problema: ErroDaApi) => setErroDoQuadro(problema.message));
  }, []);

  async function recarregarQuadro() {
    try {
      const quadro = await buscarQuadro();
      setLotesNoViveiro([...quadro.etapa1, ...quadro.etapa2]);
      setErroDoQuadro(null);
    } catch (problema) {
      setErroDoQuadro(
        problema instanceof ErroDaApi ? problema.message : "Não consegui carregar os lotes.",
      );
    }
  }

  function concluirDestino(loteAtualizado: Lote, tipo: TipoDestino) {
    setLoteParaDestino(null);
    setConfirmacaoDeDestino({ lote: loteAtualizado, tipo });
    void recarregarQuadro();
  }

  function registrarOutro() {
    setConfirmacao(null);
    setFormulario(formularioInicial());
    setErroDoFormulario(null);
  }

  function mudarCampo(campo: keyof FormularioDeLote, valor: string) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  }

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setErroDoFormulario(null);
    setSalvando(true);

    // A espécie não vai: a API copia da coleta (RN-05). Validação de verdade é da API.
    const dados: DadosDeLote = {
      coletaId: formulario.coletaId,
      qtdSementes: Number(formulario.qtdSementes),
      tipoRecipiente: formulario.tipoRecipiente as "TUBETE" | "SEMENTEIRA",
      tratamentoSemente: formulario.tratamentoSemente as MetodoQuebra,
      substratoId: formulario.substratoId,
      setor: formulario.setor as SetorViveiro,
      colaboradorId: formulario.colaboradorId,
      ...(formulario.dataPlantio ? { dataPlantio: formulario.dataPlantio } : {}),
      ...(formulario.identificacaoFina.trim()
        ? { identificacaoFina: formulario.identificacaoFina.trim() }
        : {}),
      ...(formulario.qtdMudasVivas.trim()
        ? { qtdMudasVivas: Number(formulario.qtdMudasVivas) }
        : {}),
    };

    try {
      const lote = await criarLote(dados);
      setConfirmacao(lote);
      carregarQuadro();

      // O saldo da coleta mudou e há um lote novo no viveiro: atualiza em segundo plano.
      listarColetas()
        .then(setColetas)
        .catch((problema: ErroDaApi) => setErroDaLista(problema.message));
      void recarregarQuadro();
    } catch (problema) {
      setErroDoFormulario(mensagemDeErro(problema));
    } finally {
      setSalvando(false);
    }
  }

  function aoAvancarLote(lote: LoteDoQuadro) {
    setAviso(null);
    setLoteEmTransicao(lote);
  }

  function aoConcluirTransicao(loteAtualizado: Lote) {
    setLoteEmTransicao(null);
    setAviso(
      `Lote ${loteAtualizado.tagUnica} avançou para a Etapa 2. O recipiente e o setor já estão atualizados no quadro.`,
    );
    carregarQuadro();
  }

  const coletaEscolhida = coletas.find((coleta) => coleta.id === formulario.coletaId);

  return (
    <div>
      <div>
        <p className="rotulo">Sistema do viveiro</p>
        <h1 className="mt-3 text-30">Lotes</h1>
        <p className="mt-2 max-w-[60ch] text-15 text-cinza">
          Acompanhe os lotes que estão no viveiro e registre o destino final de cada um. Para
          começar um lote novo, escolha a coleta de origem.
        </p>
      </div>

      {erroDaLista ? (
        <p className="mt-6 rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">
          {erroDaLista}
        </p>
      ) : null}

      <section className="mt-8">
        <h2 className="text-22">Quadro do viveiro</h2>
        <p className="mt-1 text-14 text-cinza">
          Avançar a etapa é sempre um botão explícito. O lote nunca volta de etapa.
        </p>

        <div className="mt-4">
          {quadro ? (
            <QuadroDeLotes quadro={quadro} aoAvancar={aoAvancarLote} />
          ) : (
            <p className="rounded-cartao border border-dashed border-bordaForte bg-white px-4 py-5 text-14 text-cinza">
              Carregando o quadro...
            </p>
          )}
        </div>
      </section>

      {!confirmacao ? (
        <section className="mt-10">
          <h2 className="text-22">Cadastrar lote</h2>
        </section>
      ) : null}

      {confirmacaoDeDestino ? (
        <ConfirmacaoDeDestino
          lote={confirmacaoDeDestino.lote}
          tipo={confirmacaoDeDestino.tipo}
          aoFechar={() => setConfirmacaoDeDestino(null)}
        />
      ) : null}

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="rotulo">Destino final</p>
            <h2 className="mt-2 text-24">Lotes no viveiro</h2>
          </div>
          <p className="text-13 text-cinza">
            {lotesNoViveiro.length} lote(s) aguardando destino
          </p>
        </div>

        {erroDoQuadro ? (
          <p className="mt-4 rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">
            {erroDoQuadro}
          </p>
        ) : null}

        {lotesNoViveiro.length === 0 ? (
          <p className="mt-4 rounded-cartao border border-dashed border-bordaForte bg-white px-5 py-6 text-15 text-cinza">
            Nenhum lote no viveiro. Quando um lote chega à etapa 1 ou 2, ele aparece aqui para
            receber o destino final.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sistema:grid-cols-2">
            {lotesNoViveiro.map((lote) => (
              <li key={lote.id}>
                <CartaoDeLote
                  lote={lote}
                  aoRegistrarDestino={() => setLoteParaDestino(lote)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-10 max-w-[520px]">
        <p className="rotulo">Novo lote</p>
        <h2 className="mt-2 text-24">Cadastrar lote</h2>
        <p className="mt-2 text-15 text-cinza">
          Ao salvar, o sistema gera a etiqueta que vai na plaqueta da bandeja.
        </p>
      </div>

      {confirmacao ? (
        <div role="status" className="mt-8 max-w-[520px] rounded-campo bg-azulTint px-5 py-5 text-azul">
          <p className="text-15">Lote cadastrado. Escreva esta etiqueta na plaqueta:</p>
          <p className="mt-3 font-mono text-30">{confirmacao.tagUnica}</p>

          <dl className="mt-4 flex flex-col gap-1 text-15">
            <div>
              <dt className="inline">Espécie: </dt>
              <dd className="inline">{confirmacao.especie.nomeComum}</dd>
            </div>
            <div>
              <dt className="inline">Quantidade: </dt>
              <dd className="inline">{confirmacao.qtdSementes} sementes</dd>
            </div>
            <div>
              <dt className="inline">Registrado por: </dt>
              <dd className="inline">{confirmacao.colaborador.nome}</dd>
            </div>
          </dl>

          <div className="mt-5">
            <Botao onClick={registrarOutro}>Registrar outro lote</Botao>
          </div>
        </div>
      ) : (
        <form onSubmit={salvar} className="mt-8 flex max-w-[520px] flex-col gap-5">
          <div>
            <label htmlFor="coletaId" className="text-15 text-cinza">
              Coleta de origem
            </label>
            <select
              id="coletaId"
              value={formulario.coletaId}
              onChange={(evento) => mudarCampo("coletaId", evento.target.value)}
              required
              className={classeDoSelect}
            >
              <option value="">Selecione...</option>
              {coletas
                .filter((coleta) => coleta.saldo > 0)
                .map((coleta) => (
                  <option key={coleta.id} value={coleta.id}>
                    {coleta.especie.nomeComum} · {formatarData(coleta.dataColeta)} · saldo{" "}
                    {coleta.saldo}
                  </option>
                ))}
            </select>
            <p className="mt-1 text-14 text-cinza">
              {coletaEscolhida
                ? `A espécie do lote será ${coletaEscolhida.especie.nomeComum}. Saldo da coleta: ${coletaEscolhida.saldo}.`
                : "A espécie do lote é a da coleta escolhida."}
            </p>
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
            id="dataPlantio"
            rotulo="Data do plantio"
            tipo="data"
            valor={formulario.dataPlantio}
            aoMudar={(valor) => mudarCampo("dataPlantio", valor)}
          />

          <div>
            <label htmlFor="tipoRecipiente" className="text-15 text-cinza">
              Recipiente
            </label>
            <select
              id="tipoRecipiente"
              value={formulario.tipoRecipiente}
              onChange={(evento) => mudarCampo("tipoRecipiente", evento.target.value)}
              required
              className={classeDoSelect}
            >
              <option value="">Selecione...</option>
              {recipientes.map((valor) => (
                <option key={valor} value={valor}>
                  {rotuloRecipiente[valor]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tratamentoSemente" className="text-15 text-cinza">
              Tratamento de dormência
            </label>
            <select
              id="tratamentoSemente"
              value={formulario.tratamentoSemente}
              onChange={(evento) => mudarCampo("tratamentoSemente", evento.target.value)}
              required
              className={classeDoSelect}
            >
              <option value="">Selecione...</option>
              {tratamentos.map((valor) => (
                <option key={valor} value={valor}>
                  {rotuloMetodoQuebra[valor]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="substratoId" className="text-15 text-cinza">
              Substrato
            </label>
            <select
              id="substratoId"
              value={formulario.substratoId}
              onChange={(evento) => mudarCampo("substratoId", evento.target.value)}
              required
              className={classeDoSelect}
            >
              <option value="">Selecione...</option>
              {substratos.map((substrato) => (
                <option key={substrato.id} value={substrato.id}>
                  {substrato.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="setor" className="text-15 text-cinza">
              Setor do viveiro
            </label>
            <select
              id="setor"
              value={formulario.setor}
              onChange={(evento) => mudarCampo("setor", evento.target.value)}
              required
              className={classeDoSelect}
            >
              <option value="">Selecione...</option>
              {setores.map((valor) => (
                <option key={valor} value={valor}>
                  {rotuloSetor[valor]}
                </option>
              ))}
            </select>
          </div>

          <Campo
            id="identificacaoFina"
            rotulo="Identificação fina"
            valor={formulario.identificacaoFina}
            aoMudar={(valor) => mudarCampo("identificacaoFina", valor)}
            ajuda="Opcional: bandeja, fileira ou qualquer detalhe extra."
          />

          <Campo
            id="qtdMudasVivas"
            rotulo="Mudas vivas"
            tipo="numero"
            valor={formulario.qtdMudasVivas}
            aoMudar={(valor) => mudarCampo("qtdMudasVivas", valor)}
            ajuda="Opcional: preencha se já souber quantas germinaram."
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
              className={classeDoSelect}
            >
              <option value="">Selecione...</option>
              {colaboradores.map((colaborador) => (
                <option key={colaborador.id} value={colaborador.id}>
                  {colaborador.nome}
                </option>
              ))}
            </select>
          </div>

          {erroDoFormulario ? (
            <p className="rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">
              {erroDoFormulario}
            </p>
          ) : null}

          <Botao type="submit" larguraTotal desabilitado={salvando}>
            {salvando ? "Salvando..." : "Cadastrar lote"}
          </Botao>
        </form>
      )}

      {loteEmTransicao ? (
        <ModalTransicao
          lote={loteEmTransicao}
          colaboradores={colaboradores}
          aoFechar={() => setLoteEmTransicao(null)}
          aoConcluir={aoConcluirTransicao}
          aoConflito={carregarQuadro}
        />
      ) : null}

      {aviso ? <Toast mensagem={aviso} aoFechar={() => setAviso(null)} /> : null}
        
      {loteParaDestino ? (
        <ModalDestino
          lote={loteParaDestino}
          colaboradores={colaboradores}
          aoFechar={() => setLoteParaDestino(null)}
          aoConcluir={concluirDestino}
        />
      ) : null}
    </div>
  );
}

function CartaoDeLote({
  lote,
  aoRegistrarDestino,
}: {
  lote: LoteDoQuadro;
  aoRegistrarDestino: () => void;
}) {
  const mudas = lote.qtdMudasVivas ?? lote.qtdSementes;
  const etapa = lote.estagioAtual === "ESTAGIO_1" ? "Etapa 1" : "Etapa 2";

  return (
    <Card className="flex h-full flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-18 text-verdeEscuro">{lote.tagUnica}</p>
          <Badge cor={lote.estagioAtual === "ESTAGIO_1" ? "broto" : "verde"}>{etapa}</Badge>
        </div>

        <p className="mt-2 text-16 text-tinta">{lote.especie.nomeComum}</p>
        <p className="mt-1 text-14 text-cinza">
          {mudas} mudas · {rotuloSetor[lote.setor]} · {rotuloRecipiente[lote.tipoRecipiente]}
        </p>

        {lote.identificacaoFina ? (
          <p className="mt-1 text-13 text-cinzaMeta">{lote.identificacaoFina}</p>
        ) : null}
      </div>

      <Botao variante="secundario" larguraTotal onClick={aoRegistrarDestino}>
        Registrar destino
      </Botao>
    </Card>
  );
}

function ConfirmacaoDeDestino({
  lote,
  tipo,
  aoFechar,
}: {
  lote: Lote;
  tipo: TipoDestino;
  aoFechar: () => void;
}) {
  const destino = lote.destino;
  const ehPlantio = tipo === "PLANTIO_DEFINITIVO";

  return (
    <div
      role="status"
      className={[
        "mt-8 max-w-[520px] rounded-campo px-5 py-5",
        // O azul é o acento de georreferenciamento: só o plantio definitivo o usa.
        ehPlantio ? "bg-azulTint text-azul" : "bg-broto text-verdeEscuro",
      ].join(" ")}
    >
      <p className="font-mono text-11 uppercase tracking-rotulo">{rotuloTipoDestino[tipo]}</p>

      <p className="mt-2 text-15">
        {ehPlantio
          ? `Destino do lote ${lote.tagUnica} registrado. O lote está finalizado e o plantio já aparece no contador público e no mapa.`
          : `Destino do lote ${lote.tagUnica} registrado. O lote está finalizado.`}
      </p>

      {destino ? (
        <dl className="mt-4 flex flex-col gap-1 text-14">
          <div>
            <dt className="inline">Data: </dt>
            <dd className="inline">{formatarData(destino.data)}</dd>
          </div>
          <div>
            <dt className="inline">Quantidade: </dt>
            <dd className="inline">{destino.quantidade} mudas</dd>
          </div>
          {destino.localDescricao ? (
            <div>
              <dt className="inline">Local: </dt>
              <dd className="inline">{destino.localDescricao}</dd>
            </div>
          ) : null}
          {destino.destinoLat && destino.destinoLng ? (
            <div>
              <dt className="inline">Coordenadas: </dt>
              <dd className="inline font-mono">
                {destino.destinoLat}, {destino.destinoLng}
              </dd>
            </div>
          ) : null}
          {destino.destinatario ? (
            <div>
              <dt className="inline">Destinatário: </dt>
              <dd className="inline">{destino.destinatario}</dd>
            </div>
          ) : null}
          {destino.causa ? (
            <div>
              <dt className="inline">Causa: </dt>
              <dd className="inline">{destino.causa}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <div className="mt-4">
        <Botao variante="secundario" onClick={aoFechar}>
          Fechar
        </Botao>
      </div>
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