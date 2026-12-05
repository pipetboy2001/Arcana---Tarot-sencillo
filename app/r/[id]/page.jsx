import pool from "../../../lib/db";
import cards from "../../../data/cards";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";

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

  return (
    <main className="app">
      <h1 className="text-3xl font-semibold text-primary mb-2">✦ Lectura de Tarot</h1>
      <p className="mb-1">
        <strong>{reading.person}</strong>{" "}
        <span className="text-muted-foreground">
          {new Date(displayDate).toLocaleDateString("es", { dateStyle: "long" })}
        </span>
      </p>
      {reading.question && <p className="text-muted-foreground mb-4">Pregunta: {reading.question}</p>}

      <div className="flex flex-wrap gap-4 my-6">
        {cardDetails.map((card) => (
          <Card key={card.name} className="w-56 overflow-hidden pt-0">
            {card.image && (
              <img
                src={card.image}
                alt={card.name}
                className={`h-48 w-full object-cover ${card.reversed ? "rotate-180" : ""}`}
              />
            )}
            <CardHeader>
              <CardTitle className="text-primary">
                {card.name}
                {card.reversed && <span className="ml-2 text-sm font-normal text-muted-foreground">(invertida)</span>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{card.meaning}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-l-4 border-l-accent">
        <CardHeader>
          <CardTitle>Interpretación</CardTitle>
        </CardHeader>
        <CardContent>
          <p>{reading.synthesis}</p>
        </CardContent>
      </Card>
    </main>
  );
}
