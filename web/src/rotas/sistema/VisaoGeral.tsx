import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { buscarMetricas, ErroDaApi, type Metricas } from "../../lib/api";
import { useAuth } from "../../lib/auth";

export function VisaoGeral() {
  const { usuario } = useAuth();
  const [metricas, setMetricas] = useState<Metricas | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    buscarMetricas()
      .then(setMetricas)
      .catch((problema: ErroDaApi) => setErro(problema.message));
  }, []);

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
