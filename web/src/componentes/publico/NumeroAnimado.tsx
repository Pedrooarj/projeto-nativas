import { useEffect, useRef, useState } from "react";

const DURACAO_MS = 1200;

/**
 * Conta de 0 até `valor` quando o número entra na tela, uma vez só.
 * Com prefers-reduced-motion, mostra o valor direto.
 */
export function NumeroAnimado({ valor }: { valor: number }) {
  const elemento = useRef<HTMLSpanElement>(null);
  const [visto, setVisto] = useState(false);
  const [exibido, setExibido] = useState(0);

  useEffect(() => {
    const alvo = elemento.current;
    if (!alvo) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          setVisto(true);
          observador.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observador.observe(alvo);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    if (!visto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setExibido(valor);
      return;
    }

    let quadro = 0;
    const inicio = performance.now();
    const passo = (agora: number) => {
      const progresso = Math.min((agora - inicio) / DURACAO_MS, 1);
      // Easing de saída (cúbica): rápido no começo, devagar no fim.
      const suavizado = 1 - Math.pow(1 - progresso, 3);
      setExibido(Math.round(valor * suavizado));
      if (progresso < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [visto, valor]);

  return <span ref={elemento}>{exibido.toLocaleString("pt-BR")}</span>;
}
