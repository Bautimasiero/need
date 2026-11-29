// Marca: dos mitades que encajan (Ofrezco + Necesito) y el nombre en Gloock.
export function LogoMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M20 3a17 17 0 0 1 0 34Z" fill="var(--need)" />
      <path d="M20 3a17 17 0 0 0 0 34Z" fill="var(--offer)" />
      <circle cx="20" cy="20" r="5.5" fill="var(--offer)" />
    </svg>
  );
}

export function Logo({ size = 34 }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      <span className="logo-word">Need</span>
    </span>
  );
}
