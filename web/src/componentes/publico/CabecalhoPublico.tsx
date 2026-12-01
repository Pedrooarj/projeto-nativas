import { useState } from "react";
import { Link } from "react-router-dom";
import { IconeEntrar } from "./Icones";

/**
 * Cabeçalho de todas as páginas públicas (portal, acervo e página da espécie),
 * igual ao do protótipo: logo, as âncoras do portal, o botão "Acervo de
 * espécies" (ou o link de volta, quando houver) e "Entrar".
 */
const ancoras = [
  { id: "sobre", texto: "Sobre" },
  { id: "acoes", texto: "Ações" },
  { id: "contadores", texto: "Números" },
  { id: "acervo", texto: "Acervo" },
  { id: "mapa", texto: "Mapa" },
  { id: "parceiros", texto: "Parceiros" },
];

type Props = {
  /** Âncora destacada na navegação (ex.: "acervo"). */
  ativa?: string;
  /** Link de volta mostrado à direita no lugar do botão "Acervo de espécies". */
  voltar?: { para: string; texto: string };
};

export function CabecalhoPublico({ ativa, voltar }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-borda bg-areia/95 backdrop-blur">
      <div className="mx-auto flex max-w-conteudo items-center justify-between gap-4 px-5 py-3">
        <Link to="/" className="flex shrink-0 items-center">
          <img src="/marca/logo-verde.svg" alt="Projeto Nativas" role="img" className="h-12 w-auto" />
        </Link>

        <nav aria-label="Seções do portal" className="hidden items-center gap-6 sistema:flex">
          {ancoras.map((ancora) => (
            <a
              key={ancora.id}
              href={`/#${ancora.id}`}
              aria-current={ativa === ancora.id ? "page" : undefined}
              className={
                ativa === ancora.id
                  ? "border-b-2 border-verde pb-0.5 text-15 text-verdeEscuro"
                  : "text-15 text-verdeEscuro hover:underline"
              }
            >
              {ancora.texto}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {voltar ? (
            <Link to={voltar.para} className="hidden text-15 text-verdeEscuro hover:underline sistema:inline">
              &larr; {voltar.texto}
            </Link>
          ) : (
            <Link
              to="/acervo"
              className="hidden min-h-[44px] items-center rounded-botao bg-verde px-4 text-15 text-verdeTinta hover:bg-verdeHover sm:inline-flex"
            >
              Acervo de espécies
            </Link>
          )}
          <Link
            to="/sistema"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-botao border border-verdeEscuro px-4 text-15 text-verdeEscuro hover:bg-areiaEscura"
          >
            <IconeEntrar />
            Entrar
          </Link>
          <button
            type="button"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="menu-publico"
            onClick={() => setMenuAberto(!menuAberto)}
            className="min-h-toque min-w-toque rounded-botao border border-bordaForte text-verdeEscuro sistema:hidden"
          >
            ≡
          </button>
        </div>
      </div>

      {menuAberto && (
        <nav id="menu-publico" aria-label="Seções do portal" className="bg-verdeTinta px-5 py-4 sistema:hidden">
          <ul className="mx-auto flex max-w-conteudo flex-col">
            {voltar ? (
              <li>
                <Link to={voltar.para} className="block py-3 text-16 text-areia hover:underline">
                  &larr; {voltar.texto}
                </Link>
              </li>
            ) : (
              <li>
                <Link to="/acervo" className="block py-3 text-16 text-verdeClaro hover:underline">
                  Acervo de espécies
                </Link>
              </li>
            )}
            {ancoras.map((ancora) => (
              <li key={ancora.id}>
                <a
                  href={`/#${ancora.id}`}
                  onClick={() => setMenuAberto(false)}
                  className="block py-3 text-16 text-areia hover:underline"
                >
                  {ancora.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
