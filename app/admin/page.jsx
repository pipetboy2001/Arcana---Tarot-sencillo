"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const [emails, setEmails] = useState([]);
  const [newEmail, setNewEmail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (session?.user?.is_admin) {
      fetch("/api/admin/allowed-emails")
        .then((r) => r.json())
        .then(setEmails);
    }
  }, [session]);

  if (status === "loading") return <p>Cargando...</p>;
  if (!session?.user?.is_admin) {
    return (
      <main className="app">
        <p>No tienes acceso a esta página.</p>
        <a href="/">Volver</a>
      </main>
    );
  }

  async function addEmail(e) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/allowed-emails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newEmail }),
    });
    if (!res.ok) {
      setError("No se pudo agregar el correo.");
      return;
    }
    setEmails([{ email: newEmail.trim().toLowerCase(), created_at: new Date().toISOString() }, ...emails]);
    setNewEmail("");
  }

  return (
    <main className="app">
      <h1>Correos permitidos</h1>
      <a href="/">Volver a la app</a>

      <form onSubmit={addEmail} className="controls">
        <input
          type="email"
          required
          placeholder="nuevo@correo.com"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
        />
        <button type="submit" className="primary-button">
          Agregar
        </button>
      </form>
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <ul>
        {emails.map((e) => (
          <li key={e.email}>{e.email}</li>
        ))}
      </ul>
    </main>
  );
}
