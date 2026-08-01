import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { LANGS, useT } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => ({
    meta: [
      { title: "Profile — Sadhana Tracker" },
      {
        name: "description",
        content: "Adjust your name, username, language and visual theme in Sadhana Tracker.",
      },
      { property: "og:title", content: "Profile — Sadhana Tracker" },
      { property: "og:description", content: "Your details, language and theme preferences." },
    ],
  }),
  component: PerfilPage,
});

function PerfilPage() {
  const { profile, user, refreshProfile, theme, setTheme, lang, setLang } = useAuth();
  const { t } = useT();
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
      toast.error(t("profile.errorName"));
      return;
    }
    if (!/^[a-z0-9_.]{3,30}$/.test(username.trim().toLowerCase())) {
      toast.error(t("profile.errorUsername"));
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
          ? t("profile.usernameTaken")
          : t("profile.saveFailed"),
      );
      return;
    }
    await refreshProfile();
    toast.success(t("profile.saved"));
  }

  return (
    <main className="mx-auto max-w-md space-y-10">
      <header className="space-y-2">
        <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
          {t("profile.eyebrow")}
        </p>
        <h1 className="font-serif text-3xl">{t("profile.title")}</h1>
        <p className="text-sm text-muted-foreground">{user?.email}</p>
      </header>

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="full_name" className="text-xs uppercase tracking-widest-sm">
            {t("profile.fullName")}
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
            {t("profile.username")}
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
          {saving ? t("common.saving") : t("common.save")}
        </Button>
      </form>

      <section className="space-y-4 border-t border-border pt-8">
        <h2 className="font-serif text-2xl">{t("profile.languageTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("profile.languageLede")}</p>
        <div className="flex gap-3">
          {LANGS.map((option) => (
            <Button
              key={option.value}
              variant={lang === option.value ? "default" : "outline"}
              className="text-xs uppercase tracking-widest-sm"
              onClick={() => {
                setLang(option.value);
                toast.success(option.value === "pt-BR" ? "Idioma atualizado." : "Language updated.");
              }}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-border pt-8">
        <h2 className="font-serif text-2xl">{t("profile.themeTitle")}</h2>
        <div className="flex gap-3">
          <Button
            variant={theme === "dark" ? "default" : "outline"}
            className="text-xs uppercase tracking-widest-sm"
            onClick={() => setTheme("dark")}
          >
            {t("profile.themeDark")}
          </Button>
          <Button
            variant={theme === "light" ? "default" : "outline"}
            className="text-xs uppercase tracking-widest-sm"
            onClick={() => setTheme("light")}
          >
            {t("profile.themeLight")}
          </Button>
        </div>
      </section>
    </main>
  );
}