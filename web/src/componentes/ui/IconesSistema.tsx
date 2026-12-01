import type { ReactNode } from "react";

/**
 * Ícones de traço simples do sistema, desenhados à mão como no protótipo.
 * Herdam a cor do texto (currentColor) e são decorativos (aria-hidden).
 */
function Icone({ children, tamanho = 20 }: { children: ReactNode; tamanho?: number }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {children}
    </svg>
  );
}

export function IconeCasa() {
  return (
    <Icone>
      <path d="M3 11l9-7 9 7" />
      <path d="M5 10v10h14V10" />
      <path d="M10 20v-6h4v6" />
    </Icone>
  );
}

export function IconeSemente() {
  return (
    <Icone>
      <ellipse cx="12" cy="12" rx="6" ry="8.5" />
      <path d="M12 6v12" />
    </Icone>
  );
}

export function IconeColunas() {
  return (
    <Icone>
      <rect x="3" y="4" width="5" height="16" rx="1" />
      <rect x="9.5" y="4" width="5" height="16" rx="1" />
      <rect x="16" y="4" width="5" height="16" rx="1" />
    </Icone>
  );
}

export function IconeFolha() {
  return (
    <Icone>
      <path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15z" />
      <path d="M5 19l8-8" />
    </Icone>
  );
}

export function IconePessoas() {
  return (
    <Icone>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M17 14c2.4 0 4 1.8 4 4.5" />
    </Icone>
  );
}

export function IconeAjustes() {
  return (
    <Icone>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
    </Icone>
  );
}

export function IconeSair() {
  return (
    <Icone tamanho={18}>
      <path d="M15 4h4v16h-4" />
      <path d="M10 8l-4 4 4 4" />
      <path d="M6 12h10" />
    </Icone>
  );
}

export function IconeAlerta() {
  return (
    <Icone tamanho={18}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5" />
      <path d="M12 16.5v.01" />
    </Icone>
  );
}

export function IconeBroto() {
  return (
    <Icone>
      <path d="M12 21v-9" />
      <path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6z" />
      <path d="M12 10c0-3.5 2.5-5.5 7-5.5 0 3.5-2.5 5.5-7 5.5z" />
      <path d="M7 21h10" />
    </Icone>
  );
}

export function IconeDoacao() {
  return (
    <Icone>
      <path d="M12 3v9" />
      <path d="M8.5 6.5L12 3l3.5 3.5" />
      <path d="M3 15c3 0 4 2 6 2h4.5a1.5 1.5 0 000-3H11" />
      <path d="M3 20h11l6-4" />
    </Icone>
  );
}

export function IconeGota() {
  return (
    <Icone>
      <path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z" />
    </Icone>
  );
}

export function IconeTubete() {
  return (
    <Icone>
      <path d="M8 3h8l-2 18h-4z" />
      <path d="M8.4 7h7.2" />
    </Icone>
  );
}

export function IconeSementeira() {
  return (
    <Icone>
      <path d="M3 8h18l-2 10H5z" />
      <path d="M8 8v10M12 8v10M16 8v10" />
    </Icone>
  );
}

export function IconeSaco() {
  return (
    <Icone>
      <path d="M7 6h10l2 14H5z" />
      <path d="M9 6c0-1.7 1.3-3 3-3s3 1.3 3 3" />
    </Icone>
  );
}

export function IconeCano() {
  return (
    <Icone>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M7 7h10" />
    </Icone>
  );
}
