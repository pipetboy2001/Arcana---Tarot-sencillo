import { parseSynthesisBlocks } from "../lib/synthesisDisplay";

// Da jerarquía real (títulos, listas) al texto libre de la IA en vez de un
// bloque de texto plano. Ver `parseSynthesisBlocks` para el detalle del parseo.
export function SynthesisBlocks({ text, question }) {
  const blocks = parseSynthesisBlocks(text, { question });

  return (
    <div className="space-y-2">
      {blocks.map((block, i) => {
        if (block.type === "heading") {
          const isSection = block.level === "section";
          return (
            <h4
              key={i}
              className={
                isSection
                  ? "flex items-center gap-2 border-t border-border pt-4 mt-2 font-heading text-base font-semibold text-ring first:mt-0 first:border-t-0 first:pt-0"
                  : "flex items-center gap-2 pt-2 font-heading text-sm font-medium text-ring/80 first:pt-0"
              }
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
