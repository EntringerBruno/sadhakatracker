import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { ProgressRing } from "@/components/progress-meter";
import { DeleteSadhanaDialog } from "@/components/delete-sadhana-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n";
import {
  MANTRAS_POR_VOLTA,
  formatDate,
  formatNumber,
  logsQuery,
  sadhanasQuery,
} from "@/lib/sadhana";

export const Route = createFileRoute("/_authenticated/sadhana/$id")({
  head: () => ({
    meta: [
      { title: "Sadhana detail — Sadhana Tracker" },
      {
        name: "description",
        content:
          "Total progress, full practice history and evolution over time for this sadhana.",
      },
      { property: "og:title", content: "Sadhana detail — Sadhana Tracker" },
      { property: "og:description", content: "History and evolution of your practice." },
    ],
  }),
  component: SadhanaDetail,
});

function SadhanaDetail() {
  const { id } = Route.useParams();
  const { t, locale } = useT();
  const queryClient = useQueryClient();
  const sadhanas = useQuery(sadhanasQuery);
  const logs = useQuery(logsQuery);

  const [voltas, setVoltas] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [saving, setSaving] = useState(false);

  const sadhana = (sadhanas.data ?? []).find((item) => item.id === id);
  const sadhanaLogs = useMemo(
    () => (logs.data ?? []).filter((log) => log.sadhana_id === id),
    [logs.data, id],
  );
  const feitos = sadhanaLogs.reduce((sum, log) => sum + log.mantras_desta_sessao, 0);

  const chartData = useMemo(() => {
    let acumulado = 0;
    return [...sadhanaLogs]
      .sort((a, b) => +new Date(a.data_pratica) - +new Date(b.data_pratica))
      .map((log) => {
        acumulado += log.mantras_desta_sessao;
        return {
          data: new Date(log.data_pratica).toLocaleDateString(locale, {
            day: "2-digit",
            month: "2-digit",
          }),
          acumulado,
        };
      });
  }, [sadhanaLogs, locale]);

  async function registrarPratica(event: React.FormEvent) {
    event.preventDefault();
    const n = Number(voltas);
    if (!Number.isInteger(n) || n <= 0 || n > 1000000) {
      toast.error(t("detail.invalidRounds"));
      return;
    }
    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) {
      setSaving(false);
      toast.error(t("common.sessionExpired"));
      return;
    }
    const { error } = await supabase.from("practice_logs").insert({
      sadhana_id: id,
      user_id: userId,
      voltas_realizadas: n,
      observacoes: observacoes.trim().slice(0, 1000) || null,
    });
    setSaving(false);
    if (error) {
      toast.error(t("detail.logFailed"));
      return;
    }
    setVoltas("");
    setObservacoes("");
    await queryClient.invalidateQueries();
    toast.success(
      t("detail.logged", { mantras: formatNumber(n * MANTRAS_POR_VOLTA, locale) }),
    );
  }

  if (sadhanas.isLoading) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }

  if (!sadhana) {
    return <p className="text-sm text-muted-foreground">{t("detail.notFound")}</p>;
  }

  return (
    <main className="space-y-12">
      <header className="space-y-2">
        <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
          {sadhana.mantra_executado}
        </p>
        <h1 className="font-serif text-3xl">{sadhana.nome_sadhana}</h1>
      </header>

      <section className="flex flex-col items-center gap-8 border-y border-border py-10 sm:flex-row sm:justify-between">
        <ProgressRing feitos={feitos} meta={sadhana.meta_total_mantras} />
        <dl className="grid w-full max-w-xs gap-4 text-sm sm:w-auto">
          <div className="flex justify-between gap-8">
            <dt className="text-muted-foreground">{t("detail.mantrasDone")}</dt>
            <dd className="tabular-nums">{formatNumber(feitos, locale)}</dd>
          </div>
          <div className="flex justify-between gap-8">
            <dt className="text-muted-foreground">{t("detail.goal")}</dt>
            <dd className="tabular-nums">
              {formatNumber(sadhana.meta_total_mantras, locale)}
            </dd>
          </div>
          <div className="flex justify-between gap-8">
            <dt className="text-muted-foreground">{t("detail.totalRounds")}</dt>
            <dd className="tabular-nums">
              {formatNumber(
                sadhanaLogs.reduce((s, l) => s + l.voltas_realizadas, 0),
                locale,
              )}
            </dd>
          </div>
          <div className="flex justify-between gap-8">
            <dt className="text-muted-foreground">{t("detail.sessions")}</dt>
            <dd className="tabular-nums">{sadhanaLogs.length}</dd>
          </div>
        </dl>
      </section>

      <section className="space-y-5">
        <h2 className="font-serif text-2xl">{t("detail.logTitle")}</h2>
        <form onSubmit={registrarPratica} className="max-w-md space-y-4">
          <div className="space-y-2">
            <Label htmlFor="voltas-hoje" className="text-xs uppercase tracking-widest-sm">
              {t("detail.roundsToday")}
            </Label>
            <Input
              id="voltas-hoje"
              type="number"
              min={1}
              required
              value={voltas}
              onChange={(e) => setVoltas(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              {t("detail.sessionMantras", {
                mantras: formatNumber(Number(voltas || 0) * MANTRAS_POR_VOLTA, locale),
              })}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="obs" className="text-xs uppercase tracking-widest-sm">
              {t("detail.notes")}
            </Label>
            <Textarea
              id="obs"
              rows={3}
              maxLength={1000}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            className="text-xs uppercase tracking-widest-sm"
            disabled={saving}
          >
            {saving ? t("common.saving") : t("detail.saveLog")}
          </Button>
        </form>
      </section>

      {chartData.length > 1 && (
        <section className="space-y-5">
          <h2 className="font-serif text-2xl">{t("detail.chartTitle")}</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="data"
                  stroke="var(--muted-foreground)"
                  tick={{ fontSize: 11 }}
                />
                <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} width={56} />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    color: "var(--popover-foreground)",
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="acumulado"
                  stroke="var(--foreground)"
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <section className="space-y-5">
        <h2 className="font-serif text-2xl">{t("detail.historyTitle")}</h2>
        {sadhanaLogs.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("detail.historyEmpty")}</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {sadhanaLogs.map((log) => (
              <li key={log.id} className="space-y-1 py-4">
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span>{formatDate(log.data_pratica, locale)}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {t("detail.historyRow", {
                      rounds: formatNumber(log.voltas_realizadas, locale),
                      mantras: formatNumber(log.mantras_desta_sessao, locale),
                    })}
                  </span>
                </div>
                {log.observacoes && (
                  <p className="text-xs text-muted-foreground">{log.observacoes}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4 border-t border-border pt-8">
        <h2 className="font-serif text-2xl">{t("detail.dangerTitle")}</h2>
        <p className="max-w-md text-sm text-muted-foreground">{t("detail.dangerLede")}</p>
        <DeleteSadhanaDialog
          id={sadhana.id}
          name={sadhana.nome_sadhana}
          logCount={sadhanaLogs.length}
          redirectTo
        />
      </section>
    </main>
  );
}