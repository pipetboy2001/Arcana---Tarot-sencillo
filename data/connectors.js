// Plantillas para narrar cómo se combinan dos cartas consecutivas.
const connectors = [
  (a, b) => `${a.name} se une a ${b.name}: ${a.keywords[0]} abre paso a ${b.keywords[0]}.`,
  (a, b) => `Entre ${a.name} y ${b.name} hay un diálogo entre ${a.keywords[0]} y ${b.keywords[0]}.`,
  (a, b) => `${a.name} prepara el terreno para que ${b.name} traiga ${b.keywords[0]}.`,
  (a, b) => `La energía de ${a.keywords[0]} en ${a.name} se mezcla con ${b.keywords[0]} en ${b.name}.`,
  (a, b) => `${a.name} y ${b.name} se refuerzan: ${a.keywords[0]} sostiene a ${b.keywords[0]}.`,
];

export default connectors;
