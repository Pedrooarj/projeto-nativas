import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Botão com ícone de filtro que abre um painel com os filtros da tela.
 * Só a busca fica exposta; o resto mora aqui dentro. Fecha ao clicar fora ou com Esc.
 */
export function BotaoFiltros({ ativos, children }: { ativos: number; children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const aoClicarFora = (evento: MouseEvent) => {
      if (caixa.current && !caixa.current.contains(evento.target as Node)) setAberto(false);
    };
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setAberto(false);
    };
    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        aria-expanded={aberto}
        aria-label={ativos > 0 ? `Filtros (${ativos} ativos)` : "Filtros"}
        onClick={() => setAberto((atual) => !atual)}
        className={[
          "inline-flex h-12 items-center gap-2 rounded-campo border bg-white px-4 text-15 text-verdeEscuro transition-colors hover:border-verde",
          aberto || ativos > 0 ? "border-verde" : "border-bordaForte",
        ].join(" ")}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 5h18l-7 8v6l-4 2v-8L3 5z" />
        </svg>
        <span>Filtros</span>
        {ativos > 0 ? (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-verde px-1.5 text-12 font-semibold text-verdeTinta">
            {ativos}
          </span>
        ) : null}
      </button>

      {aberto ? (
        <div className="absolute right-0 z-30 mt-2 flex w-[min(320px,calc(100vw-40px))] flex-col gap-4 rounded-cartao border border-borda bg-white p-5 shadow-[0_12px_32px_rgba(27,36,16,0.14)]">
          {children}
        </div>
      ) : null}
    </div>
  );
}
