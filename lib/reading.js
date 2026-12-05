import cards from "../data/cards";
import connectors from "../data/connectors";

export function drawCards(n) {
  const count = Math.min(Math.max(1, n), cards.length);
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

export function combineCards(drawn) {
  if (drawn.length === 1) {
    const [card] = drawn;
    return `Al salir sola, ${card.name} habla de ${card.keywords[0]} sin nada más que la matice.`;
  }

  const sentences = [];
  for (let i = 0; i < drawn.length - 1; i++) {
    const template = connectors[i % connectors.length];
    sentences.push(template(drawn[i], drawn[i + 1]));
  }
  const allKeywords = drawn.map((c) => c.keywords[0]).join(", ");
  sentences.push(`En conjunto, esta tirada habla de ${allKeywords}.`);
  return sentences.join(" ");
}

export function runSelfChecks() {
  for (const n of [1, 3, 10]) {
    const drawn = drawCards(n);
    console.assert(drawn.length === n, `drawCards(${n}) debería devolver ${n} cartas`);
    console.assert(new Set(drawn.map((c) => c.id)).size === n, `drawCards(${n}) no debería repetir cartas`);
    console.assert(combineCards(drawn).length > 0, `combineCards no debería devolver texto vacío para N=${n}`);
  }
}
