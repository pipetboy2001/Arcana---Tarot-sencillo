"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(params.get("check") === "1");

  async function handleSubmit(e) {
    e.preventDefault();
    await signIn("email", { email, callbackUrl: "/", redirect: false });
    setSent(true);
  }

  if (sent) {
    return (
      <main style={{ maxWidth: 400, margin: "4rem auto", textAlign: "center", fontFamily: "system-ui" }}>
        <h1>Revisa tu correo</h1>
        <p>Si el correo está autorizado, te mandamos un link para entrar.</p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 400, margin: "4rem auto", fontFamily: "system-ui" }}>
      <h1>Entrar</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          required
          placeholder="tu@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", padding: "0.5rem", marginBottom: "1rem" }}
        />
        <button type="submit" style={{ width: "100%", padding: "0.5rem" }}>
          Mandarme el link
        </button>
      </form>
    </main>
  );
}
