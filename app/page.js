"use client";
import { useMemo, useState } from "react";
import { isConfigured } from "../lib/firebase";
import { useSession } from "../hooks/useSession";
import { useMatches } from "../hooks/useMatches";
import { useBlocks } from "../hooks/useBlocks";
import { authService } from "../services/authService";
import { Welcome } from "../components/Welcome";
import { AuthScreen } from "../components/AuthScreen";
import { ProfileEditor } from "../components/ProfileEditor";
import { AppShell } from "../components/AppShell";
import { Discover } from "../components/Discover";
import { Matches } from "../components/Matches";
import { ProfileView } from "../components/ProfileView";
import { LoadingScreen, ConfigMissing } from "../components/StatusScreens";
import { Logo } from "../components/ui/Logo";
import { useToast, ToastRegion } from "../components/ui/Toast";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";

// Punto de entrada: decide qué pantalla mostrar según la sesión y el perfil.
export default function Page() {
  if (!isConfigured) return <ConfigMissing />;
  return <App />;
}

function App() {
  const { status, profile, setProfile, isComplete } = useSession();
  const { toast, notify } = useToast();
  const [publicScreen, setPublicScreen] = useState({ name: "welcome" });

  if (status === "loading") return <LoadingScreen />;

  if (status === "signedOut") {
    return publicScreen.name === "welcome"
      ? <Welcome onRegister={() => setPublicScreen({ name: "auth", mode: "register" })} onLogin={() => setPublicScreen({ name: "auth", mode: "login" })} />
      : <AuthScreen key={publicScreen.mode} initialMode={publicScreen.mode} onBack={() => setPublicScreen({ name: "welcome" })} />;
  }

  if (!isComplete) {
    return (
      <>
        <header className="welcome-top"><Logo /></header>
        <ProfileEditor
          me={profile}
          mode="onboarding"
          onSaved={(p) => { setProfile(p); notify("¡Perfil guardado! Ya podés empezar a descubrir."); }}
        />
        <ToastRegion toast={toast} />
      </>
    );
  }

  return <SignedInApp me={profile} setMe={setProfile} toast={toast} notify={notify} />;
}

function SignedInApp({ me, setMe, toast, notify }) {
  const [tab, setTab] = useState("discover");
  const [openMatch, setOpenMatch] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editorDirty, setEditorDirty] = useState(false);
  const [pendingLeave, setPendingLeave] = useState(null); // acción a ejecutar si confirma salir sin guardar
  const blocks = useBlocks(me.id);
  const { matches } = useMatches(me, blocks);
  const inProgress = useMemo(
    () => (matches || []).filter((m) => !m.completed && !m.blockedByMe && !m.blockedMe).length,
    [matches],
  );

  // Toda salida del editor pasa por acá: si hay cambios sin guardar, primero se pide confirmación.
  const leaveEditor = (action) => {
    const run = () => { setEditing(false); setEditorDirty(false); action?.(); };
    if (editing && editorDirty) setPendingLeave(() => run);
    else run();
  };

  const go = (t) => leaveEditor(() => { setTab(t); if (t !== "matches") setOpenMatch(null); });
  const editProfile = () => { setTab("profile"); setEditing(true); };

  let view;
  if (tab === "discover") {
    view = (
      <Discover
        me={me} blocked={blocks.any} notify={notify} hasMatches={!!matches?.length}
        onEditProfile={editProfile}
        onGoMatches={() => go("matches")}
        onOpenChat={(id) => { setTab("matches"); setOpenMatch(id); }}
      />
    );
  } else if (tab === "matches") {
    view = (
      <Matches
        me={me} matches={matches} openId={openMatch} notify={notify}
        onOpen={setOpenMatch} onClose={() => setOpenMatch(null)} onGoDiscover={() => go("discover")}
      />
    );
  } else if (editing) {
    view = (
      <ProfileEditor
        me={me} mode="edit" onDirtyChange={setEditorDirty}
        onCancel={() => leaveEditor()}
        onSaved={(p) => { setMe(p); setEditorDirty(false); setEditing(false); notify("Cambios guardados."); }}
      />
    );
  } else {
    view = <ProfileView me={me} onEdit={() => setEditing(true)} onSignOut={() => authService.signOut()} />;
  }

  return (
    <AppShell me={me} tab={tab} onTab={go} badge={inProgress} hideNavOnMobile={tab === "matches" && !!openMatch}>
      {view}
      <ToastRegion toast={toast} />
      <ConfirmDialog
        open={!!pendingLeave}
        title="¿Salir sin guardar?"
        tone="danger"
        confirmLabel="Salir sin guardar"
        cancelLabel="Seguir editando"
        onCancel={() => setPendingLeave(null)}
        onConfirm={() => { const run = pendingLeave; setPendingLeave(null); run(); }}
      >
        <p>Cambiaste tu perfil y todavía no guardaste. Si salís ahora, esos cambios se pierden.</p>
      </ConfirmDialog>
    </AppShell>
  );
}
