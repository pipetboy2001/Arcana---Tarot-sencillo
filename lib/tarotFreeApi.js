const BASE = "https://tarot.free/api/v1";

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.TAROT_FREE_TOKEN}`,
    "Content-Type": "application/json",
  };
}

export async function listSpreads(lang = "es") {
  const res = await fetch(`${BASE}/spreads/?lang=${lang}`, { headers: authHeaders() });
  const data = await res.json();
  return { status: res.status, data };
}

export async function createReading(payload) {
  const res = await fetch(`${BASE}/reading/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  return { status: res.status, data };
}
