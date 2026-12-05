import { auth } from "../../../auth";
import pool from "../../../lib/db";

export async function GET() {
  const session = await auth();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const { rows } = await pool.query(
    "SELECT id, person, question, cards, synthesis, reading_date, created_at FROM readings ORDER BY created_at DESC"
  );
  return Response.json(rows);
}

export async function POST(request) {
  const session = await auth();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const body = await request.json();
  const { person, question, cards, synthesis, reading_date } = body;
  if (!person || !Array.isArray(cards) || cards.length === 0 || !synthesis) {
    return Response.json({ error: "Faltan campos requeridos" }, { status: 400 });
  }

  const { rows } = await pool.query(
    `INSERT INTO readings (person, question, cards, synthesis, created_by, reading_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, person, question, cards, synthesis, reading_date, created_at`,
    [person, question ?? null, JSON.stringify(cards), synthesis, session.user.id, reading_date || null]
  );
  return Response.json(rows[0], { status: 201 });
}
