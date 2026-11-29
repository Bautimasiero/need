// Catálogo normalizado: el matching depende de que todos usen las mismas etiquetas.
// No cambies los textos de SKILLS: los perfiles guardados en Firestore los usan tal cual.
export const SKILLS = [
  "Reparar bicicletas", "Cocina", "Repostería", "Inglés", "Programación", "Diseño gráfico",
  "Fotografía", "Guitarra", "Plomería", "Electricidad", "Carpintería", "Jardinería",
  "Costura", "Clases de matemática", "Entrenamiento físico", "Mudanzas / flete",
  "Cuidado de mascotas", "Redacción y corrección", "Contabilidad básica", "Idiomas (portugués)",
];

// Agrupación solo visual: cada etiqueta aparece en una única categoría.
export const CATEGORIES = [
  { id: "oficios", label: "Oficios", skills: ["Reparar bicicletas", "Plomería", "Electricidad", "Carpintería", "Mudanzas / flete"] },
  { id: "hogar", label: "Hogar", skills: ["Cocina", "Repostería", "Jardinería", "Costura"] },
  { id: "clases", label: "Idiomas y clases", skills: ["Inglés", "Idiomas (portugués)", "Clases de matemática", "Programación", "Contabilidad básica"] },
  { id: "creatividad", label: "Creatividad", skills: ["Diseño gráfico", "Fotografía", "Guitarra", "Redacción y corrección"] },
  { id: "cuidados", label: "Cuidados", skills: ["Cuidado de mascotas", "Entrenamiento físico"] },
];

// Normaliza para buscar sin importar tildes ni mayúsculas ("plomeria" encuentra "Plomería").
export const normalize = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
