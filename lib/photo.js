// Foto de perfil sin Firebase Storage: se recorta al centro (cuadrada), se achica a 320 px
// y se guarda como JPEG en base64 dentro del documento del usuario (~20–40 KB).
const SIZE = 320;
const MAX_CHARS = 150000; // margen bajo el límite de las reglas (200.000)

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("load")); };
    img.src = url;
  });
}

export async function fileToPhoto(file) {
  if (!file || !file.type.startsWith("image/")) throw new Error("Elegí un archivo de imagen (JPG, PNG o similar).");
  if (file.size > 15 * 1024 * 1024) throw new Error("La imagen pesa demasiado. Probá con una de menos de 15 MB.");
  let img;
  try { img = await loadImage(file); } catch { throw new Error("No pudimos abrir esa imagen. Probá con otra."); }

  const side = Math.min(img.naturalWidth, img.naturalHeight);
  if (side < 120) throw new Error("La imagen es muy chica. Usá una de al menos 120 × 120 px.");
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fbf6ec";
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, SIZE, SIZE);

  for (const q of [0.82, 0.7, 0.55, 0.4]) {
    const data = canvas.toDataURL("image/jpeg", q);
    if (data.length <= MAX_CHARS) return data;
  }
  throw new Error("No pudimos achicar la imagen lo suficiente. Probá con otra.");
}
