import { auth } from "../../../../auth";
import pool from "../../../../lib/db";

export async function DELETE(request, { params }) {
  const session = await auth();
  if (!session?.user?.is_admin) return Response.json({ error: "No autorizado" }, { status: 403 });

  const { id } = await params;
  const { rowCount } = await pool.query("DELETE FROM readings WHERE id = $1", [id]);
  if (rowCount === 0) return Response.json({ error: "No encontrada" }, { status: 404 });
  return Response.json({ ok: true });
}

export async function PATCH(request, { params }) {
  const session = await auth();
  if (!session?.user?.is_admin) return Response.json({ error: "No autorizado" }, { status: 403 });

  const { id } = await params;
  const body = await request.json();
  const { person, question, cards, synthesis, reading_date } = body;
  if (!person || !Array.isArray(cards) || cards.length === 0 || !synthesis) {
    return Response.json({ error: "Faltan campos requeridos" }, { status: 400 });
  }

  const { rows } = await pool.query(
    `UPDATE readings
     SET person = $1, question = $2, cards = $3, synthesis = $4, reading_date = $5
     WHERE id = $6
     RETURNING id, person, question, cards, synthesis, reading_date, created_at`,
    [person, question ?? null, JSON.stringify(cards), synthesis, reading_date || null, id]
  );
  if (rows.length === 0) return Response.json({ error: "No encontrada" }, { status: 404 });
  return Response.json(rows[0]);
}
