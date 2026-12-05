import { auth } from "../../../../auth";
import { listSpreads } from "../../../../lib/tarotFreeApi";

export async function GET() {
  const session = await auth();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const { status, data } = await listSpreads("es");
  return Response.json(data, { status });
}
