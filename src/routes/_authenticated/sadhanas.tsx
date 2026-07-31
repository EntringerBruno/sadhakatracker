import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { ProgressBar } from "@/components/progress-meter";
import { Button } from "@/components/ui/button";
import { formatNumber, logsQuery, sadhanasQuery, totalMantras } from "@/lib/sadhana";

export const Route = createFileRoute("/_authenticated/sadhanas")({
  head: () => ({
    meta: [
      { title: "Minhas Sadhanas — Sadhana Tracker" },
      {
        name: "description",
        content: "Todas as suas sadhanas ativas, com meta, mantra e progresso acumulado.",
      },
      { property: "og:title", content: "Minhas Sadhanas — Sadhana Tracker" },
      { property: "og:description", content: "Suas práticas ativas em uma lista silenciosa." },
    ],
  }),
  component: SadhanasPage,
});

function SadhanasPage() {
  const sadhanas = useQuery(sadhanasQuery);
  const logs = useQuery(logsQuery);
  const allLogs = logs.data ?? [];

  return (
    <main className="space-y-10">
      <header className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
            Práticas
          </p>
          <h1 className="font-serif text-3xl">Minhas Sadhanas</h1>
        </div>
        <Button asChild variant="outline" className="text-xs uppercase tracking-widest-sm">
          <Link to="/nova-sadhana">Nova</Link>
        </Button>
      </header>

      {(sadhanas.data ?? []).length === 0 && !sadhanas.isLoading ? (
        <p className="text-sm text-muted-foreground">Nenhuma sadhana cadastrada ainda.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {(sadhanas.data ?? []).map((sadhana) => {
            const feitos = totalMantras(allLogs, sadhana.id);
            return (
              <Link
                key={sadhana.id}
                to="/sadhana/$id"
                params={{ id: sadhana.id }}
                className="space-y-5 border border-border p-6 transition-colors hover:bg-accent"
              >
                <div className="space-y-1">
                  <h2 className="font-serif text-xl">{sadhana.nome_sadhana}</h2>
                  <p className="text-xs text-muted-foreground">{sadhana.mantra_executado}</p>
                </div>
                <ProgressBar feitos={feitos} meta={sadhana.meta_total_mantras} />
                <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
                  {formatNumber(Math.floor(feitos / 108))} voltas acumuladas
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}