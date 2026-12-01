import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  buscarEspeciePublica,
  ErroDaApi,
  listarEspeciesPublicas,
  type EspecieDoAcervo,
  type EspeciePublicaDados,
} from "../../lib/api";
import { CabecalhoPublico } from "../../componentes/publico/CabecalhoPublico";
import { RodapePublico } from "../../componentes/publico/RodapePublico";
import { IconeFoto } from "../../componentes/publico/Icones";

const NOME_TRATAMENTO: Record<string, string> = {
  ESCARIFICACAO: "Escarificação (desgaste da casca da semente)",
  EMBEBICAO: "Embebição em água",
  N: "Sem tratamento",
};

const NAO_INFORMADO = "não informado";

/** A API manda a taxa como fração (0,78); a tela mostra porcentagem (78,6%). */
function formatarTaxa(taxa: number) {
  return `${(taxa * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
}

export function EspeciePublica() {
  const { id } = useParams();

  const [dados, setDados] = useState<EspeciePublicaDados | null>(null);
  const [lista, setLista] = useState<EspecieDoAcervo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    let ativo = true;
    setCarregando(true);
    setErro(null);

    buscarEspeciePublica(id)
      .then((resposta) => {
        if (ativo) setDados(resposta);
      })
      .catch((problema: ErroDaApi) => {
        if (ativo) setErro(problema.message);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [id]);

  // A lista do acervo serve só para os links de espécie anterior e próxima.
  useEffect(() => {
    listarEspeciesPublicas()
      .then(setLista)
      .catch(() => setLista([]));
  }, []);

  const posicao = lista.findIndex((especie) => especie.id === id);
  const anterior = posicao > 0 ? lista[posicao - 1] : null;
  const proxima = posicao >= 0 && posicao < lista.length - 1 ? lista[posicao + 1] : null;

  const metricas = [
    { rotulo: "Coletas realizadas", valor: dados?.numeros.coletas },
    { rotulo: "Sementes coletadas", valor: dados?.numeros.sementesColetadas },
    { rotulo: "Mudas produzidas", valor: dados?.numeros.mudasProduzidas },
    { rotulo: "Plantios definitivos", valor: dados?.numeros.plantiosDefinitivos },
  ];

  const ficha = [
    { rotulo: "Família", valor: dados?.familia },
    { rotulo: "Porte", valor: dados?.porte },
    { rotulo: "Floração", valor: dados?.epocaFloracao },
    { rotulo: "Frutificação", valor: dados?.epocaFrutificacao },
  ];

  const fotos = dados ? [dados.fotoPrincipalUrl, ...dados.galeria].filter((url): url is string => !!url) : [];

  return (
    <div className="min-h-screen overflow-x-hidden bg-areia">
      <CabecalhoPublico ativa="acervo" voltar={{ para: "/acervo", texto: "Voltar ao acervo" }} />

      <main>
        <section className="mx-auto max-w-conteudo px-5 pb-12 pt-10 sistema:pt-14">
          <nav aria-label="Trilha" className="rotulo-portal text-madeira">
            <Link to="/acervo" className="hover:underline">
              Acervo
            </Link>{" "}
            / {dados?.familia ?? "..."}
          </nav>

          {carregando ? (
            <p className="mt-6 text-16 text-cinza">Carregando espécie...</p>
          ) : erro ? (
            <p className="mt-6 rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">
              Não consegui carregar esta espécie agora: {erro}
            </p>
          ) : dados ? (
            <>
              <h1 className="mt-4 break-words text-[clamp(44px,8vw,104px)] font-extrabold leading-[0.95] tracking-tituloForte">
                {dados.nomeComum}
              </h1>
              <p className="mt-3 text-[clamp(18px,2vw,24px)] italic text-tintaCard">{dados.nomeCientifico}</p>
            </>
          ) : null}

          {/* Galeria: foto principal grande e até quatro miniaturas. Sem foto, placeholder. */}
          <div className="mt-10 grid gap-3 sistema:grid-cols-[1.9fr_1fr]">
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-cartao bg-areiaEscura text-placeholder">
              {fotos[0] ? (
                <img src={fotos[0]} alt={dados?.nomeComum ?? ""} className="h-full w-full object-cover" />
              ) : (
                <span className="flex flex-col items-center gap-2 text-14">
                  <IconeFoto className="h-8 w-8" />
                  Foto ainda não enviada
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-3 sistema:grid-cols-2 sistema:grid-rows-2">
              {[1, 2, 3, 4].map((indice) => (
                <div
                  key={indice}
                  className="flex aspect-square items-center justify-center overflow-hidden rounded-cartao bg-areiaEscura text-placeholder sistema:aspect-auto"
                >
                  {fotos[indice] ? (
                    <img src={fotos[indice]} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <IconeFoto />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-conteudo px-5 py-12">
          <div className="grid gap-8 sistema:grid-cols-2 sistema:gap-16">
            <div>
              <p className="rotulo-portal text-madeira">Informações botânicas</p>
              <h2 className="mt-4 text-titulo leading-[1.08]">
                Sobre a <span className="destaque">espécie</span>
              </h2>
              <p className="mt-5 max-w-[56ch] text-17 text-tintaCard">
                {dados?.descricao || "Descrição ainda não informada pela coordenação."}
              </p>
              {dados && dados.usos.length > 0 ? (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {dados.usos.map((uso) => (
                    <li key={uso} className="rounded-full border border-bordaForte bg-white px-3 py-1 text-14 text-tintaCard">
                      {uso}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <dl className="self-start rounded-cartao border border-borda bg-white px-5">
              {ficha.map((item, indice) => (
                <div
                  key={item.rotulo}
                  className={`flex items-center justify-between gap-4 py-4 ${indice > 0 ? "border-t border-borda" : ""}`}
                >
                  <dt className="font-mono text-12 uppercase tracking-rotulo text-madeira">{item.rotulo}</dt>
                  <dd className={`text-right text-15 ${item.valor ? "text-tinta" : "text-cinzaMeta"}`}>
                    {item.valor || NAO_INFORMADO}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="relative overflow-hidden bg-verdeEscuro">
          <div className="mx-auto max-w-conteudo px-5 py-16 sistema:py-20">
            <p className="rotulo-portal text-verdeClaro">Registros do viveiro</p>
            <h2 className="mt-4 text-titulo leading-[1.08] text-areia">O que o projeto já fez com esta espécie</h2>
            <p className="mt-4 flex items-center gap-2 font-mono text-12 text-verdePalido">
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-verdeClaro" />
              dados reais, calculados a partir dos lotes registrados
            </p>

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sistema:grid-cols-4">
              {metricas.map((metrica) => (
                <div key={metrica.rotulo} className="flex flex-col border-t border-verdeClaro/40 pt-5">
                  <dd className="order-1 font-display text-[40px] font-extrabold leading-none tracking-tituloForte text-verdeClaro sistema:text-[60px]">
                    {metrica.valor === undefined ? "..." : metrica.valor.toLocaleString("pt-BR")}
                  </dd>
                  <dt className="order-2 mt-3 text-15 text-areia">{metrica.rotulo}</dt>
                </div>
              ))}
            </dl>

            {dados ? (
              <div className="mt-12 grid gap-8 sistema:grid-cols-2">
                <div>
                  <p className="rotulo-portal text-verdeClaro">Germinação observada</p>
                  {dados.numeros.germinacao.taxa === null || dados.numeros.germinacao.lotesConsiderados === 0 ? (
                    <p className="mt-3 text-16 text-verdePalido">Ainda não há lotes desta espécie para calcular a taxa.</p>
                  ) : (
                    <p className="mt-3 text-16 text-verdePalido">
                      <span className="font-display text-30 text-areia">{formatarTaxa(dados.numeros.germinacao.taxa)}</span>{" "}
                      média de {dados.numeros.germinacao.lotesConsiderados}{" "}
                      {dados.numeros.germinacao.lotesConsiderados === 1 ? "lote" : "lotes"}
                    </p>
                  )}
                </div>

                <div>
                  <p className="rotulo-portal text-verdeClaro">Tratamentos de sementes aplicados</p>
                  {dados.numeros.tratamentos.length === 0 ? (
                    <p className="mt-3 text-16 text-verdePalido">Nenhum tratamento registrado.</p>
                  ) : (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {dados.numeros.tratamentos.map((item) => (
                        <li
                          key={item.tratamento}
                          className="rounded-campo border border-verdeClaro/40 bg-verdeTinta/30 px-3 py-1 text-14 text-areia"
                        >
                          {NOME_TRATAMENTO[item.tratamento] ?? item.tratamento} · {item.lotes}{" "}
                          {item.lotes === 1 ? "lote" : "lotes"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <nav aria-label="Outras espécies" className="mx-auto max-w-conteudo px-5 py-14">
          <ul className="grid gap-3 sistema:grid-cols-3">
            <li>
              {anterior ? (
                <Link
                  to={`/acervo/${anterior.id}`}
                  className="block h-full rounded-cartao border border-borda bg-white p-5 hover:border-verde"
                >
                  <span className="rotulo-portal text-madeira">&larr; Espécie anterior</span>
                  <span className="mt-2 block font-display text-24 tracking-titulo text-verdeEscuro">{anterior.nomeComum}</span>
                  <span className="block text-14 italic text-cinza">{anterior.nomeCientifico}</span>
                </Link>
              ) : null}
            </li>
            <li>
              <Link
                to="/acervo"
                className="flex h-full min-h-[96px] items-center justify-center rounded-cartao bg-verde p-5 text-16 text-verdeTinta hover:bg-verdeHover"
              >
                Voltar ao acervo
              </Link>
            </li>
            <li>
              {proxima ? (
                <Link
                  to={`/acervo/${proxima.id}`}
                  className="block h-full rounded-cartao border border-borda bg-white p-5 text-right hover:border-verde"
                >
                  <span className="rotulo-portal text-madeira">Próxima espécie &rarr;</span>
                  <span className="mt-2 block font-display text-24 tracking-titulo text-verdeEscuro">{proxima.nomeComum}</span>
                  <span className="block text-14 italic text-cinza">{proxima.nomeCientifico}</span>
                </Link>
              ) : null}
            </li>
          </ul>
        </nav>
      </main>

      <RodapePublico />
    </div>
  );
}
