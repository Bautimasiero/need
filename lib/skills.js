// Catálogo normalizado: el matching depende de que todos usen las mismas etiquetas.
// No cambies los textos de SKILLS: los perfiles guardados en Firestore los usan tal cual.
export const SKILLS = [
  "Reparar bicicletas", "Cocina", "Repostería", "Inglés", "Programación", "Diseño gráfico",
  "Fotografía", "Guitarra", "Plomería", "Electricidad", "Carpintería", "Jardinería",
  "Costura", "Clases de matemática", "Entrenamiento físico", "Mudanzas / flete",
  "Cuidado de mascotas", "Redacción y corrección", "Contabilidad básica", "Idiomas (portugués)",
  // Cosas para prestar o regalar (versión final): se cruzan igual que las habilidades.
  "Herramientas", "Libros y apuntes", "Ropa y calzado", "Muebles", "Plantas y plantines",
  "Electrodomésticos", "Juguetes y cosas de bebé", "Bicicleta o monopatín",
];

// Etiquetas que son cosas (no habilidades): se muestran con un ícono propio.
export const THINGS = [
  "Herramientas", "Libros y apuntes", "Ropa y calzado", "Muebles", "Plantas y plantines",
  "Electrodomésticos", "Juguetes y cosas de bebé", "Bicicleta o monopatín",
];

// Agrupación solo visual: cada etiqueta aparece en una única categoría.
export const CATEGORIES = [
  { id: "oficios", label: "Oficios", skills: ["Reparar bicicletas", "Plomería", "Electricidad", "Carpintería", "Mudanzas / flete"] },
  { id: "hogar", label: "Hogar", skills: ["Cocina", "Repostería", "Jardinería", "Costura"] },
  { id: "clases", label: "Idiomas y clases", skills: ["Inglés", "Idiomas (portugués)", "Clases de matemática", "Programación", "Contabilidad básica"] },
  { id: "creatividad", label: "Creatividad", skills: ["Diseño gráfico", "Fotografía", "Guitarra", "Redacción y corrección"] },
  { id: "cuidados", label: "Cuidados", skills: ["Cuidado de mascotas", "Entrenamiento físico"] },
  { id: "cosas", label: "Para prestar o regalar", skills: THINGS },
];

// Normaliza para buscar sin importar tildes ni mayúsculas ("plomeria" encuentra "Plomería").
export const normalize = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
