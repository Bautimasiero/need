"use client";
import { useEffect, useState } from "react";
import { authService } from "../services/authService";
import { profileService } from "../services/profileService";
import { ageFrom } from "../lib/age";

// Perfil completo = lo que exige la versión final (los perfiles viejos lo completan al entrar).
export function isProfileComplete(p) {
  return Boolean(
    p?.displayName && p?.needs?.length && p?.offers?.length
    && p?.photo && p?.availability?.length && p?.birthDate && p?.age >= 18,
  );
}

// Sesión + perfil del usuario logueado (público + fecha de nacimiento privada).
// status: "loading" | "signedOut" | "signedIn"
export function useSession() {
  const [status, setStatus] = useState("loading");
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => authService.onChange(async (user) => {
    if (!user) {
      setProfile(null);
      setStatus("signedOut");
      return;
    }
    setStatus("loading");
    try {
      const [pub, birthDate] = await Promise.all([
        profileService.get(user.uid),
        profileService.getBirthDate(user.uid).catch(() => null),
      ]);
      const p = { ...pub, birthDate, email: user.email };
      // Si cumplió años desde la última vez, actualiza la edad pública.
      const age = ageFrom(birthDate);
      if (isProfileComplete(p) && age !== p.age) {
        p.age = age;
        profileService.syncAge(user.uid, age).catch(() => {});
      }
      setProfile(p);
      setError("");
    } catch {
      setProfile({ id: user.uid, email: user.email });
      setError("No pudimos cargar tu perfil. Revisá tu conexión.");
    }
    setStatus("signedIn");
  }), []);

  return { status, profile, setProfile, isComplete: isProfileComplete(profile), error };
}
