// Traduce los códigos de Firebase Auth a mensajes humanos.
const MESSAGES = {
  "auth/invalid-credential": "El email o la contraseña no coinciden. Revisalos y probá de nuevo.",
  "auth/wrong-password": "El email o la contraseña no coinciden. Revisalos y probá de nuevo.",
  "auth/user-not-found": "No encontramos una cuenta con ese email. ¿Querés crear una?",
  "auth/invalid-email": "Ese email no parece válido. Fijate que esté bien escrito.",
  "auth/missing-email": "Escribí tu email.",
  "auth/missing-password": "Escribí tu contraseña.",
  "auth/email-already-in-use": "Ya hay una cuenta con ese email. Probá ingresar.",
  "auth/weak-password": "La contraseña tiene que tener al menos 6 caracteres.",
  "auth/too-many-requests": "Hubo muchos intentos seguidos. Esperá unos minutos y probá de nuevo.",
  "auth/network-request-failed": "No pudimos conectarnos. Revisá tu conexión a internet.",
  "auth/user-disabled": "Esta cuenta está deshabilitada. Escribinos si creés que es un error.",
  "auth/operation-not-allowed": "El ingreso con email todavía no está habilitado en este proyecto.",
  "auth/invalid-api-key": "La app no está bien configurada: falta la configuración de Firebase.",
  "auth/configuration-not-found": "La app no está bien configurada: falta la configuración de Firebase.",
};

export function authErrorMessage(error) {
  return MESSAGES[error?.code] || "Algo salió mal. Probá de nuevo en un momento.";
}
