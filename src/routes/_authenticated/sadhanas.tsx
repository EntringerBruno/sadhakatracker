import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { ProgressBar } from "@/components/progress-meter";
import { DeleteSadhanaDialog } from "@/components/delete-sadhana-dialog";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { formatNumber, logsQuery, sadhanasQuery, totalMantras } from "@/lib/sadhana";

export const Route = createFileRoute("/_authenticated/sadhanas")({
  head: () => ({
    meta: [
      { title: "My Sadhanas — Sadhana Tracker" },
      {
        name: "description",
        content: "All your active sadhanas, with goal, mantra and accumulated progress.",
      },
      { property: "og:title", content: "My Sadhanas — Sadhana Tracker" },
      { property: "og:description", content: "Your active practices in a quiet list." },
    ],
  }),
  component: SadhanasPage,
});

function SadhanasPage() {
  const { t, locale } = useT();
  const sadhanas = useQuery(sadhanasQuery);
  const logs = useQuery(logsQuery);
  const allLogs = logs.data ?? [];

  return (
    <main className="space-y-10">
      <header className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
            {t("list.eyebrow")}
          </p>
          <h1 className="font-serif text-3xl">{t("list.title")}</h1>
        </div>
        <Button asChild variant="outline" className="text-xs uppercase tracking-widest-sm">
          <Link to="/nova-sadhana">{t("list.new")}</Link>
        </Button>
      </header>

      {(sadhanas.data ?? []).length === 0 && !sadhanas.isLoading ? (
        <p className="text-sm text-muted-foreground">{t("list.empty")}</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {(sadhanas.data ?? []).map((sadhana) => {
            const feitos = totalMantras(allLogs, sadhana.id);
            const logCount = allLogs.filter((log) => log.sadhana_id === sadhana.id).length;
            return (
              <div
                key={sadhana.id}
                className="group relative space-y-5 border border-border p-6 transition-colors hover:bg-accent"
              >
                <div className="absolute right-3 top-3 opacity-60 transition-opacity hover:opacity-100 focus-within:opacity-100">
                  <DeleteSadhanaDialog
                    id={sadhana.id}
                    name={sadhana.nome_sadhana}
                    logCount={logCount}
                    variant="icon"
                  />
                </div>
                <Link
                  to="/sadhana/$id"
                  params={{ id: sadhana.id }}
                  className="block space-y-5"
                >
                  <div className="space-y-1 pr-10">
                    <h2 className="font-serif text-xl">{sadhana.nome_sadhana}</h2>
                    <p className="text-xs text-muted-foreground">
                      {sadhana.mantra_executado}
                    </p>
                  </div>
                  <ProgressBar feitos={feitos} meta={sadhana.meta_total_mantras} />
                  <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
                    {t("list.roundsAccumulated", {
                      rounds: formatNumber(Math.floor(feitos / 108), locale),
                    })}
                  </p>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}