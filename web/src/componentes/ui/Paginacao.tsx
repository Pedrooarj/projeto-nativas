import { useEffect, useState } from "react";

/**
 * Paginação no cliente: a API devolve a lista inteira e a tela mostra uma fatia.
 * Quando a lista muda de tamanho (filtro novo), volta para a página 1.
 */
export function usePaginacao<T>(lista: T[], porPagina: number, chaveDoFiltro = "") {
  const [pagina, setPagina] = useState(1);
  const totalDePaginas = Math.max(1, Math.ceil(lista.length / porPagina));

  useEffect(() => {
    setPagina(1);
  }, [lista.length, chaveDoFiltro]);

  const paginaAtual = Math.min(pagina, totalDePaginas);
  const inicio = (paginaAtual - 1) * porPagina;
  const itens = lista.slice(inicio, inicio + porPagina);

  return { itens, pagina: paginaAtual, totalDePaginas, irPara: setPagina };
}

type Props = {
  pagina: number;
  totalDePaginas: number;
  irPara: (pagina: number) => void;
};

const estiloDoBotao =
  "min-h-toque rounded-campo border border-bordaForte bg-white px-4 font-mono text-12 uppercase tracking-rotulo text-verdeEscuro hover:border-verdeEscuro disabled:cursor-not-allowed disabled:opacity-40";

export function Paginacao({ pagina, totalDePaginas, irPara }: Props) {
  if (totalDePaginas <= 1) return null;

  return (
    <nav aria-label="Paginação" className="mt-6 flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={() => irPara(pagina - 1)}
        disabled={pagina <= 1}
        className={estiloDoBotao}
      >
        Anterior
      </button>
      <p className="font-mono text-12 uppercase tracking-rotulo text-cinza" aria-live="polite">
        Página {pagina} de {totalDePaginas}
      </p>
      <button
        type="button"
        onClick={() => irPara(pagina + 1)}
        disabled={pagina >= totalDePaginas}
        className={estiloDoBotao}
      >
        Próxima
      </button>
    </nav>
  );
}

/** Contagem de resultados no padrão de rótulo do sistema. */
export function ContagemDeResultados({ total }: { total: number }) {
  return (
    <p className="rotulo" aria-live="polite">
      {total === 1 ? "1 resultado" : `${total} resultados`}
    </p>
  );
}
