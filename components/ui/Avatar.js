import { avatarColor, initials } from "../../lib/avatar";

// Avatar generado: iniciales sobre un color estable derivado del uid.
export function Avatar({ uid, name, size = 48, label }) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, background: avatarColor(uid), fontSize: Math.round(size * 0.4) }}
      {...a11y}
    >
      {initials(name)}
    </span>
  );
}
