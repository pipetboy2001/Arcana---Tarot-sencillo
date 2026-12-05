export async function saveReading({ person, question, cards, synthesis }) {
  const res = await fetch("/api/readings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ person, question, cards, synthesis }),
  });
  if (!res.ok) throw new Error("No se pudo guardar la lectura");
  return res.json();
}

export async function fetchReadings() {
  const res = await fetch("/api/readings");
  if (!res.ok) throw new Error("No se pudo cargar el historial");
  return res.json();
}
