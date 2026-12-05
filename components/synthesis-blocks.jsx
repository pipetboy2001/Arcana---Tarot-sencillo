import { parseSynthesisBlocks } from "../lib/synthesisDisplay";

// Da jerarquía real (títulos, listas) al texto libre de la IA en vez de un
// bloque de texto plano. Ver `parseSynthesisBlocks` para el detalle del parseo.
export function SynthesisBlocks({ text, question }) {
  const blocks = parseSynthesisBlocks(text, { question });

  return (
    <div className="space-y-2">
      {blocks.map((block, i) => {
        if (block.type === "heading") {
          return (
            <h4
              key={i}
              className="flex items-center gap-2 pt-2 font-heading font-semibold text-ring first:pt-0"
            >
              {block.icon && <span aria-hidden="true">{block.icon}</span>}
              {block.text}
            </h4>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={i} className="list-disc space-y-1 pl-5 text-sm">
              {block.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-sm leading-relaxed">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
