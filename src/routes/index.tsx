import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sadhana Tracker — acompanhe sua prática diária de mantras" },
      {
        name: "description",
        content:
          "App minimalista para registrar voltas no mala Rudraksha, somar mantras (108 por volta) e acompanhar o progresso da sua Sadhana.",
      },
      { property: "og:title", content: "Sadhana Tracker" },
      {
        property: "og:description",
        content: "Uma volta no mala = 108 mantras. Registre, acompanhe, contemple.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && session) void navigate({ to: "/dashboard", replace: true });
  }, [loading, session, navigate]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
        Om · 108 · Rudraksha
      </p>
      <h1 className="mt-6 max-w-xl font-serif text-4xl leading-tight sm:text-5xl">
        Sadhana Tracker
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
        Registre suas voltas no mala. Cada volta são 108 mantras — somados
        automaticamente ao seu caminho até a meta.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg" className="uppercase tracking-widest-sm text-xs">
          <Link to="/cadastro">Criar conta</Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="uppercase tracking-widest-sm text-xs"
        >
          <Link to="/login">Entrar</Link>
        </Button>
      </div>
    </main>
  );
}
