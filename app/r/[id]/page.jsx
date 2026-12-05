import pool from "../../../lib/db";
import cards from "../../../data/cards";
import { splitSynthesis } from "../../../lib/synthesisDisplay";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { SynthesisBlocks } from "../../../components/synthesis-blocks";
import { LogoMark } from "../../../components/logo";
import { Quote } from "lucide-react";

// Cada lectura es distinta y depende de la DB en tiempo real: nunca se
// debe pre-renderizar como página estática.
export const instant = false;

export default async function SharedReadingPage({ params }) {
  const { id } = await params;
  const { rows } = await pool.query(
    "SELECT person, question, cards, synthesis, reading_date, created_at FROM readings WHERE id = $1",
    [id]
  );
  const reading = rows[0];

  if (!reading) {
    return (
      <main className="app">
        <h1 className="text-2xl font-semibold text-primary">No encontrada</h1>
        <p className="text-muted-foreground">Esta lectura no existe o el link es incorrecto.</p>
      </main>
    );
  }

  const cardDetails = reading.cards.map((raw) => {
    const reversed = raw.endsWith(" (invertida)");
    const name = reversed ? raw.slice(0, -" (invertida)".length) : raw;
    const card = cards.find((c) => c.name === name) ?? { name, meaning: "" };
    return { ...card, name, reversed };
  });
  const displayDate = reading.reading_date ?? reading.created_at;
  const { breakdown, summary } = splitSynthesis(reading.synthesis);

  return (
    <main className="app">
      <h1 className="flex items-center gap-2 text-3xl font-semibold text-primary mb-2">
        <LogoMark className="size-7" />
        Tarot Backup
      </h1>
      <p className="mb-4">
        <strong>{reading.person}</strong>{" "}
        <span className="text-muted-foreground">
          {new Date(displayDate).toLocaleDateString("es", { dateStyle: "long" })}
        </span>
      </p>
      {reading.question && (
        <blockquote className="flex items-start gap-2 border-l-2 border-primary/50 pl-3 mb-6 text-lg italic">
          <Quote className="size-4 shrink-0 mt-1.5 text-primary/60" aria-hidden="true" />
          <span className="first-letter:uppercase">{reading.question}</span>
        </blockquote>
      )}

      <div>
        <div className="flex flex-wrap gap-4 my-6">
          {cardDetails.map((card, i) => (
            <Card key={card.name} className="w-56 overflow-hidden pt-0">
              {card.image && (
                <img
                  src={card.image}
                  alt={card.name}
                  className={`h-48 w-full object-cover ${card.reversed ? "rotate-180" : ""}`}
                />
              )}
              <CardHeader>
                <p className="text-xs text-muted-foreground">#{i + 1}</p>
                <CardTitle className="text-ring">
                  {card.name}
                  {card.reversed && (
                    <span className="ml-2 text-sm font-normal text-muted-foreground">(invertida)</span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{card.meaning}</p>
                {card.reversed && (
                  <p className="text-xs italic text-muted-foreground mt-1">
                    Invertida: estas cualidades pueden sentirse bloqueadas, retrasadas o en exceso.
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-3">
          {breakdown.length > 0 && (
            <div className="space-y-1">
              {breakdown.map((line, i) => (
                <p key={i} className="text-sm text-muted-foreground whitespace-pre-line">
                  {line}
                </p>
              ))}
            </div>
          )}
          {summary && (
            <Card className="border-l-4 border-l-accent">
              <CardHeader>
                <CardTitle>Interpretación</CardTitle>
              </CardHeader>
              <CardContent>
                <SynthesisBlocks text={summary} question={reading.question} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}
