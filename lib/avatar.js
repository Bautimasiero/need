// Avatar sin Firebase Storage: iniciales + un color estable derivado del uid.
// Tonos tierra de Mendoza, todos con contraste AA contra texto crema (#FBF6EC).
const TONES = ["#7A3B2E", "#2F5D62", "#5B4A8A", "#6B5B1F", "#8A3F5C", "#35603A", "#3E4F7A", "#7A4A1C"];

export function avatarColor(uid = "") {
  let h = 0;
  for (let i = 0; i < uid.length; i++) h = (h * 31 + uid.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
}

export function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
