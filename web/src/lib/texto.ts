/** Tira acentos e maiúsculas para comparar textos na busca.
 * Exemplo: "Umbuzeiro", "umbuzeiro" e "Úmbuzeiro" se igualam. */
export function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}
