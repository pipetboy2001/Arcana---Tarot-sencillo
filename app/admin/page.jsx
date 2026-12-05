"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "../../components/ui/alert-dialog";
import { Trash2 } from "lucide-react";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const [emails, setEmails] = useState([]);
  const [newEmail, setNewEmail] = useState("");
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(null);

  useEffect(() => {
    if (session?.user?.is_admin) {
      fetch("/api/admin/allowed-emails")
        .then((r) => r.json())
        .then(setEmails);
    }
  }, [session]);

  async function confirmAndRemove() {
    const email = confirmRemove;
    setConfirmRemove(null);
    try {
      const res = await fetch("/api/admin/allowed-emails", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setEmails((prev) => prev.filter((e) => e.email !== email));
      toast.success("Correo quitado");
    } catch {
      toast.error("No se pudo quitar el correo");
    }
  }

  if (status === "loading") return <p className="app text-muted-foreground">Cargando...</p>;
  if (!session?.user?.is_admin) {
    return (
      <main className="app">
        <p>No tienes acceso a esta página.</p>
        <a href="/" className="text-ring underline">
          Volver
        </a>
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-primary">Correos permitidos</h1>
        <a href="/">
          <Button variant="outline" size="sm" type="button">
            Volver a la app
          </Button>
        </a>
      </div>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Agregar correo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={addEmail} className="flex gap-2 mb-4">
            <Input
              type="email"
              required
              placeholder="nuevo@correo.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <Button type="submit">Agregar</Button>
          </form>
          {error && <p className="text-destructive text-sm mb-2">{error}</p>}
          <ul className="space-y-1">
            {emails.map((e) => {
              const isSelf = e.email === session.user.email.toLowerCase();
              return (
                <li key={e.email} className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                  {e.email}
                  {!isSelf && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Quitar ${e.email}`}
                      onClick={() => setConfirmRemove(e.email)}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <AlertDialog open={!!confirmRemove} onOpenChange={(open) => !open && setConfirmRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Quitar este correo?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmRemove} ya no va a poder iniciar sesión.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmAndRemove}>
              Quitar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
