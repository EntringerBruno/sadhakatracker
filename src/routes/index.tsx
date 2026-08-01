import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sadhana Tracker — track your daily mantra practice" },
      {
        name: "description",
        content:
          "Minimalist app to log rounds on the Rudraksha mala, add up mantras (108 per round) and follow your Sadhana progress.",
      },
      { property: "og:title", content: "Sadhana Tracker" },
      {
        property: "og:description",
        content: "One round on the mala = 108 mantras. Log it, track it, contemplate.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { session, loading } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && session) void navigate({ to: "/dashboard", replace: true });
  }, [loading, session, navigate]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
        {t("landing.eyebrow")}
      </p>
      <h1 className="mt-6 max-w-xl font-serif text-4xl leading-tight sm:text-5xl">
        {t("brand.name")}
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {t("landing.lede")}
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg" className="uppercase tracking-widest-sm text-xs">
          <Link to="/cadastro">{t("landing.signUp")}</Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="uppercase tracking-widest-sm text-xs"
        >
          <Link to="/login">{t("landing.signIn")}</Link>
        </Button>
      </div>
    </main>
  );
}
