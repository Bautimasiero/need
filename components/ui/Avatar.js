import { avatarColor, initials } from "../../lib/avatar";

// Foto de perfil. Si la persona todavía no subió una (perfil viejo), se muestran sus iniciales.
export function Avatar({ uid, name, photo, size = 48, label }) {
  const style = { width: size, height: size, background: avatarColor(uid), fontSize: Math.round(size * 0.4) };
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="avatar photo" src={photo} width={size} height={size} style={style} alt={label || ""} />
    );
  }
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return <span className="avatar" style={style} {...a11y}>{initials(name)}</span>;
}
