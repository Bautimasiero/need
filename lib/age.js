// Edad a partir de la fecha de nacimiento. La fecha se maneja como "AAAA-MM-DD"
// (lo que da <input type="date">) y se guarda como Timestamp a medianoche UTC.
export const MIN_AGE = 18;

export function parseISODate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCMonth() === mo - 1 && date.getUTCDate() === d ? date : null;
}

export function toISODate(date) {
  return date ? date.toISOString().slice(0, 10) : "";
}

export function ageFrom(birth, today = new Date()) {
  if (!birth) return null;
  let age = today.getFullYear() - birth.getUTCFullYear();
  const m = today.getMonth() - birth.getUTCMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getUTCDate())) age--;
  return age;
}

// Valida la fecha escrita y devuelve un mensaje de error (o "" si está bien).
export function birthDateError(iso) {
  if (!iso) return "Contanos tu fecha de nacimiento.";
  const d = parseISODate(iso);
  if (!d || d.getUTCFullYear() < 1900) return "Esa fecha no parece válida.";
  if (d > new Date()) return "La fecha no puede ser en el futuro.";
  if (ageFrom(d) < MIN_AGE) return "Need es solo para mayores de 18 años. Vas a poder sumarte cuando los cumplas.";
  return "";
}

// Máximo para el selector de fecha: hoy hace 18 años.
export function maxBirthISO(today = new Date()) {
  const d = new Date(Date.UTC(today.getFullYear() - MIN_AGE, today.getMonth(), today.getDate()));
  return toISODate(d);
}
