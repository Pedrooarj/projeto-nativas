import type { ReactNode } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../lib/auth";
import {
  IconeAjustes,
  IconeCasa,
  IconeColunas,
  IconeFolha,
  IconePessoas,
  IconeSair,
  IconeSemente,
} from "../../componentes/ui/IconesSistema";

const itensDeNavegacao: { para: string; texto: string; fim: boolean; icone: ReactNode }[] = [
  { para: "/sistema", texto: "Visão geral", fim: true, icone: <IconeCasa /> },
  { para: "/sistema/coletas", texto: "Sementes", fim: false, icone: <IconeSemente /> },
  { para: "/sistema/lotes", texto: "Lotes", fim: false, icone: <IconeColunas /> },
  { para: "/sistema/especies", texto: "Espécies", fim: false, icone: <IconeFolha /> },
  { para: "/sistema/visitas", texto: "Visitas", fim: false, icone: <IconePessoas /> },
  { para: "/sistema/configuracoes", texto: "Ajustes", fim: false, icone: <IconeAjustes /> },
];

/**
 * Navegação inferior fixa no celular, sidebar de 236px a partir de 900px.
 * A sidebar é verde escura, como no protótipo: logo centralizado, itens com
 * ícone e o item ativo em bloco claro.
 */
export function LayoutSistema() {
  const { usuario, sair } = useAuth();

  return (
    <div className="area-sistema min-h-screen bg-areia sistema:flex">
      <aside className="hidden w-sidebar shrink-0 bg-verdeEscuro sistema:block">
        <div className="sticky top-0 flex h-screen flex-col justify-between px-4 py-7">
        <div>
          <div className="flex justify-center">
            <img
              src="/marca/logo-branco.svg"
              alt="Projeto Nativas"
              role="img"
              className="h-14 w-auto"
            />
          </div>

          <nav aria-label="Telas do sistema" className="mt-10 flex flex-col gap-1">
            {itensDeNavegacao.map((item) => (
              <NavLink
                key={item.para}
                to={item.para}
                end={item.fim}
                className={({ isActive }) =>
                  [
                    "flex min-h-toque items-center gap-3 rounded-botao px-4 text-15 transition-colors",
                    isActive
                      ? "bg-verdeClaro text-verdeTinta"
                      : "text-verdePalido hover:bg-areia/10 hover:text-areia",
                  ].join(" ")
                }
              >
                {item.icone}
                {item.texto}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-areia/15 pt-5 text-verdePalido">
          <div className="flex items-center gap-3 px-1">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-areia/15 font-mono text-13 uppercase text-areia"
            >
              {usuario?.email?.charAt(0) ?? "?"}
            </span>
            <div className="min-w-0">
              <p className="font-mono text-11 uppercase tracking-rotulo text-verdeClaro">
                {usuario?.papel}
              </p>
              <p className="truncate text-13 text-areia">{usuario?.email}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 px-1 font-mono text-12">
            <button
              type="button"
              onClick={sair}
              className="inline-flex min-h-[40px] items-center gap-2 text-areia underline-offset-4 hover:underline"
            >
              <IconeSair />
              Sair
            </button>
            <Link to="/" className="min-h-[40px] content-center text-areia underline underline-offset-4">
              Voltar ao portal
            </Link>
          </div>
        </div>
        </div>
      </aside>

      <div className="flex-1 pb-24 sistema:pb-0">
        <header className="flex items-center justify-between bg-verdeEscuro px-5 py-3 sistema:hidden">
          <img src="/marca/logo-branco.svg" alt="Projeto Nativas" role="img" className="h-9 w-auto" />
          <div className="flex items-center gap-4 font-mono text-12">
            <Link to="/" className="min-h-toque content-center text-areia underline underline-offset-4">
              Portal
            </Link>
            <button
              type="button"
              onClick={sair}
              className="inline-flex min-h-toque items-center gap-1 text-areia"
            >
              <IconeSair />
              Sair
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-conteudo px-5 py-6 sistema:px-10 sistema:py-10">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Telas do sistema"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-borda bg-white sistema:hidden"
      >
        {itensDeNavegacao.map((item) => (
          <NavLink
            key={item.para}
            to={item.para}
            end={item.fim}
            className={({ isActive }) =>
              [
                "flex min-h-toque flex-col items-center justify-center gap-1 px-1 py-2 text-center font-mono text-[10px] uppercase tracking-rotulo",
                isActive ? "text-verdeEscuro" : "text-cinza",
              ].join(" ")
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={[
                    "flex h-7 w-11 items-center justify-center rounded-full",
                    isActive ? "bg-verdeClaro text-verdeTinta" : "",
                  ].join(" ")}
                >
                  {item.icone}
                </span>
                {item.texto}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
