// Retrato ilustrado (SVG) para perfiles de ejemplo y de demo. Es claramente un dibujo,
// no una foto de una persona real. Los usuarios reales suben su propia foto.
export function portrait({ bg = "#2f5d62", skin = "#c98e6b", hair = "#2b1d14", shirt = "#a4500f", long = false } = {}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
<rect width="120" height="120" fill="${bg}"/>
${long ? `<path d="M30 62 Q28 26 60 24 Q92 26 90 62 L92 96 L28 96 Z" fill="${hair}"/>` : ""}
<path d="M18 120 Q20 86 60 84 Q100 86 102 120 Z" fill="${shirt}"/>
<rect x="52" y="70" width="16" height="18" rx="6" fill="${skin}"/>
<ellipse cx="60" cy="54" rx="22" ry="25" fill="${skin}"/>
<path d="M37 50 Q38 26 60 26 Q84 26 84 50 Q74 38 60 40 Q46 38 37 50 Z" fill="${hair}"/>
<circle cx="52" cy="56" r="2.4" fill="#211d18"/><circle cx="68" cy="56" r="2.4" fill="#211d18"/>
<path d="M53 66 Q60 71 67 66" stroke="#211d18" stroke-width="2.2" fill="none" stroke-linecap="round"/>
</svg>`;
  return `data:image/svg+xml;base64,${typeof btoa === "function" ? btoa(svg) : Buffer.from(svg).toString("base64")}`;
}
