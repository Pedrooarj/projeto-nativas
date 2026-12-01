import { useState } from "react";
import { Botao } from "../ui/Botao";
import { Campo } from "../ui/Campo";
import { Modal } from "../ui/Modal";
import { Select } from "../ui/Select";
import {
  ErroDaApi,
  registrarDestino,
  type Colaborador,
  type DadosDeDestino,
  type DetalheDeErro,
  type Lote,
  type LoteDoQuadro,
} from "../../lib/api";
import { formatarData, hojeLocal } from "../../lib/datas";
import { rotuloTipoDestino, type TipoDestino } from "../../lib/dominio";
import { IconeAlerta, IconeBroto, IconeDoacao, IconeGota } from "../ui/IconesSistema";

function IconeDestino({ tipo }: { tipo: TipoDestino }) {
  if (tipo === "PLANTIO_DEFINITIVO") return <IconeBroto />;
  if (tipo === "DOACAO") return <IconeDoacao />;
  return <IconeGota />;
}

/**
 * Registro do destino final (RN-04).
 *
 * O modal só mostra os campos que cada tipo exige e repassa os erros da API
 * campo a campo. Quem decide se o destino vale é a API; a validação daqui é
 * apenas para dar feedback rápido.
 */

type Props = {
  lote: LoteDoQuadro;
  colaboradores: Colaborador[];
  aoFechar: () => void;
  aoConcluir: (loteAtualizado: Lote, tipo: TipoDestino) => void;
  aoConflito?: () => void;
};

type FormularioDeDestino = {
  tipo: "" | TipoDestino;
  data: string;
  quantidade: string;
  latitude: string;
  longitude: string;
  localDescricao: string;
  destinatario: string;
  causa: string;
  colaboradorId: string;
};

const opcoesDeTipo: { tipo: TipoDestino; descricao: string }[] = [
  {
    tipo: "PLANTIO_DEFINITIVO",
    descricao: "Entra no contador público e no mapa do portal.",
  },
  {
    tipo: "DOACAO",
    descricao: "Sai do viveiro, mas não vira ponto no mapa.",
  },
  {
    tipo: "PERDA",
    descricao: "Mudas que não sobreviveram. A causa é opcional.",
  },
];

const rotuloDoCampo: Record<string, string> = {
  tipo: "Destino",
  data: "Data",
  quantidade: "Quantidade",
  latitude: "Latitude",
  longitude: "Longitude",
  localDescricao: "Descrição do local",
  destinatario: "Destinatário",
  causa: "Causa",
  colaboradorId: "Quem está registrando",
};

export function ModalDestino({
  lote,
  colaboradores,
  aoFechar,
  aoConcluir,
  aoConflito,
}: Props) {
  const maximo = lote.qtdMudasVivas ?? lote.qtdSementes;
  const dataDoPlantio = lote.dataPlantio.slice(0, 10);
  const hoje = hojeLocal();

  const [formulario, setFormulario] = useState<FormularioDeDestino>({
    tipo: "",
    data: hoje,
    quantidade: String(maximo),
    latitude: "",
    longitude: "",
    localDescricao: "",
    destinatario: "",
    causa: "",
    colaboradorId: "",
  });
  const [erro, setErro] = useState<string | null>(null);
  const [erroDeLocalizacao, setErroDeLocalizacao] = useState<string | null>(null);
  const [buscandoLocalizacao, setBuscandoLocalizacao] = useState(false);
  const [salvando, setSalvando] = useState(false);

  function mudarCampo(campo: keyof FormularioDeDestino, valor: string) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  }

  function usarMinhaLocalizacao() {
    if (!navigator.geolocation) {
      setErroDeLocalizacao("Este aparelho não oferece localização.");
      return;
    }

    setErroDeLocalizacao(null);
    setBuscandoLocalizacao(true);

    navigator.geolocation.getCurrentPosition(
      (posicao) => {
        setFormulario((atual) => ({
          ...atual,
          latitude: posicao.coords.latitude.toFixed(6),
          longitude: posicao.coords.longitude.toFixed(6),
        }));
        setBuscandoLocalizacao(false);
      },
      () => {
        setErroDeLocalizacao("Não consegui pegar a localização. Digite as coordenadas.");
        setBuscandoLocalizacao(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!formulario.tipo) return;

    setErro(null);
    setSalvando(true);

    const numero = (texto: string) => (texto.trim() === "" ? undefined : Number(texto));
    const tipo = formulario.tipo;

    const dados: DadosDeDestino = {
      tipo,
      data: formulario.data,
      quantidade: Number(formulario.quantidade),
      colaboradorId: formulario.colaboradorId,
      ...(tipo === "PLANTIO_DEFINITIVO"
        ? {
            latitude: numero(formulario.latitude),
            longitude: numero(formulario.longitude),
            localDescricao: formulario.localDescricao.trim(),
          }
        : {}),
      ...(tipo === "DOACAO" ? { destinatario: formulario.destinatario.trim() } : {}),
      ...(tipo === "PERDA" && formulario.causa.trim() ? { causa: formulario.causa.trim() } : {}),
    };

    try {
      const loteAtualizado = await registrarDestino(lote.id, dados);
      aoConcluir(loteAtualizado, tipo);
    } catch (problema) {
      if (problema instanceof ErroDaApi && problema.status === 409) aoConflito?.();
      setErro(mensagemDeErro(problema));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal aberto titulo={`Destino do lote ${lote.tagUnica}`} aoFechar={aoFechar}>
      <form onSubmit={salvar} className="flex flex-col gap-5">
        <div>
          <p className="text-16 text-verdeEscuro">{lote.especie.nomeComum}</p>
          <p className="mt-1 text-14 text-cinza">
            {maximo} mudas · plantio em {formatarData(dataDoPlantio)}
          </p>
        </div>

        <p className="aviso-sistema">
          <IconeAlerta />
          <span>
            <strong>Ação definitiva.</strong> Depois de registrar o destino final, o lote sai do
            viveiro e não é possível voltar etapas.
          </span>
        </p>

        <fieldset className="flex flex-col gap-2">
          <legend className="rotulo mb-2">Destino final</legend>

          <div className="grid grid-cols-3 gap-2">
            {opcoesDeTipo.map((opcao) => {
              const escolhido = formulario.tipo === opcao.tipo;

              return (
                <label
                  key={opcao.tipo}
                  className={["segmento", escolhido ? "segmento-ativo" : ""].join(" ")}
                >
                  <input
                    type="radio"
                    name="tipoDestino"
                    value={opcao.tipo}
                    checked={escolhido}
                    onChange={() => mudarCampo("tipo", opcao.tipo)}
                    required
                    className="sr-only"
                  />
                  <IconeDestino tipo={opcao.tipo} />
                  <span>{rotuloTipoDestino[opcao.tipo]}</span>
                </label>
              );
            })}
          </div>

          {formulario.tipo ? (
            <p className="text-13 text-cinza">
              {opcoesDeTipo.find((opcao) => opcao.tipo === formulario.tipo)?.descricao}
            </p>
          ) : null}
        </fieldset>

        <Campo
          id="dataDoDestino"
          rotulo="Data do destino"
          tipo="data"
          valor={formulario.data}
          aoMudar={(valor) => mudarCampo("data", valor)}
          obrigatorio
          min={dataDoPlantio}
          max={hoje}
          ajuda={`Entre ${formatarData(dataDoPlantio)} e hoje.`}
        />

        <Campo
          id="quantidade"
          rotulo="Quantidade de mudas"
          tipo="numero"
          valor={formulario.quantidade}
          aoMudar={(valor) => mudarCampo("quantidade", valor)}
          obrigatorio
          min="1"
          max={String(maximo)}
          passo="1"
          ajuda={`O lote tem ${maximo} mudas (contagem do lote ou sementes plantadas).`}
        />

        {formulario.tipo === "PLANTIO_DEFINITIVO" ? (
          <>
            <Campo
              id="latitude"
              rotulo="Latitude"
              tipo="numero"
              valor={formulario.latitude}
              aoMudar={(valor) => mudarCampo("latitude", valor)}
              obrigatorio
              min="-90"
              max="90"
              passo="any"
              ajuda="Ex.: -6.4578"
            />

            <Campo
              id="longitude"
              rotulo="Longitude"
              tipo="numero"
              valor={formulario.longitude}
              aoMudar={(valor) => mudarCampo("longitude", valor)}
              obrigatorio
              min="-180"
              max="180"
              passo="any"
              ajuda="Ex.: -37.0977"
            />

            <div className="flex flex-wrap items-center gap-3">
              <Botao
                variante="azul"
                larguraTotal
                onClick={usarMinhaLocalizacao}
                desabilitado={buscandoLocalizacao}
              >
                {buscandoLocalizacao ? "Buscando..." : "Usar minha localização"}
              </Botao>
              <span className="text-13 text-cinza">Preenche latitude e longitude.</span>
            </div>

            {erroDeLocalizacao ? (
              <p className="text-13 text-madeira">{erroDeLocalizacao}</p>
            ) : null}

            <Campo
              id="localDescricao"
              rotulo="Descrição do local"
              valor={formulario.localDescricao}
              aoMudar={(valor) => mudarCampo("localDescricao", valor)}
              obrigatorio
              minLength={5}
              multilinha
              ajuda="Mínimo 5 caracteres. Ex.: margem do açude Itans."
            />
          </>
        ) : null}

        {formulario.tipo === "DOACAO" ? (
          <Campo
            id="destinatario"
            rotulo="Quem recebeu a doação"
            valor={formulario.destinatario}
            aoMudar={(valor) => mudarCampo("destinatario", valor)}
            obrigatorio
            ajuda="Pessoa, escola, associação ou instituição."
          />
        ) : null}

        {formulario.tipo === "PERDA" ? (
          <Campo
            id="causa"
            rotulo="Causa (opcional)"
            valor={formulario.causa}
            aoMudar={(valor) => mudarCampo("causa", valor)}
            ajuda="Ex.: seca prolongada, ataque de pragas."
          />
        ) : null}

        <Select
          id="colaboradorId"
          rotulo="Quem está registrando"
          valor={formulario.colaboradorId}
          aoMudar={(valor) => mudarCampo("colaboradorId", valor)}
          opcoes={colaboradores.map((colaborador) => ({
            valor: colaborador.id,
            rotulo: colaborador.nome,
          }))}
          obrigatorio
        />

        {erro ? (
          <p className="rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">{erro}</p>
        ) : null}

        <Botao type="submit" larguraTotal desabilitado={salvando}>
          {salvando ? "Registrando..." : "Registrar destino"}
        </Botao>
      </form>
    </Modal>
  );
}

/** Junta a mensagem da API com os detalhes campo a campo e o teto de mudas do 409. */
function mensagemDeErro(problema: unknown): string {
  if (!(problema instanceof ErroDaApi)) {
    return "Não consegui registrar o destino. Tente de novo.";
  }

  if (Array.isArray(problema.detalhes) && problema.detalhes.length > 0) {
    return (problema.detalhes as DetalheDeErro[])
      .map((detalhe) => `${rotuloDoCampo[detalhe.campo] ?? detalhe.campo}: ${detalhe.mensagem}`)
      .join(" · ");
  }

  const maximo = maximoDoErro(problema);
  if (maximo !== undefined) {
    return `${problema.message} O máximo deste lote é ${maximo} mudas.`;
  }

  return problema.message;
}

function maximoDoErro(problema: ErroDaApi): number | undefined {
  const detalhes = problema.detalhes as unknown;

  if (detalhes && typeof detalhes === "object" && !Array.isArray(detalhes) && "maximo" in detalhes) {
    const maximo = (detalhes as { maximo?: unknown }).maximo;
    return typeof maximo === "number" ? maximo : undefined;
  }

  return undefined;
}
