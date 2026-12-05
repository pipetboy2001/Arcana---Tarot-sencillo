const SUMMARY_MARKER = "En conjunto, ";

// `combineCards()` siempre cierra con una oración que empieza con
// SUMMARY_MARKER. Si el texto la tiene, separamos desglose (una oración por
// par de cartas) de la síntesis final. Si no (interpretación de IA, texto
// manual libre), todo se muestra como síntesis sin desglose.
export function splitSynthesis(text) {
  if (!text) return { breakdown: [], summary: "" };
  const idx = text.indexOf(SUMMARY_MARKER);
  if (idx === -1) return { breakdown: [], summary: text };

  const before = text.slice(0, idx).trim();
  const summary = text.slice(idx).trim();
  const breakdown = before
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return { breakdown, summary };
}
