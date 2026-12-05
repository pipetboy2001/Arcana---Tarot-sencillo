"use client";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { drawCards, combineCards, runSelfChecks } from "../lib/reading";
import cards from "../data/cards";
import { saveReading, fetchReadings } from "../lib/historyStore";

const TABS = ["Nueva lectura", "Cargar anterior", "Historial"];

export default function Home() {
  const { data: session } = useSession();
  const [tab, setTab] = useState(TABS[0]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") runSelfChecks();
  }, []);

  return (
    <div className="app">
      <div className="topbar">
        <h1>Lectura de Tarot</h1>
        <div>
          {session?.user?.is_admin && (
            <a href="/admin" style={{ marginRight: "1rem" }}>
              Admin
            </a>
          )}
          <button onClick={() => signOut({ callbackUrl: "/login" })}>Salir</button>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Nueva lectura" && <NuevaLectura />}
      {tab === "Cargar anterior" && <CargarAnterior />}
      {tab === "Historial" && <Historial />}
    </div>
  );
}

function NuevaLectura() {
  const [person, setPerson] = useState("");
  const [question, setQuestion] = useState("");
  const [count, setCount] = useState(3);
  const [reading, setReading] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function tirar() {
    setError("");
    setSaved(false);
    const drawn = drawCards(count);
    const synthesis = combineCards(drawn);
    setReading({ cards: drawn, synthesis });
    try {
      await saveReading({
        person: person || "Sin nombre",
        question,
        cards: drawn.map((c) => c.name),
        synthesis,
      });
      setSaved(true);
    } catch {
      setError("La tirada salió pero no se pudo guardar en el historial.");
    }
  }

  return (
    <div>
      <div className="controls">
        <label className="field">
          Persona
          <input value={person} onChange={(e) => setPerson(e.target.value)} placeholder="¿Para quién?" />
        </label>
        <label className="field">
          Pregunta
          <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="¿Qué quieres saber?" />
        </label>
        <label className="field">
          Cantidad de cartas
          <input type="number" min={1} max={10} value={count} onChange={(e) => setCount(Number(e.target.value))} />
        </label>
        <button onClick={tirar}>{reading ? "Nueva tirada" : "Tirar cartas"}</button>
      </div>

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {saved && <p style={{ color: "green" }}>Guardado en el historial.</p>}

      {reading && (
        <>
          <div className="cards">
            {reading.cards.map((card) => (
              <div className="card" key={card.id}>
                <h3>{card.name}</h3>
                <p>{card.meaning}</p>
              </div>
            ))}
          </div>
          <div className="synthesis">
            <h2>Cómo se combinan</h2>
            <p>{reading.synthesis}</p>
          </div>
        </>
      )}
    </div>
  );
}

function CargarAnterior() {
  const [person, setPerson] = useState("");
  const [question, setQuestion] = useState("");
  const [date, setDate] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [result, setResult] = useState("");
  const [status, setStatus] = useState("");

  const selectedCards = cards.filter((c) => selectedIds.includes(String(c.id)));

  function onSelectCards(e) {
    const ids = Array.from(e.target.selectedOptions).map((o) => o.value);
    setSelectedIds(ids);
    const drawn = cards.filter((c) => ids.includes(String(c.id)));
    if (drawn.length > 0) setResult(combineCards(drawn));
  }

  async function guardar(e) {
    e.preventDefault();
    setStatus("");
    if (selectedCards.length === 0) {
      setStatus("Elige al menos una carta.");
      return;
    }
    try {
      await saveReading({
        person: person || "Sin nombre",
        question,
        cards: selectedCards.map((c) => c.name),
        synthesis: result || combineCards(selectedCards),
      });
      setStatus("Lectura guardada.");
      setPerson("");
      setQuestion("");
      setDate("");
      setSelectedIds([]);
      setResult("");
    } catch {
      setStatus("No se pudo guardar.");
    }
  }

  return (
    <form onSubmit={guardar} style={{ display: "flex", flexDirection: "column", gap: "1rem", maxWidth: 500 }}>
      <label className="field">
        Persona
        <input value={person} onChange={(e) => setPerson(e.target.value)} />
      </label>
      <label className="field">
        Pregunta
        <input value={question} onChange={(e) => setQuestion(e.target.value)} />
      </label>
      <label className="field">
        Fecha
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label className="field">
        Cartas que salieron (ctrl/cmd-click para elegir varias)
        <select multiple size={8} value={selectedIds} onChange={onSelectCards}>
          {cards.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Resultado
        <textarea rows={4} value={result} onChange={(e) => setResult(e.target.value)} />
      </label>
      <button type="submit" className="primary-button">
        Guardar lectura
      </button>
      {status && <p>{status}</p>}
    </form>
  );
}

function Historial() {
  const [readings, setReadings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReadings()
      .then(setReadings)
      .catch(() => setError("No se pudo cargar el historial."));
  }, []);

  if (error) return <p style={{ color: "crimson" }}>{error}</p>;
  if (!readings) return <p>Cargando...</p>;
  if (readings.length === 0) return <p>Todavía no hay lecturas guardadas.</p>;

  return (
    <div>
      {readings.map((r) => (
        <div className="history-item" key={r.id}>
          <strong>{r.person}</strong>{" "}
          <span style={{ color: "#777" }}>{new Date(r.created_at).toLocaleString()}</span>
          {r.question && <p>Pregunta: {r.question}</p>}
          <p>Cartas: {r.cards.join(", ")}</p>
          <p>{r.synthesis}</p>
        </div>
      ))}
    </div>
  );
}
