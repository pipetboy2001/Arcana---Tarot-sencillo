"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { LogoMark } from "../../components/logo";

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await signIn("email", { email, callbackUrl: "/", redirect: false });
      if (res?.error) {
        setError("No se pudo enviar el link. Probá de nuevo.");
        return;
      }
      setSent(true);
    } catch {
      setError("No se pudo enviar el link. Probá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-2xl text-primary">
            <LogoMark className="size-6" />
            Tarot Backup
          </CardTitle>
          <p className="text-sm text-muted-foreground">Registra tus lecturas de tarot</p>
        </CardHeader>
        <CardContent>
          {sent ? (
            <p className="text-center text-muted-foreground">
              Revisa tu correo. Si está autorizado, te mandamos un link para entrar.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="field">
                <Label>Correo</Label>
                <Input
                  type="email"
                  required
                  placeholder="tu@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="animate-spin" />}
                {loading ? "Enviando..." : "Mandarme el link"}
              </Button>
              {error && <p className="text-center text-destructive text-sm">{error}</p>}
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
