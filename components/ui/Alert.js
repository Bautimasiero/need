import { CircleAlert } from "lucide-react";

// Mensaje de error: siempre con ícono + texto (no depende solo del color).
export function Alert({ children }) {
  if (!children) return null;
  return (
    <div className="alert" role="alert">
      <CircleAlert size={18} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
