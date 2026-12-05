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

const EMOJI_RE = /^\p{Extended_Pictographic}️?/u;
const NUMBERED_RE = /^\d+\.\s/;
const BULLET_RE = /^[-•]\s+/;

// La síntesis de IA (tarot.free) llega como texto libre: títulos marcados con
// un emoji al inicio de línea, cartas numeradas ("1. Carta — tema") y listas
// con "- ". No sigue un esquema fijo (varía entre generaciones), así que esto
// clasifica línea por línea en vez de intentar un parser estricto.
export function parseSynthesisBlocks(text, { question } = {}) {
  if (!text) return [];

  const blocks = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;

    const bulletMatch = line.match(BULLET_RE);
    if (bulletMatch) {
      const item = line.slice(bulletMatch[0].length);
      const last = blocks[blocks.length - 1];
      if (last?.type === "list") last.items.push(item);
      else blocks.push({ type: "list", items: [item] });
      continue;
    }

    const emojiMatch = line.match(EMOJI_RE);
    const withoutEmoji = emojiMatch ? line.slice(emojiMatch[0].length).trim() : line;
    const isNumbered = NUMBERED_RE.test(withoutEmoji);
    if (emojiMatch || isNumbered) {
      blocks.push({
        type: "heading",
        level: isNumbered ? "card" : "section",
        icon: emojiMatch?.[0] ?? null,
        text: withoutEmoji,
      });
      continue;
    }

    blocks.push({ type: "paragraph", text: line });
  }

  // La IA suele abrir repitiendo la pregunta como primera línea; ya se
  // muestra aparte (cita arriba de la lectura), así que se descarta acá para
  // no duplicarla. No comparamos texto literal porque la IA la reformula.
  if (question && blocks[0]?.type === "paragraph" && blocks[0].text.endsWith("?")) {
    blocks.shift();
  }

  return blocks;
}
