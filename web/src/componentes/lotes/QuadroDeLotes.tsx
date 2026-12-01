import { useRef, useState } from "react";
import { Badge } from "../ui/Badge";
import { Botao } from "../ui/Botao";
import { Card } from "../ui/Card";
import { formatarData } from "../../lib/datas";
import { rotuloRecipiente, rotuloSetor, rotuloTipoDestino } from "../../lib/dominio";
import type { LoteDoQuadro, QuadroDeLotes as Quadro } from "../../lib/api";

/**
 * Quadro do viveiro em três colunas (RN-03).
 *
 * No celular as colunas ficam lado a lado com rolagem horizontal e snap; a
 * partir de 900px viram três colunas fixas. A movimentação é sempre por botão,
 * nunca por arrastar e soltar.
 */

type Props = {
  quadro: Quadro;
  aoAvancar: (lote: LoteDoQuadro) => void;
  aoRegistrarDestino?: (lote: LoteDoQuadro) => void;
};

export function QuadroDeLotes({ quadro, aoAvancar, aoRegistrarDestino }: Props) {
  const rolagem = useRef<HTMLDivElement>(null);
  const [colunaAtiva, setColunaAtiva] = useState(0);

  const colunas = [
    {
      chave: "etapa1",
      titulo: "Etapa 1",
      descricao: "Plantio inicial",
      lotes: quadro.etapa1,
    },
    {
      chave: "etapa2",
      titulo: "Etapa 2",
      descricao: "Crescimento",
      lotes: quadro.etapa2,
    },
    {
      chave: "destinoFinal",
      titulo: "Destino final",
      descricao: "Ciclo encerrado",
      lotes: quadro.destinoFinal,
    },
  ];

  function atualizarIndicador() {
    const container = rolagem.current;
    if (!container) return;

    const centroDaTela = container.getBoundingClientRect().left + container.clientWidth / 2;
    const colunasNaTela = Array.from(container.querySelectorAll<HTMLElement>("[data-coluna]"));

    let indiceAtivo = 0;
    let menorDistancia = Number.POSITIVE_INFINITY;

    colunasNaTela.forEach((coluna, indice) => {
      const retangulo = coluna.getBoundingClientRect();
      const centroDaColuna = retangulo.left + retangulo.width / 2;
      const distancia = Math.abs(centroDaColuna - centroDaTela);

      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        indiceAtivo = indice;
      }
    });

    setColunaAtiva(indiceAtivo);
  }

  return (
    <div>
      <div
        ref={rolagem}
        onScroll={atualizarIndicador}
        role="region"
        aria-label="Quadro de lotes. Deslize para o lado para ver as outras colunas."
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sistema:mx-0 sistema:grid sistema:grid-cols-3 sistema:overflow-visible sistema:px-0"
      >
        {colunas.map((coluna) => {
          const final = coluna.chave === "destinoFinal";
          return (
          <section
            key={coluna.chave}
            data-coluna
            aria-labelledby={`coluna-${coluna.chave}`}
            className={[
              "w-[86%] shrink-0 snap-start rounded-folha p-4 sistema:w-auto",
              final ? "bg-azulTint" : "bg-areiaColuna",
            ].join(" ")}
          >
            <header className="flex items-start justify-between gap-2">
              <div>
                <p className={["font-mono text-11 uppercase tracking-rotulo", final ? "text-azul" : "text-madeira"].join(" ")}>
                  {coluna.titulo}
                </p>
                <h3 id={`coluna-${coluna.chave}`} className={["mt-1 text-18", final ? "text-azul" : "text-tinta"].join(" ")}>
                  {coluna.descricao}
                </h3>
              </div>
              <span className="rounded-full bg-white px-3 py-1 font-mono text-13 text-tinta">
                {coluna.lotes.length}
              </span>
            </header>

            <ul className="mt-4 flex flex-col gap-3">
              {coluna.lotes.length === 0 ? (
                <li className="rounded-cartao border border-dashed border-bordaForte bg-white px-4 py-5 text-14 text-cinza">
                  Nenhum lote nesta etapa.
                </li>
              ) : (
                coluna.lotes.map((lote) => (
                  <li key={lote.id}>
                    <CartaoDoLote
                      lote={lote}
                      aoAvancar={lote.estagioAtual === "ESTAGIO_1" ? () => aoAvancar(lote) : undefined}
                      aoRegistrarDestino={
                        lote.estagioAtual !== "FINALIZADO" && aoRegistrarDestino
                          ? () => aoRegistrarDestino(lote)
                          : undefined
                      }
                    />
                  </li>
                ))
              )}
            </ul>
          </section>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-center gap-2 sistema:hidden" aria-hidden="true">
        {colunas.map((coluna, indice) => (
          <span
            key={coluna.chave}
            className={`h-2 w-2 rounded-full ${
              indice === colunaAtiva ? "bg-verdeEscuro" : "bg-bordaForte"
            }`}
          />
        ))}
      </div>
      <p className="mt-2 text-center text-13 text-cinza sistema:hidden">
        Deslize para o lado para ver as outras colunas.
      </p>
    </div>
  );
}

function CartaoDoLote({
  lote,
  aoAvancar,
  aoRegistrarDestino,
}: {
  lote: LoteDoQuadro;
  aoAvancar?: () => void;
  aoRegistrarDestino?: () => void;
}) {
  const quantidade = lote.qtdMudasVivas ?? lote.qtdSementes;
  const contagem = lote.qtdMudasVivas !== null ? "mudas vivas" : "sementes";
  const destino = lote.destino;

  return (
    <Card className="flex h-full flex-col justify-between gap-4">
      <div>
        <p
          className={[
            "inline-block rounded-campo px-3 py-1 font-mono text-15",
            destino ? "bg-azulTint text-azul" : "bg-broto text-verdeEscuro",
          ].join(" ")}
        >
          {lote.tagUnica}
        </p>
        <p className="mt-3 font-display text-18 tracking-titulo text-tinta">{lote.especie.nomeComum}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="chip">{rotuloRecipiente[lote.tipoRecipiente]}</span>
          <span className="chip">{rotuloSetor[lote.setor]}</span>
          {lote.identificacaoFina ? <span className="chip">{lote.identificacaoFina}</span> : null}
        </div>
        <p className="mt-3 text-13 text-cinza">
          <span className="font-mono text-17 text-tinta">{quantidade}</span> {contagem}
        </p>

        {destino ? (
          <div className="mt-3 border-t border-borda pt-3">
            <Badge cor="cinza">{rotuloTipoDestino[destino.tipo]}</Badge>
            <p className="mt-2 text-13 text-cinza">
              {formatarData(destino.data)} · {destino.quantidade} mudas
            </p>
          </div>
        ) : null}
      </div>

      {aoAvancar || aoRegistrarDestino ? (
        <div className="flex flex-col gap-2">
          {aoAvancar ? (
            <Botao larguraTotal onClick={aoAvancar}>
              Avançar para Etapa 2 →
            </Botao>
          ) : null}
          {aoRegistrarDestino ? (
            <Botao variante={aoAvancar ? "secundario" : "primario"} larguraTotal onClick={aoRegistrarDestino}>
              Registrar destino
            </Botao>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
