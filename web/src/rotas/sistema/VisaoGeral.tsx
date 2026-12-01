import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { buscarMetricas, ErroDaApi, listarColetas, type Coleta, type Metricas } from "../../lib/api";
import { formatarData } from "../../lib/datas";
import { useAuth } from "../../lib/auth";

export function VisaoGeral() {
  const { usuario } = useAuth();
  const [metricas, setMetricas] = useState<Metricas | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [coletas, setColetas] = useState<Coleta[]>([]);

  useEffect(() => {
    buscarMetricas()
      .then(setMetricas)
      .catch((problema: ErroDaApi) => setErro(problema.message));
    listarColetas()
      .then(setColetas)
      .catch(() => setColetas([]));
  }, []);

  const ultimasColetas = [...coletas]
    .sort((a, b) => b.dataColeta.localeCompare(a.dataColeta))
    .slice(0, 5);

  const indicadores = [
    { rotulo: "Mudas no viveiro", valor: metricas?.mudasNoViveiro, nota: "vivas nos lotes em andamento" },
    { rotulo: "Plantios definitivos", valor: metricas?.plantiosDefinitivos, nota: "lotes que chegaram ao local final" },
    { rotulo: "Sementes coletadas", valor: metricas?.sementesColetadas, nota: "somando todas as coletas" },
    { rotulo: "Visitas recebidas", valor: metricas?.visitasRecebidas, nota: "visitas registradas no sistema" },
  ];

  const atalhos = [
    { para: "/sistema/coletas", texto: "Registrar coleta" },
    { para: "/sistema/lotes", texto: "Ver o quadro de lotes" },
    { para: "/sistema/visitas", texto: "Registrar visita" },
  ];

  return (
    <div>
      <p className="rotulo">{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      <h1 className="mt-2 text-32 text-tinta sistema:text-[40px]">Visão geral</h1>
      <p className="mt-2 text-15 text-cinza">
        Bem-vindo, {usuario?.email}. Estes são os mesmos números que aparecem no portal.
      </p>

      {erro ? (
        <p className="mt-6 rounded-campo bg-madeiraTint px-4 py-3 text-15 text-madeira">{erro}</p>
      ) : null}

      <dl className="mt-8 grid grid-cols-2 gap-4 sistema:grid-cols-4">
        {indicadores.map((indicador) => (
          <div key={indicador.rotulo} className="flex flex-col rounded-cartao border border-borda bg-white p-5">
            <dt className="rotulo">{indicador.rotulo}</dt>
            <dd className="mt-3 font-display text-[34px] font-extrabold leading-none tracking-tituloForte text-verdeEscuro sistema:text-[40px]">
              {indicador.valor === undefined ? "..." : indicador.valor.toLocaleString("pt-BR")}
            </dd>
            <dd className="mt-2 text-13 text-cinza">{indicador.nota}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-24 text-tinta">Últimos registros</h2>
        <Link
          to="/sistema/coletas"
          className="inline-flex min-h-toque items-center rounded-botao bg-verde px-5 text-16 font-semibold text-verdeTinta hover:bg-verdeHover"
        >
          + Registrar coleta
        </Link>
      </div>
      {ultimasColetas.length === 0 ? (
        <p className="mt-4 rounded-cartao border border-dashed border-bordaForte bg-white px-4 py-5 text-14 text-cinza">
          Nenhuma coleta registrada ainda.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col overflow-hidden rounded-cartao border border-borda bg-white">
          {ultimasColetas.map((coleta) => (
            <li key={coleta.id} className="flex flex-wrap items-center gap-4 border-b border-borda px-5 py-4 last:border-b-0">
              <span className="rounded-campo bg-broto px-3 py-1 font-mono text-13 text-verdeEscuro">coleta</span>
              <span className="flex-1 text-15 text-tinta">
                {coleta.qtdSementes} sementes de {coleta.especie.nomeComum}
              </span>
              <span className="font-mono text-12 text-cinzaMeta">{formatarData(coleta.dataColeta)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 text-18">Atalhos</h2>
      <ul className="mt-4 grid gap-3 sistema:grid-cols-3">
        {atalhos.map((atalho) => (
          <li key={atalho.para}>
            <Link
              to={atalho.para}
              className="flex min-h-toque items-center justify-between rounded-cartao border border-borda bg-white px-5 py-4 text-16 text-verdeEscuro hover:border-verde"
            >
              {atalho.texto}
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
