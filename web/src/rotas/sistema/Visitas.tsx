import { useEffect, useState } from "react";
import { Botao } from "../../componentes/ui/Botao";
import { Campo } from "../../componentes/ui/Campo";
import { Modal } from "../../componentes/ui/Modal";
import { Tabela, type Coluna } from "../../componentes/ui/Tabela";
import { Toast } from "../../componentes/ui/Toast";
import {
  criarVisita,
  ErroDaApi,
  listarColaboradores,
  listarVisitas,
  type Colaborador,
  type DadosDeVisita,
  type Visita,
} from "../../lib/api";

/**
 * Registro das visitas recebidas no viveiro. O contador de visitas do portal
 * sobe a partir destes registros (a API cuida disso).
 */

type FormularioDeVisita = {
  data: string;
  instituicao: string;
  numeroPessoas: string;
  observacao: string;
  colaboradorId: string;
};

const formularioVazio: FormularioDeVisita = {
  data: "",
  instituicao: "",
  numeroPessoas: "",
  observacao: "",
  colaboradorId: "",
};

const estiloDoCampoNativo =
  "mt-2 min-h-toque w-full rounded-campo border border-bordaForte bg-white px-4 text-16 text-tintaCard";

export function Visitas() {
  const [visitas, setVisitas] = useState<Visita[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroDaLista, setErroDaLista] = useState<string | null>(null);

  const [modalAberto, setModalAberto] = useState(false);
  const [formulario, setFormulario] = useState<FormularioDeVisita>(formularioVazio);
  const [erroDoFormulario, setErroDoFormulario] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const [aviso, setAviso] = useState<string | null>(null);

  // Busca visitas e colaboradores uma vez, quando a tela abre.
  useEffect(() => {
    let ativo = true;

    Promise.all([listarVisitas(), listarColaboradores()])
      .then(([listaDeVisitas, listaDeColaboradores]) => {
        if (!ativo) return;
        setVisitas(listaDeVisitas);
        setColaboradores(listaDeColaboradores);
      })
      .catch((problema: ErroDaApi) => {
        if (ativo) setErroDaLista(problema.message);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  function abrirNova() {
    setFormulario(formularioVazio);
    setErroDoFormulario(null);
    setModalAberto(true);
  }

  function mudarCampo(campo: keyof FormularioDeVisita, valor: string) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  }

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setErroDoFormulario(null);
    setSalvando(true);

    const dados: DadosDeVisita = {
      instituicao: formulario.instituicao.trim(),
      numeroPessoas: Number(formulario.numeroPessoas),
      colaboradorId: formulario.colaboradorId,
      ...(formulario.data ? { data: formulario.data } : {}),
      ...(formulario.observacao.trim() ? { observacao: formulario.observacao.trim() } : {}),
    };

    try {
      await criarVisita(dados);
      setModalAberto(false);
      setAviso(`Visita de ${dados.instituicao} registrada.`);
      setVisitas(await listarVisitas());
    } catch (problema) {
      setErroDoFormulario(mensagemDeErro(problema));
    } finally {
      setSalvando(false);
    }
  }

  const colunas: Coluna<Visita>[] = [
    {
      chave: "data",
      titulo: "Data",
      renderizar: (visita) => <span className="text-15">{formatarData(visita.data)}</span>,
    },
    {
      chave: "instituicao",
      titulo: "Instituição",
      renderizar: (visita) => (
        <span className="text-16 text-verdeEscuro">{visita.instituicao}</span>
      ),
    },
    {
      chave: "pessoas",
      titulo: "Pessoas",
      renderizar: (visita) => <span className="text-15">{visita.numeroPessoas}</span>,
    },
    {
      chave: "observacao",
      titulo: "Observação",
      renderizar: (visita) => (
        <span className="text-14 text-cinza">{visita.observacao ?? "—"}</span>
      ),
    },
    {
        chave: "colaborador",
        titulo: "Registrado por",
        renderizar: (visita) => <span className="text-15">{visita.colaborador.nome}</span>
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="rotulo">Visitas ao viveiro</p>
          <h1 className="mt-2 text-32 text-tinta sistema:text-[40px]">Visitas</h1>
          <p className="mt-2 max-w-[60ch] text-15 text-cinza">
            Registro das visitas recebidas no viveiro. Cada registro entra no contador de visitas
            do portal.
          </p>
        </div>

        <Botao onClick={abrirNova}>Registrar visita</Botao>
      </div>

      {erroDaLista ? (
        <p className="mt-6 rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">
          {erroDaLista}
        </p>
      ) : null}

      <div className="mt-8">
        {carregando ? (
          <p className="text-15 text-cinza">Carregando visitas...</p>
        ) : (
          <Tabela
            colunas={colunas}
            linhas={visitas}
            chaveDaLinha={(visita) => visita.id}
            vazio="Nenhuma visita registrada ainda."
          />
        )}
      </div>

      <Modal aberto={modalAberto} titulo="Registrar visita" aoFechar={() => setModalAberto(false)}>
        <form onSubmit={salvar} className="flex flex-col gap-5">
          <div>
            <label htmlFor="data" className="rotulo">
              Data
            </label>
            <input
              id="data"
              type="date"
              value={formulario.data}
              onChange={(evento) => mudarCampo("data", evento.target.value)}
              className={estiloDoCampoNativo}
            />
            <p className="mt-1 text-14 text-cinzaMeta">Se ficar vazia, vale a data de hoje.</p>
          </div>

          <Campo
            id="instituicao"
            rotulo="Instituição"
            valor={formulario.instituicao}
            aoMudar={(valor) => mudarCampo("instituicao", valor)}
            obrigatorio
          />

          <div>
            <label htmlFor="numeroPessoas" className="rotulo">
              Número de pessoas
            </label>
            <input
              id="numeroPessoas"
              type="number"
              min={1}
              required
              value={formulario.numeroPessoas}
              onChange={(evento) => mudarCampo("numeroPessoas", evento.target.value)}
              className={estiloDoCampoNativo}
            />
          </div>

          <div>
            <label htmlFor="colaboradorId" className="rotulo">
              Quem está registrando
            </label>
            <select
              id="colaboradorId"
              required
              value={formulario.colaboradorId}
              onChange={(evento) => mudarCampo("colaboradorId", evento.target.value)}
              className={estiloDoCampoNativo}
            >
              <option value="">Selecione</option>
              {colaboradores.map((colaborador) => (
                <option key={colaborador.id} value={colaborador.id}>
                  {colaborador.nome}
                </option>
              ))}
            </select>
          </div>

          <Campo
            id="observacao"
            rotulo="Observação"
            valor={formulario.observacao}
            aoMudar={(valor) => mudarCampo("observacao", valor)}
            multilinha
          />

          {erroDoFormulario ? (
            <p className="rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">
              {erroDoFormulario}
            </p>
          ) : null}

          <Botao type="submit" larguraTotal desabilitado={salvando}>
            {salvando ? "Salvando..." : "Registrar visita"}
          </Botao>
        </form>
      </Modal>

      {aviso ? <Toast mensagem={aviso} aoFechar={() => setAviso(null)} /> : null}
    </div>
  );
}

/** A API manda a data em ISO e à meia-noite UTC; sem `timeZone: "UTC"` o dia sairia errado no Brasil. */
function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { timeZone: "UTC" });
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