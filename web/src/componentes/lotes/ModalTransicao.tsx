import { useState } from "react";
import { Botao } from "../ui/Botao";
import { Campo } from "../ui/Campo";
import { Modal } from "../ui/Modal";
import { Select } from "../ui/Select";
import {
  ErroDaApi,
  registrarTransicao,
  type Colaborador,
  type DadosDeTransicao,
  type DetalheDeErro,
  type Lote,
  type LoteDoQuadro,
} from "../../lib/api";
import { formatarData, hojeLocal } from "../../lib/datas";
import {
  recipientesPorEstagio,
  rotuloEstagio,
  rotuloRecipiente,
  rotuloSetor,
  type SetorViveiro,
  type TipoRecipiente,
} from "../../lib/dominio";

/**
 * Avanço da etapa 1 para a etapa 2 (RN-03).
 *
 * O formulário só oferece o caminho permitido: o lote vai para a etapa 2 com
 * saco ou cano, e o setor novo é registrado junto. Quem decide se a transição
 * vale é a API; aqui a validação só evita ida e volta desnecessária.
 */

type Props = {
  lote: LoteDoQuadro;
  colaboradores: Colaborador[];
  aoFechar: () => void;
  aoConcluir: (loteAtualizado: Lote) => void;
  /** Chamado em 409 para a tela recarregar o quadro, que pode estar desatualizado. */
  aoConflito?: () => void;
};

type FormularioDeTransicao = {
  tipoRecipiente: "" | "SACO" | "CANO";
  setor: "" | SetorViveiro;
  identificacaoFina: string;
  qtdMudasVivas: string;
  data: string;
  observacao: string;
  colaboradorId: string;
};

const recipientesDaEtapa2 = recipientesPorEstagio.ESTAGIO_2;

const setores = Object.keys(rotuloSetor) as SetorViveiro[];

const rotuloDoCampo: Record<string, string> = {
  estagioNovo: "Etapa",
  tipoRecipiente: "Recipiente",
  setor: "Setor",
  identificacaoFina: "Identificação fina",
  qtdMudasVivas: "Mudas vivas",
  data: "Data",
  observacao: "Observação",
  colaboradorId: "Quem está registrando",
};

export function ModalTransicao({
  lote,
  colaboradores,
  aoFechar,
  aoConcluir,
  aoConflito,
}: Props) {
  const quantidadeAtual = lote.qtdMudasVivas ?? lote.qtdSementes;
  const contagemAtual = lote.qtdMudasVivas !== null ? "mudas vivas" : "sementes";
  const dataDoPlantio = lote.dataPlantio.slice(0, 10);
  const hoje = hojeLocal();

  const [formulario, setFormulario] = useState<FormularioDeTransicao>({
    tipoRecipiente: "",
    setor: "",
    identificacaoFina: "",
    qtdMudasVivas: "",
    data: hoje,
    observacao: "",
    colaboradorId: "",
  });
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  function mudarCampo(campo: keyof FormularioDeTransicao, valor: string) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  }

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();

    setErro(null);
    setSalvando(true);

    const dados: DadosDeTransicao = {
      estagioNovo: "ESTAGIO_2",
      tipoRecipiente: formulario.tipoRecipiente as "SACO" | "CANO",
      setor: formulario.setor as SetorViveiro,
      colaboradorId: formulario.colaboradorId,
      ...(formulario.identificacaoFina.trim()
        ? { identificacaoFina: formulario.identificacaoFina.trim() }
        : {}),
      ...(formulario.qtdMudasVivas.trim() !== ""
        ? { qtdMudasVivas: Number(formulario.qtdMudasVivas) }
        : {}),
      ...(formulario.data ? { data: formulario.data } : {}),
      ...(formulario.observacao.trim() ? { observacao: formulario.observacao.trim() } : {}),
    };

    try {
      const loteAtualizado = await registrarTransicao(lote.id, dados);
      aoConcluir(loteAtualizado);
    } catch (problema) {
      if (problema instanceof ErroDaApi && problema.status === 409) aoConflito?.();
      setErro(mensagemDeErro(problema));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal aberto titulo={`Avançar lote ${lote.tagUnica}`} aoFechar={aoFechar}>
      <form onSubmit={salvar} className="flex flex-col gap-5">
        <div>
          <p className="text-16 text-verdeEscuro">{lote.especie.nomeComum}</p>
          <p className="mt-1 text-14 text-cinza">
            {rotuloEstagio[lote.estagioAtual]} · {rotuloSetor[lote.setor]}
          </p>
          <p className="mt-1 text-14 text-cinza">
            {quantidadeAtual} {contagemAtual} · {rotuloRecipiente[lote.tipoRecipiente]}
          </p>
          {lote.identificacaoFina ? (
            <p className="mt-1 text-13 text-cinzaMeta">{lote.identificacaoFina}</p>
          ) : null}
        </div>

        <p className="rounded-campo bg-broto px-4 py-3 text-14 text-verdeEscuro">
          O lote vai para a Etapa 2 · Crescimento. O recipiente e o setor escolhidos passam a
          valer a partir desta transferência.
        </p>

        <Select
          id="tipoRecipiente"
          rotulo="Novo recipiente"
          valor={formulario.tipoRecipiente}
          aoMudar={(valor) => mudarCampo("tipoRecipiente", valor)}
          opcoes={recipientesDaEtapa2.map((recipiente: TipoRecipiente) => ({
            valor: recipiente,
            rotulo: rotuloRecipiente[recipiente],
          }))}
          obrigatorio
        />

        <Select
          id="setor"
          rotulo="Novo setor"
          valor={formulario.setor}
          aoMudar={(valor) => mudarCampo("setor", valor)}
          opcoes={setores.map((setor) => ({
            valor: setor,
            rotulo: rotuloSetor[setor],
          }))}
          obrigatorio
        />

        <Campo
          id="identificacaoFina"
          rotulo="Identificação fina"
          valor={formulario.identificacaoFina}
          aoMudar={(valor) => mudarCampo("identificacaoFina", valor)}
          ajuda="Opcional: fileira, canteiro, bancada ou outro detalhe do novo lugar."
        />

        <Campo
          id="qtdMudasVivas"
          rotulo="Mudas vivas"
          tipo="numero"
          valor={formulario.qtdMudasVivas}
          aoMudar={(valor) => mudarCampo("qtdMudasVivas", valor)}
          min="0"
          max={String(lote.qtdSementes)}
          passo="1"
          ajuda={`Opcional: contagem feita agora. O lote tem ${lote.qtdSementes} sementes plantadas.`}
        />

        <Campo
          id="dataDaTransicao"
          rotulo="Data da transferência"
          tipo="data"
          valor={formulario.data}
          aoMudar={(valor) => mudarCampo("data", valor)}
          obrigatorio
          min={dataDoPlantio}
          max={hoje}
          ajuda={`Entre ${formatarData(dataDoPlantio)} e hoje.`}
        />

        <Campo
          id="observacao"
          rotulo="Observação"
          valor={formulario.observacao}
          aoMudar={(valor) => mudarCampo("observacao", valor)}
          multilinha
          ajuda="Opcional: qualquer detalhe da transferência."
        />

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
          {salvando ? "Avançando..." : "Avançar para Etapa 2"}
        </Botao>
      </form>
    </Modal>
  );
}

/** Junta a mensagem da API com os detalhes campo a campo, quando houver. */
function mensagemDeErro(problema: unknown): string {
  if (!(problema instanceof ErroDaApi)) {
    return "Não consegui avançar o lote. Tente de novo.";
  }

  if (Array.isArray(problema.detalhes) && problema.detalhes.length > 0) {
    return (problema.detalhes as DetalheDeErro[])
      .map((detalhe) => `${rotuloDoCampo[detalhe.campo] ?? detalhe.campo}: ${detalhe.mensagem}`)
      .join(" · ");
  }

  return problema.message;
}
