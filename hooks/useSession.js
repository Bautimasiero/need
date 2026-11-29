"use client";
import { useEffect, useState } from "react";
import { authService } from "../services/authService";
import { profileService } from "../services/profileService";

// Sesión + perfil del usuario logueado.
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
      setProfile({ ...(await profileService.get(user.uid)), email: user.email });
      setError("");
    } catch {
      setProfile({ id: user.uid, email: user.email });
      setError("No pudimos cargar tu perfil. Revisá tu conexión.");
    }
    setStatus("signedIn");
  }), []);

  const isComplete = Boolean(profile?.displayName && profile?.needs?.length && profile?.offers?.length);

  return { status, profile, setProfile, isComplete, error };
}
