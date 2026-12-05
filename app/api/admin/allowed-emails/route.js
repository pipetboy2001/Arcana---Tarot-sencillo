import { auth } from "../../../../auth";
import pool from "../../../../lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.is_admin) return Response.json({ error: "No autorizado" }, { status: 403 });

  const { rows } = await pool.query(
    "SELECT email, created_at FROM allowed_emails ORDER BY created_at DESC"
  );
  return Response.json(rows);
}

export async function POST(request) {
  const session = await auth();
  if (!session?.user?.is_admin) return Response.json({ error: "No autorizado" }, { status: 403 });

  const { email } = await request.json();
  if (!email || typeof email !== "string" || !email.includes("@")) {
    return Response.json({ error: "Correo inválido" }, { status: 400 });
  }

  await pool.query(
    "INSERT INTO allowed_emails (email) VALUES ($1) ON CONFLICT DO NOTHING",
    [email.trim().toLowerCase()]
  );
  return Response.json({ ok: true }, { status: 201 });
}

export async function DELETE(request) {
  const session = await auth();
  if (!session?.user?.is_admin) return Response.json({ error: "No autorizado" }, { status: 403 });

  const { email } = await request.json();
  if (!email || typeof email !== "string") {
    return Response.json({ error: "Correo inválido" }, { status: 400 });
  }
  if (email.trim().toLowerCase() === session.user.email.toLowerCase()) {
    return Response.json({ error: "No podés quitar tu propio correo" }, { status: 400 });
  }

  await pool.query("DELETE FROM allowed_emails WHERE email = $1", [email.trim().toLowerCase()]);
  return Response.json({ ok: true });
}
