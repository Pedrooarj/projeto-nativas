/** Data de hoje no fuso local, no formato "YYYY-MM-DD" do <input type="date">. */
export function hojeLocal(): string {
  return new Date().toLocaleDateString("en-CA");
}

/** "2026-10-13T00:00:00.000Z" → "13/10/2026" (sem passar por Date, para não deslocar o dia por fuso). */
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}
