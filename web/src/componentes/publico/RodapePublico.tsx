import type { ReactNode } from "react";
import { Link } from "react-router-dom";

const SITE_UFRN = "https://ufrn.br/";
const SITE_CERES = "https://www.ceres.ufrn.br/";

/** Link externo que abre em nova aba. */
export function LinkExterno({
  href,
  children,
  className = "underline decoration-1 underline-offset-2 hover:decoration-2",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

export const linkUfrn = SITE_UFRN;
export const linkCeres = SITE_CERES;

/** Barra inferior: copyright e acesso da equipe. */
function BarraInferior() {
  return (
    <div className="mx-auto flex max-w-conteudo flex-wrap items-center justify-between gap-4 px-5 py-6">
      <p className="font-mono text-12 text-verdeClaro">© 2026 Projeto Nativas · CERES/UFRN</p>
      <Link to="/sistema" className="font-mono text-12 text-areia hover:underline">
        Acesso da equipe &rarr;
      </Link>
    </div>
  );
}

/** Rodapé curto das páginas públicas internas, como no protótipo. */
export function RodapePublico() {
  return (
    <footer className="bg-verdeEscuro">
      <BarraInferior />
    </footer>
  );
}

/** Rodapé completo do portal: marca, instituição e contato, mais a barra inferior. */
export function RodapePortal() {
  return (
    <footer className="bg-verdeTinta text-verdePalido">
      <div className="mx-auto grid max-w-conteudo gap-10 px-5 py-14 sistema:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src="/marca/logo-branco.svg" alt="Projeto Nativas" role="img" className="h-14 w-auto" />
          <p className="mt-5 max-w-[40ch] text-15">
            Projeto de extensão universitária do CERES/UFRN, em Caicó. Natureza viva e forte.
          </p>
        </div>

        <div>
          <p className="rotulo-portal text-verdeClaro">Instituição</p>
          <ul className="mt-4 space-y-2 text-15">
            <li>
              <LinkExterno href={SITE_UFRN}>Universidade Federal do Rio Grande do Norte</LinkExterno>
            </li>
            <li>
              <LinkExterno href={SITE_CERES}>Centro de Ensino Superior do Seridó (CERES)</LinkExterno>
            </li>
            <li>Caicó, Rio Grande do Norte</li>
          </ul>
        </div>

        <div>
          <p className="rotulo-portal text-verdeClaro">Contato</p>
          <ul className="mt-4 space-y-2 text-15">
            <li>
              Pelo <LinkExterno href={SITE_CERES}>site do CERES</LinkExterno>
            </li>
            <li>
              <a href="/#parceiros" className="underline decoration-1 underline-offset-2 hover:decoration-2">
                Parceiros e apoio
              </a>
            </li>
            <li>
              <Link to="/acervo" className="underline decoration-1 underline-offset-2 hover:decoration-2">
                Acervo de espécies
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-areia/15">
        <BarraInferior />
      </div>
    </footer>
  );
}
