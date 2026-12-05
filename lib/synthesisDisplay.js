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

  let body = text;
  const q = question?.trim();
  if (q && body.trimStart().startsWith(q)) {
    body = body.trimStart().slice(q.length);
  }

  const blocks = [];
  for (const raw of body.split("\n")) {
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
    if (emojiMatch || NUMBERED_RE.test(withoutEmoji)) {
      blocks.push({ type: "heading", icon: emojiMatch?.[0] ?? null, text: withoutEmoji });
      continue;
    }

    blocks.push({ type: "paragraph", text: line });
  }
  return blocks;
}
