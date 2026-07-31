import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => ({
    meta: [
      { title: "Perfil — Sadhana Tracker" },
      {
        name: "description",
        content: "Ajuste seu nome, nome de usuário e tema visual do Sadhana Tracker.",
      },
      { property: "og:title", content: "Perfil — Sadhana Tracker" },
      { property: "og:description", content: "Seus dados e preferências de tema." },
    ],
  }),
  component: PerfilPage,
});

function PerfilPage() {
  const { profile, user, refreshProfile, theme, setTheme } = useAuth();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setUsername(profile.username);
    }
  }, [profile]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (fullName.trim().length < 2) {
      toast.error("Informe seu nome completo.");
      return;
    }
    if (!/^[a-z0-9_.]{3,30}$/.test(username.trim().toLowerCase())) {
      toast.error("Nome de usuário inválido (3-30 caracteres, minúsculas).");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        username: username.trim().toLowerCase(),
      })
      .eq("id", user?.id ?? "");
    setSaving(false);
    if (error) {
      toast.error(
        error.code === "23505" || error.message.includes("duplicate")
          ? "Este nome de usuário já está em uso."
          : "Não foi possível salvar o perfil.",
      );
      return;
    }
    await refreshProfile();
    toast.success("Perfil atualizado.");
  }

  return (
    <main className="mx-auto max-w-md space-y-10">
      <header className="space-y-2">
        <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
          Conta
        </p>
        <h1 className="font-serif text-3xl">Perfil</h1>
        <p className="text-sm text-muted-foreground">{user?.email}</p>
      </header>

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="full_name" className="text-xs uppercase tracking-widest-sm">
            Nome completo
          </Label>
          <Input
            id="full_name"
            value={fullName}
            maxLength={120}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="username" className="text-xs uppercase tracking-widest-sm">
            Nome de usuário
          </Label>
          <Input
            id="username"
            value={username}
            maxLength={30}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <Button
          type="submit"
          className="text-xs uppercase tracking-widest-sm"
          disabled={saving}
        >
          {saving ? "Salvando…" : "Salvar"}
        </Button>
      </form>

      <section className="space-y-4 border-t border-border pt-8">
        <h2 className="font-serif text-2xl">Tema</h2>
        <div className="flex gap-3">
          <Button
            variant={theme === "dark" ? "default" : "outline"}
            className="text-xs uppercase tracking-widest-sm"
            onClick={() => setTheme("dark")}
          >
            Ultra Dark
          </Button>
          <Button
            variant={theme === "light" ? "default" : "outline"}
            className="text-xs uppercase tracking-widest-sm"
            onClick={() => setTheme("light")}
          >
            Branco
          </Button>
        </div>
      </section>
    </main>
  );
}