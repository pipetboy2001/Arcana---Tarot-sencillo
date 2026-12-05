import { auth } from "../../../../auth";
import { createReading } from "../../../../lib/tarotFreeApi";

export async function POST(request) {
  const session = await auth();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const body = await request.json();
  const { spread, question, interpret, tier } = body;
  if (!spread) return Response.json({ error: "Falta el tipo de tirada" }, { status: 400 });

  const { status, data } = await createReading({
    spread,
    question,
    interpret: !!interpret,
    tier: tier || "basic",
    lang: "es",
  });
  return Response.json(data, { status });
}
