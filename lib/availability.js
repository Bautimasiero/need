// Disponibilidad horaria: grilla de días × franjas. Se guarda como ids "lun-manana".
export const DAYS = [
  { id: "lun", short: "Lun", label: "Lunes" },
  { id: "mar", short: "Mar", label: "Martes" },
  { id: "mie", short: "Mié", label: "Miércoles" },
  { id: "jue", short: "Jue", label: "Jueves" },
  { id: "vie", short: "Vie", label: "Viernes" },
  { id: "sab", short: "Sáb", label: "Sábado" },
  { id: "dom", short: "Dom", label: "Domingo" },
];

export const SLOTS = [
  { id: "manana", label: "Mañana", hint: "8 a 13 h" },
  { id: "tarde", label: "Tarde", hint: "13 a 19 h" },
  { id: "noche", label: "Noche", hint: "19 a 23 h" },
];

export const slotId = (day, slot) => `${day}-${slot}`;

// Atajos para no tener que marcar casillero por casillero.
export const PRESETS = [
  { label: "Días de semana a la tarde", ids: ["lun", "mar", "mie", "jue", "vie"].map((d) => slotId(d, "tarde")) },
  { label: "Fines de semana", ids: ["sab", "dom"].flatMap((d) => SLOTS.map((s) => slotId(d, s.id))) },
];

// Resumen legible: "Lun a Vie · tarde · Sáb y Dom · mañana".
// Agrupa los días que comparten exactamente las mismas franjas.
export function summarize(ids = []) {
  if (!ids.length) return "";
  const byDay = DAYS.map((d) => ({
    day: d,
    slots: SLOTS.filter((s) => ids.includes(slotId(d.id, s.id))).map((s) => s.label.toLowerCase()),
  })).filter((x) => x.slots.length);

  const groups = [];
  for (const x of byDay) {
    const key = x.slots.join(", ");
    const last = groups[groups.length - 1];
    const consecutive = last && DAYS.indexOf(last.days[last.days.length - 1]) === DAYS.indexOf(x.day) - 1;
    if (last && last.key === key && consecutive) last.days.push(x.day);
    else groups.push({ key, days: [x.day] });
  }
  return groups.map((g) => {
    const d = g.days;
    const days = d.length === 1 ? d[0].short
      : d.length === 2 ? `${d[0].short} y ${d[1].short}`
        : `${d[0].short} a ${d[d.length - 1].short}`;
    return `${days} · ${g.key.replace(/, ([^,]*)$/, " y $1")}`;
  }).join(" — ");
}
