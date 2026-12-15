const moedaBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numeroBR = new Intl.NumberFormat("pt-BR");

/** Converte "R$ 1.234,56", "1234.56" ou número para Number (0 se inválido). */
export function paraNumero(valor) {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : 0;
  let t = String(valor ?? "").replace(/R\$/gi, "").replace(/\s/g, "");
  if (!t) return 0;
  if (t.includes(",") && t.includes(".")) {
    t = t.lastIndexOf(",") > t.lastIndexOf(".") ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  } else if (t.includes(",")) {
    t = t.replace(",", ".");
  }
  const n = Number(t);
  return Number.isFinite(n) ? n : 0;
}

export function moeda(valor) {
  return moedaBRL.format(paraNumero(valor));
}

export function moedaCompacta(valor) {
  const n = paraNumero(valor);
  if (Math.abs(n) >= 1_000_000_000) return `R$ ${(n / 1_000_000_000).toFixed(1).replace(".", ",")} bi`;
  if (Math.abs(n) >= 1_000_000) return `R$ ${(n / 1_000_000).toFixed(1).replace(".", ",")} mi`;
  if (Math.abs(n) >= 1_000) return `R$ ${Math.round(n / 1_000)} mil`;
  return moeda(n);
}

export function numero(valor) {
  return numeroBR.format(paraNumero(valor));
}

/** "2026-03-15" ou ISO com hora -> "15/03/2026" (com hora opcional). */
export function data(valor, { comHora = false } = {}) {
  if (!valor) return "-";
  const texto = String(valor);
  const soData = /^\d{4}-\d{2}-\d{2}$/.test(texto);
  const d = soData ? new Date(`${texto}T00:00:00`) : new Date(texto);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(comHora && !soData ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

/** Remove acentos e deixa minúsculo: útil para buscas e comparações. */
export function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
