import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Sadhana Tracker" },
      {
        name: "description",
        content: "Sign in to your Sadhana Tracker account and log today's practice.",
      },
      { property: "og:title", content: "Sign in — Sadhana Tracker" },
      { property: "og:description", content: "Sign in and continue your Sadhana." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { session, loading } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && session) void navigate({ to: "/dashboard", replace: true });
  }, [loading, session, navigate]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const schema = z.object({
      email: z.string().trim().email(t("login.errorEmail")).max(255),
      password: z.string().min(6, t("login.errorPassword")).max(72),
    });
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? t("common.invalidData"));
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    setSubmitting(false);
    if (error) {
      toast.error(
        error.message.toLowerCase().includes("confirm")
          ? t("login.errorConfirm")
          : t("login.errorCredentials"),
      );
      return;
    }
    void navigate({ to: "/dashboard", replace: true });
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6">
      <h1 className="font-serif text-3xl">{t("login.title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("login.lede")}
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-xs uppercase tracking-widest-sm">
            {t("login.email")}
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="text-xs uppercase tracking-widest-sm">
            {t("login.password")}
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button
          type="submit"
          className="w-full text-xs uppercase tracking-widest-sm"
          disabled={submitting}
        >
          {submitting ? t("login.submitting") : t("login.submit")}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        {t("login.noAccount")}{" "}
        <Link to="/cadastro" className="text-foreground underline underline-offset-4">
          {t("login.signUpLink")}
        </Link>
      </p>
    </main>
  );
}