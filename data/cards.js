// Mazo completo de tarot (78 cartas): 22 Arcanos Mayores + 56 Arcanos Menores.
const majors = [
  ["El Loco", ["comienzos", "espontaneidad", "libertad"], "Representa nuevos comienzos, dar el salto hacia lo desconocido con fe y espontaneidad."],
  ["El Mago", ["voluntad", "creación", "habilidad"], "Simboliza el poder de manifestar: tienes las herramientas y la voluntad para crear lo que te propongas."],
  ["La Sacerdotisa", ["intuición", "misterio", "subconsciente"], "Invita a escuchar la intuición y lo que aún no es visible ni racional."],
  ["La Emperatriz", ["abundancia", "fertilidad", "cuidado"], "Habla de abundancia, creatividad y el cuidado que nutre lo que estás construyendo."],
  ["El Emperador", ["estructura", "autoridad", "estabilidad"], "Representa orden, estructura y la autoridad necesaria para sostener un proyecto."],
  ["El Hierofante", ["tradición", "aprendizaje", "normas"], "Simboliza las tradiciones, instituciones y enseñanzas que guían el camino."],
  ["Los Enamorados", ["unión", "elección", "valores"], "Habla de uniones, elecciones importantes y la alineación con tus valores."],
  ["El Carro", ["determinación", "control", "avance"], "Representa avanzar con determinación y control pese a fuerzas opuestas."],
  ["La Fuerza", ["coraje", "paciencia", "dominio interior"], "Simboliza el coraje suave: dominar los impulsos con paciencia en vez de fuerza bruta."],
  ["El Eremita", ["introspección", "soledad", "guía interior"], "Invita a la introspección y a buscar respuestas en la soledad y la reflexión."],
  ["La Rueda de la Fortuna", ["ciclos", "destino", "cambio"], "Habla de los ciclos de la vida, el cambio inevitable y los giros del destino."],
  ["La Justicia", ["equilibrio", "verdad", "consecuencias"], "Representa el equilibrio, la verdad y que las acciones tienen consecuencias justas."],
  ["El Colgado", ["pausa", "nueva perspectiva", "rendición"], "Simboliza la pausa necesaria para ver las cosas desde otro ángulo."],
  ["La Muerte", ["final", "transformación", "renacimiento"], "Representa el final de una etapa que abre paso a una transformación necesaria."],
  ["La Templanza", ["equilibrio", "paciencia", "armonía"], "Habla de mezclar los opuestos con paciencia hasta lograr armonía."],
  ["El Diablo", ["apego", "tentación", "ataduras"], "Simboliza apegos, tentaciones y ataduras que limitan la libertad."],
  ["La Torre", ["ruptura", "revelación", "caos súbito"], "Representa una ruptura súbita que derriba lo falso para revelar la verdad."],
  ["La Estrella", ["esperanza", "sanación", "inspiración"], "Habla de esperanza, sanación e inspiración después de la tormenta."],
  ["La Luna", ["ilusión", "miedo", "subconsciente"], "Simboliza ilusiones, miedos ocultos y mensajes del subconsciente."],
  ["El Sol", ["éxito", "vitalidad", "claridad"], "Representa éxito, vitalidad y una claridad radiante sobre el camino."],
  ["El Juicio", ["renovación", "llamado", "evaluación"], "Habla de un llamado a renovarse tras evaluar honestamente el pasado."],
  ["El Mundo", ["culminación", "plenitud", "logro"], "Simboliza la culminación de un ciclo y la plenitud de lo logrado."],
];

const suits = [
  { name: "Bastos", slug: "wands", theme: ["acción", "pasión", "energía creativa"] },
  { name: "Copas", slug: "cups", theme: ["emociones", "vínculos", "intuición"] },
  { name: "Espadas", slug: "swords", theme: ["pensamiento", "conflicto", "claridad mental"] },
  { name: "Oros", slug: "pentacles", theme: ["recursos", "trabajo", "seguridad material"] },
];

const ranks = [
  ["Ace", "ace", "el impulso inicial"],
  ["Dos", "two", "el primer equilibrio o decisión"],
  ["Tres", "three", "la primera expansión o colaboración"],
  ["Cuatro", "four", "la estabilidad o pausa"],
  ["Cinco", "five", "el conflicto o la pérdida"],
  ["Seis", "six", "la armonía recuperada"],
  ["Siete", "seven", "la prueba o la estrategia"],
  ["Ocho", "eight", "el movimiento rápido"],
  ["Nueve", "nine", "la cercanía a la meta, con cansancio"],
  ["Diez", "ten", "la culminación, para bien o saturación"],
  ["Sota", "page", "el aprendizaje y la curiosidad"],
  ["Caballero", "knight", "la acción decidida"],
  ["Reina", "queen", "el dominio sereno"],
  ["Rey", "king", "el dominio firme"],
];

// Slugs de los 22 arcanos mayores en el mismo orden que `majors`, para armar
// la URL de imagen (tarot.free aloja el arte en /static/cards/<slug>.webp).
const majorSlugs = [
  "the-fool", "the-magician", "the-high-priestess", "the-empress", "the-emperor",
  "the-hierophant", "the-lovers", "the-chariot", "strength", "the-hermit",
  "wheel-of-fortune", "justice", "the-hanged-man", "death", "temperance",
  "the-devil", "the-tower", "the-star", "the-moon", "the-sun", "judgement", "the-world",
];

const IMAGE_BASE = "https://tarot.free/static/cards";

let id = 0;
const cards = majors.map(([name, keywords, meaning], i) => ({
  id: id++,
  name,
  keywords,
  meaning,
  image: `${IMAGE_BASE}/${majorSlugs[i]}.webp`,
}));

for (const suit of suits) {
  for (const [rankName, rankSlug, rankMeaning] of ranks) {
    const name = `${rankName} de ${suit.name}`;
    const keywords = [...suit.theme];
    const meaning = `Combina la energía de ${suit.theme[0]} con ${rankMeaning}.`;
    const image = `${IMAGE_BASE}/${rankSlug}-of-${suit.slug}.webp`;
    cards.push({ id: id++, name, keywords, meaning, image });
  }
}

export default cards;
