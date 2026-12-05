"use client";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { toast } from "sonner";
import { drawCards, combineCards, runSelfChecks } from "../lib/reading";
import { splitSynthesis } from "../lib/synthesisDisplay";
import cards from "../data/cards";
import { saveReading, fetchReadings, updateReading, deleteReading } from "../lib/historyStore";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "../components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Sparkles,
  LogOut,
  ShieldUser,
  Link2,
  Pencil,
  Wand2,
  Plus,
  Minus,
  Loader2,
  Check,
  Quote,
  RotateCcw,
  RefreshCw,
  MoreHorizontal,
  Trash2,
} from "lucide-react";

const TABS = ["Nueva lectura", "Cargar anterior", "Tarot.Free (IA)", "Historial"];

export default function Home() {
  const { data: session } = useSession();
  const [tab, setTab] = useState(TABS[0]);
  const [prefill, setPrefill] = useState(null);
  const [prefillNonce, setPrefillNonce] = useState(0);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") runSelfChecks();
  }, []);

  function reuseReading(r) {
    setPrefill({ person: r.person, question: r.question || "" });
    setPrefillNonce((n) => n + 1);
    setTab("Nueva lectura");
  }

  return (
    <div className="app">
      <div className="flex items-center justify-between mb-6">
        <h1 className="flex items-center gap-2 text-3xl font-semibold text-primary tracking-wide">
          <Sparkles className="size-7" aria-hidden="true" />
          Lectura de Tarot
        </h1>
        <div className="flex items-center gap-3">
          {session?.user?.is_admin && (
            <a href="/admin">
              <Button variant="ghost" size="sm" type="button">
                <ShieldUser />
                Admin
              </Button>
            </a>
          )}
          <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/login" })}>
            <LogOut />
            Salir
          </Button>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {TABS.map((t) => (
          <Button key={t} variant={tab === t ? "default" : "outline"} onClick={() => setTab(t)}>
            {t}
          </Button>
        ))}
      </div>

      {tab === "Nueva lectura" && <NuevaLectura key={prefillNonce} prefill={prefill} />}
      {tab === "Cargar anterior" && <CargarAnterior />}
      {tab === "Tarot.Free (IA)" && <LecturaIA />}
      {tab === "Historial" && (
        <Historial isAdmin={!!session?.user?.is_admin} onReuse={reuseReading} />
      )}
    </div>
  );
}

function NuevaLectura({ prefill }) {
  const [person, setPerson] = useState(prefill?.person ?? "");
  const [question, setQuestion] = useState(prefill?.question ?? "");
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
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-end gap-4 pt-6">
          <div className="field">
            <Label>Persona</Label>
            <Input value={person} onChange={(e) => setPerson(e.target.value)} placeholder="¿Para quién?" />
          </div>
          <div className="field">
            <Label>Pregunta</Label>
            <Input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="¿Qué quieres saber?" />
          </div>
          <div className="field">
            <Label>Cantidad de cartas</Label>
            <Input
              type="number"
              min={1}
              max={10}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-24"
            />
          </div>
          <Button onClick={tirar}>
            <Wand2 />
            {reading ? "Nueva tirada" : "Tirar cartas"}
          </Button>
        </CardContent>
      </Card>

      {error && <p className="text-destructive">{error}</p>}
      {saved && (
        <p className="flex items-center gap-1 text-accent">
          <Check className="size-4" /> Guardado en el historial.
        </p>
      )}

      {reading && (
        <>
          <div className="flex flex-wrap gap-4">
            {reading.cards.map((card) => (
              <Card key={card.id} className="w-56 overflow-hidden pt-0">
                <img src={card.image} alt={card.name} className="h-48 w-full object-cover" />
                <CardHeader>
                  <CardTitle className="text-primary">{card.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{card.meaning}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="border-l-4 border-l-accent">
            <CardHeader>
              <CardTitle>Cómo se combinan</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{reading.synthesis}</p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

const CARD_CATEGORIES = [
  { label: "Todas", filter: () => true },
  { label: "Arcanos Mayores", filter: (c) => c.id < 22 },
  { label: "Bastos", filter: (c) => c.name.endsWith(" de Bastos") },
  { label: "Copas", filter: (c) => c.name.endsWith(" de Copas") },
  { label: "Espadas", filter: (c) => c.name.endsWith(" de Espadas") },
  { label: "Oros", filter: (c) => c.name.endsWith(" de Oros") },
];

function CardSlotSelect({ index, value, reversed, onChange, onReversedChange }) {
  const [category, setCategory] = useState("Todas");
  const chosen = cards.find((c) => String(c.id) === value);
  const options = cards.filter(CARD_CATEGORIES.find((c) => c.label === category).filter);

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border/60 p-2">
      {chosen ? (
        <img
          src={chosen.image}
          alt={chosen.name}
          className={`h-16 w-12 shrink-0 rounded object-cover border border-border ${reversed ? "rotate-180" : ""}`}
        />
      ) : (
        <div className="h-16 w-12 shrink-0 rounded border border-dashed border-border" />
      )}
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex gap-1.5">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-28 shrink-0" size="sm">
              <SelectValue>{(v) => v}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {CARD_CATEGORIES.map((c) => (
                <SelectItem key={c.label} value={c.label}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={value} onValueChange={onChange}>
            <SelectTrigger className="flex-1 min-w-0">
              <SelectValue placeholder={`Carta ${index + 1}`}>
                {(v) => cards.find((c) => String(c.id) === v)?.name ?? `Carta ${index + 1}`}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {options.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <input type="checkbox" checked={reversed} onChange={(e) => onReversedChange(e.target.checked)} />
          Invertida
        </label>
      </div>
    </div>
  );
}

function emptySlots(n) {
  return Array.from({ length: n }, () => ({ id: "", reversed: false }));
}

function cardLabel({ card, reversed }) {
  return `${card.name}${reversed ? " (invertida)" : ""}`;
}

function CargarAnterior() {
  const [person, setPerson] = useState("");
  const [question, setQuestion] = useState("");
  const [date, setDate] = useState("");
  const [count, setCount] = useState(3);
  const [slots, setSlots] = useState(() => emptySlots(3));
  const [result, setResult] = useState("");
  const [status, setStatus] = useState("");

  const selectedCards = slots
    .map((s) => ({ card: cards.find((c) => String(c.id) === s.id), reversed: s.reversed }))
    .filter((s) => s.card);

  function setCountAndResize(n) {
    const clamped = Math.min(Math.max(1, n), 10);
    setCount(clamped);
    setSlots((prev) => {
      const next = prev.slice(0, clamped);
      while (next.length < clamped) next.push({ id: "", reversed: false });
      return next;
    });
  }

  function updateSlot(index, patch) {
    const next = slots.map((s, i) => (i === index ? { ...s, ...patch } : s));
    setSlots(next);
    const drawn = next.map((s) => cards.find((c) => String(c.id) === s.id)).filter(Boolean);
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
        cards: selectedCards.map(cardLabel),
        synthesis: result || combineCards(selectedCards.map((s) => s.card)),
        reading_date: date || null,
      });
      setStatus("Lectura guardada.");
      setPerson("");
      setQuestion("");
      setDate("");
      setCount(3);
      setSlots(emptySlots(3));
      setResult("");
    } catch {
      setStatus("No se pudo guardar.");
    }
  }

  return (
    <Card className="max-w-3xl">
      <CardContent className="pt-6">
        <form onSubmit={guardar} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="field">
              <Label>Persona</Label>
              <Input value={person} onChange={(e) => setPerson(e.target.value)} />
            </div>
            <div className="field">
              <Label>Pregunta</Label>
              <Input value={question} onChange={(e) => setQuestion(e.target.value)} />
            </div>
            <div className="field">
              <Label>Fecha de la lectura (opcional, si la sabes)</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <Label>Cantidad de cartas</Label>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="icon-sm" onClick={() => setCountAndResize(count - 1)}>
                  <Minus />
                </Button>
                <span className="w-6 text-center">{count}</span>
                <Button type="button" variant="outline" size="icon-sm" onClick={() => setCountAndResize(count + 1)}>
                  <Plus />
                </Button>
              </div>
            </div>
          </div>
          <div className="field">
            <Label>Cartas que salieron</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {slots.map((slot, i) => (
                <CardSlotSelect
                  key={i}
                  index={i}
                  value={slot.id}
                  reversed={slot.reversed}
                  onChange={(v) => updateSlot(i, { id: v })}
                  onReversedChange={(r) => updateSlot(i, { reversed: r })}
                />
              ))}
            </div>
          </div>
          <div className="field">
            <Label>Resultado</Label>
            <Textarea rows={4} value={result} onChange={(e) => setResult(e.target.value)} />
          </div>
          <Button type="submit">
            <Check />
            Guardar lectura
          </Button>
          {status && <p className="text-sm text-muted-foreground">{status}</p>}
        </form>
      </CardContent>
    </Card>
  );
}

const TIER_LABELS = {
  basic: "Básica (gratis)",
  deep: "Profunda (2 créditos)",
  master: "Maestra (4 créditos)",
};

function LecturaIA() {
  const [spreads, setSpreads] = useState(null);
  const [spread, setSpread] = useState("");
  const [person, setPerson] = useState("");
  const [question, setQuestion] = useState("");
  const [interpret, setInterpret] = useState(true);
  const [tier, setTier] = useState("basic");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/tarot/spreads")
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          setSpreads(data.spreads);
          setSpread(data.spreads[0]?.slug || "");
        } else {
          setError(data.error || "No se pudo cargar la lista de tiradas.");
        }
      })
      .catch(() => setError("No se pudo conectar con Tarot.Free."));
  }, []);

  const currentSpread = spreads?.find((s) => s.slug === spread);

  function positionName(n) {
    return currentSpread?.positions.find((p) => p.n === n)?.name || `Posición ${n}`;
  }

  async function tirar() {
    setLoading(true);
    setError("");
    setResult(null);
    setSaved(false);
    try {
      const res = await fetch("/api/tarot/reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spread, question, interpret, tier }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error === "insufficient_credits"
          ? "No tienes créditos suficientes en Tarot.Free para este nivel."
          : data.error || "No se pudo generar la lectura.");
        return;
      }
      setResult(data);
      const cardNames = data.cards.map(
        (slot) => `${slot.card.name}${slot.reversed ? " (invertida)" : ""}`
      );
      await saveReading({
        person: person || "Sin nombre",
        question,
        cards: cardNames,
        synthesis: data.interpretation || `Tirada ${currentSpread?.name || spread} vía Tarot.Free.`,
      });
      setSaved(true);
    } catch {
      setError("No se pudo conectar con Tarot.Free.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="max-w-xl">
        <CardContent className="pt-6 flex flex-col gap-4">
          <div className="field">
            <Label>Persona</Label>
            <Input value={person} onChange={(e) => setPerson(e.target.value)} placeholder="¿Para quién?" />
          </div>
          <div className="field">
            <Label>Pregunta</Label>
            <Input value={question} onChange={(e) => setQuestion(e.target.value)} />
          </div>
          <div className="field">
            <Label>Tirada</Label>
            <Select value={spread} onValueChange={setSpread}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Elige una tirada">
                  {(value) => spreads?.find((s) => s.slug === value)?.name ?? value}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {spreads?.map((s) => (
                  <SelectItem key={s.slug} value={s.slug}>
                    {s.name} ({s.card_count} {s.card_count === 1 ? "carta" : "cartas"})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={interpret} onChange={(e) => setInterpret(e.target.checked)} />
            Generar interpretación con IA
          </label>
          {interpret && (
            <div className="field">
              <Label>Nivel de interpretación</Label>
              <Select value={tier} onValueChange={setTier}>
                <SelectTrigger className="w-full">
                  <SelectValue>{(value) => TIER_LABELS[value] ?? value}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TIER_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <Button onClick={tirar} disabled={loading || !spread}>
            {loading ? <Loader2 className="animate-spin" /> : <Wand2 />}
            {loading ? "Consultando Tarot.Free..." : "Hacer tirada"}
          </Button>
          {error && <p className="text-destructive text-sm">{error}</p>}
          {saved && <p className="text-accent text-sm">✦ Guardado en el historial.</p>}
        </CardContent>
      </Card>

      {result && (
        <>
          <div className="flex flex-wrap gap-4">
            {result.cards.map((slot) => (
              <Card key={slot.position} className="w-56 overflow-hidden pt-0">
                <img
                  src={`https://tarot.free${slot.card.image}`}
                  alt={slot.card.name}
                  className={`h-48 w-full object-cover ${slot.reversed ? "rotate-180" : ""}`}
                />
                <CardHeader>
                  <CardTitle className="text-primary text-base">{positionName(slot.position)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium">
                    {slot.card.name}
                    {slot.reversed && <Badge variant="secondary" className="ml-2">invertida</Badge>}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {(slot.reversed ? slot.card.keywords_reversed : slot.card.keywords_upright)?.join(", ")}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          {result.interpretation && (
            <Card className="border-l-4 border-l-accent">
              <CardHeader>
                <CardTitle>Interpretación de IA</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{result.interpretation}</p>
              </CardContent>
            </Card>
          )}
          {typeof result.credits === "number" && (
            <p className="text-xs text-muted-foreground">Créditos Tarot.Free restantes: {result.credits}</p>
          )}
        </>
      )}
    </div>
  );
}

function parseCardName(raw) {
  const reversed = raw.endsWith(" (invertida)");
  const name = reversed ? raw.slice(0, -" (invertida)".length) : raw;
  return { name, reversed, card: cards.find((c) => c.name === name) };
}

function CardLightbox({ entry, onClose }) {
  if (!entry) return null;
  const { card, name, reversed } = entry;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-sm overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {name}
            {reversed && <Badge variant="secondary">invertida</Badge>}
          </DialogTitle>
        </DialogHeader>
        {card?.image && (
          <img
            src={card.image}
            alt={name}
            className={`mx-auto max-h-[55vh] w-auto rounded-lg object-contain ${reversed ? "rotate-180" : ""}`}
          />
        )}
        {card?.keywords && (
          <p className="text-sm text-muted-foreground">
            {reversed && <span className="italic">Invertida — bloqueo o exceso de: </span>}
            {card.keywords.join(" · ")}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Historial({ isAdmin, onReuse }) {
  const [readings, setReadings] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [personFilter, setPersonFilter] = useState("");

  useEffect(() => {
    fetchReadings()
      .then(setReadings)
      .catch(() => setError("No se pudo cargar el historial."));
  }, []);

  function copyLink(id) {
    const url = `${window.location.origin}/r/${id}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copiado");
  }

  function onSaved(updated) {
    setReadings((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setEditing(null);
  }

  async function confirmAndDelete() {
    const id = confirmDelete;
    setConfirmDelete(null);
    try {
      await deleteReading(id);
      setReadings((prev) => prev.filter((r) => r.id !== id));
      toast.success("Lectura eliminada");
    } catch {
      toast.error("No se pudo eliminar la lectura");
    }
  }

  if (error) return <p className="text-destructive">{error}</p>;
  if (!readings) return <p className="text-muted-foreground">Cargando...</p>;
  if (readings.length === 0) return <p className="text-muted-foreground">Todavía no hay lecturas guardadas.</p>;

  const filtered = personFilter
    ? readings.filter((r) => r.person.toLowerCase().includes(personFilter.toLowerCase()))
    : readings;

  return (
    <div className="space-y-4">
      <Input
        value={personFilter}
        onChange={(e) => setPersonFilter(e.target.value)}
        placeholder="Filtrar por persona..."
        className="max-w-xs"
      />
      {filtered.length === 0 && (
        <p className="text-muted-foreground">Ninguna lectura coincide con "{personFilter}".</p>
      )}
      {filtered.map((r) => {
        const { breakdown, summary } = splitSynthesis(r.synthesis);
        const displayDate = r.reading_date
          ? new Date(r.reading_date).toLocaleDateString()
          : new Date(r.created_at).toLocaleDateString();

        return (
          <Card key={r.id}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <strong>{r.person}</strong>
                  <Badge variant="secondary">{displayDate}</Badge>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="ghost" size="icon-sm">
                        <MoreHorizontal />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onReuse(r)}>
                      <RefreshCw />
                      Re-tirar
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(r.id)}>
                        <Trash2 />
                        Eliminar
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {r.question && (
                <blockquote className="flex items-start gap-2 border-l-2 border-primary/50 pl-3 mb-4 text-lg italic">
                  <Quote className="size-4 shrink-0 mt-1.5 text-primary/60" aria-hidden="true" />
                  <span className="first-letter:uppercase">{r.question}</span>
                </blockquote>
              )}

              <div className="flex flex-wrap gap-4 mb-4">
                {r.cards.map((raw, i) => {
                  const entry = parseCardName(raw);
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!entry.card}
                      onClick={() => entry.card && setLightbox(entry)}
                      className="flex flex-col items-center gap-1 text-center disabled:cursor-default"
                    >
                      {entry.card ? (
                        <img
                          src={entry.card.image}
                          alt={entry.name}
                          className={`h-40 w-28 rounded object-cover border border-border transition-transform hover:-translate-y-1 hover:shadow-lg ${
                            entry.reversed ? "rotate-180" : ""
                          }`}
                        />
                      ) : (
                        <div className="h-40 w-28 rounded border border-dashed border-border" />
                      )}
                      <span className="text-xs text-muted-foreground">#{i + 1}</span>
                      <span className="flex items-center gap-1 text-xs font-medium">
                        {entry.name}
                        {entry.reversed && <RotateCcw className="size-3 text-accent" aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {breakdown.length > 0 && (
                  <div className="space-y-1">
                    {breakdown.map((line, i) => (
                      <p key={i} className="text-sm text-muted-foreground whitespace-pre-line">
                        {line}
                      </p>
                    ))}
                  </div>
                )}
                {summary && (
                  <div className="border-l-4 border-l-accent bg-muted/30 rounded-r-md p-3">
                    <p className="whitespace-pre-line">{summary}</p>
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => copyLink(r.id)}>
                  <Link2 />
                  Copiar link para compartir
                </Button>
                {isAdmin && (
                  <Button variant="ghost" size="sm" onClick={() => setEditing(r)}>
                    <Pencil />
                    Editar
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {editing && (
        <EditReadingDialog reading={editing} onClose={() => setEditing(null)} onSaved={onSaved} />
      )}

      <CardLightbox entry={lightbox} onClose={() => setLightbox(null)} />

      <AlertDialog open={!!confirmDelete} onOpenChange={(open) => !open && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar esta lectura?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El link para compartir dejará de funcionar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmAndDelete}>
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EditReadingDialog({ reading, onClose, onSaved }) {
  const [person, setPerson] = useState(reading.person);
  const [question, setQuestion] = useState(reading.question || "");
  const [date, setDate] = useState(
    reading.reading_date ? new Date(reading.reading_date).toISOString().slice(0, 10) : ""
  );
  const initialSlots = reading.cards
    .map((raw) => {
      const reversed = raw.endsWith(" (invertida)");
      const name = reversed ? raw.slice(0, -" (invertida)".length) : raw;
      const card = cards.find((c) => c.name === name);
      return card ? { id: String(card.id), reversed } : null;
    })
    .filter(Boolean);
  const [count, setCount] = useState(Math.max(1, initialSlots.length));
  const [slots, setSlots] = useState(() => {
    const next = [...initialSlots];
    while (next.length < count) next.push({ id: "", reversed: false });
    return next;
  });
  const [synthesis, setSynthesis] = useState(reading.synthesis);
  const [error, setError] = useState("");

  function setCountAndResize(n) {
    const clamped = Math.min(Math.max(1, n), 10);
    setCount(clamped);
    setSlots((prev) => {
      const next = prev.slice(0, clamped);
      while (next.length < clamped) next.push({ id: "", reversed: false });
      return next;
    });
  }

  function updateSlot(index, patch) {
    setSlots((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const selectedCards = slots
      .map((s) => ({ card: cards.find((c) => String(c.id) === s.id), reversed: s.reversed }))
      .filter((s) => s.card);
    if (selectedCards.length === 0) {
      setError("Elige al menos una carta.");
      return;
    }
    try {
      const updated = await updateReading(reading.id, {
        person: person || "Sin nombre",
        question,
        cards: selectedCards.map(cardLabel),
        synthesis,
        reading_date: date || null,
      });
      onSaved(updated);
    } catch {
      setError("No se pudo guardar el cambio.");
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] w-full overflow-y-auto sm:max-w-lg md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar lectura</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="field">
              <Label>Persona</Label>
              <Input value={person} onChange={(e) => setPerson(e.target.value)} />
            </div>
            <div className="field">
              <Label>Pregunta</Label>
              <Input value={question} onChange={(e) => setQuestion(e.target.value)} />
            </div>
            <div className="field">
              <Label>Fecha</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <Label>Cantidad de cartas</Label>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="icon-sm" onClick={() => setCountAndResize(count - 1)}>
                  <Minus />
                </Button>
                <span className="w-6 text-center">{count}</span>
                <Button type="button" variant="outline" size="icon-sm" onClick={() => setCountAndResize(count + 1)}>
                  <Plus />
                </Button>
              </div>
            </div>
          </div>
          <div className="field">
            <Label>Cartas</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {slots.map((slot, i) => (
                <CardSlotSelect
                  key={i}
                  index={i}
                  value={slot.id}
                  reversed={slot.reversed}
                  onChange={(v) => updateSlot(i, { id: v })}
                  onReversedChange={(r) => updateSlot(i, { reversed: r })}
                />
              ))}
            </div>
          </div>
          <div className="field">
            <Label>Resultado</Label>
            <Textarea rows={4} value={synthesis} onChange={(e) => setSynthesis(e.target.value)} />
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              <Check />
              Guardar cambios
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
