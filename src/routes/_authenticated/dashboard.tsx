import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { ProgressBar } from "@/components/progress-meter";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { formatNumber, logsQuery, sadhanasQuery, totalMantras } from "@/lib/sadhana";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Sadhana Tracker" },
      {
        name: "description",
        content: "See the progress of every sadhana of yours in one place.",
      },
      { property: "og:title", content: "Dashboard — Sadhana Tracker" },
      { property: "og:description", content: "The progress of your daily practice." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { t, locale } = useT();
  const sadhanas = useQuery(sadhanasQuery);
  const logs = useQuery(logsQuery);

  const allLogs = logs.data ?? [];
  const totalGeral = allLogs.reduce((sum, log) => sum + log.mantras_desta_sessao, 0);

  return (
    <main className="space-y-10">
      <header className="space-y-2">
        <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
          {t("dashboard.eyebrow")}
        </p>
        <h1 className="font-serif text-3xl">{t("dashboard.title")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("dashboard.summary", {
            mantras: formatNumber(totalGeral, locale),
            count: allLogs.length,
            sessions: t(allLogs.length === 1 ? "dashboard.session" : "dashboard.sessions"),
          })}
        </p>
      </header>

      {sadhanas.isLoading ? (
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      ) : (sadhanas.data ?? []).length === 0 ? (
        <div className="border border-border px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            {t("dashboard.empty")}
          </p>
          <Button asChild className="mt-6 text-xs uppercase tracking-widest-sm">
            <Link to="/nova-sadhana">{t("dashboard.createFirst")}</Link>
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {(sadhanas.data ?? []).map((sadhana) => {
            const feitos = totalMantras(allLogs, sadhana.id);
            return (
              <li key={sadhana.id}>
                <Link
                  to="/sadhana/$id"
                  params={{ id: sadhana.id }}
                  className="block space-y-4 py-6 transition-opacity hover:opacity-70"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-serif text-xl">{sadhana.nome_sadhana}</h2>
                    <span className="text-xs text-muted-foreground">
                      {sadhana.mantra_executado}
                    </span>
                  </div>
                  <ProgressBar feitos={feitos} meta={sadhana.meta_total_mantras} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}