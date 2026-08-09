import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n";
import { MANTRAS_POR_VOLTA, formatNumber } from "@/lib/sadhana";

export const Route = createFileRoute("/_authenticated/nova-sadhana")({
  head: () => ({
    meta: [
      { title: "New Sadhana — Sadhana Tracker" },
      {
        name: "description",
        content: "Register a new sadhana with mantra, total goal and rounds already done.",
      },
      { property: "og:title", content: "New Sadhana — Sadhana Tracker" },
      { property: "og:description", content: "Set the mantra and goal of your new practice." },
    ],
  }),
  component: NovaSadhana,
});

function NovaSadhana() {
  const { t, locale } = useT();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    nome_sadhana: "",
    mantra_executado: "",
    meta_total_mantras: "",
    voltas_iniciais: "",
  });
  const [submitting, setSubmitting] = useState(false);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const schema = z.object({
      nome_sadhana: z.string().trim().min(2, t("new.errorName")).max(120),
      mantra_executado: z.string().trim().min(2, t("new.errorMantra")).max(300),
      meta_total_mantras: z
        .number({ invalid_type_error: t("new.errorGoal") })
        .int()
        .min(1, t("new.errorGoal"))
        .max(100000000),
      voltas_iniciais: z.number().int().min(0).max(1000000),
    });
    const parsed = schema.safeParse({
      nome_sadhana: form.nome_sadhana,
      mantra_executado: form.mantra_executado,
      meta_total_mantras: Number(form.meta_total_mantras),
      voltas_iniciais: Number(form.voltas_iniciais || 0),
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? t("common.invalidData"));
      return;
    }

    setSubmitting(true);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) {
      setSubmitting(false);
      toast.error(t("common.sessionExpired"));
      return;
    }

    const { data: sadhana, error } = await supabase
      .from("sadhanas")
      .insert({
        user_id: userId,
        nome_sadhana: parsed.data.nome_sadhana,
        mantra_executado: parsed.data.mantra_executado,
        meta_total_mantras: parsed.data.meta_total_mantras,
      })
      .select("id")
      .single();

    if (error || !sadhana) {
      setSubmitting(false);
      toast.error(t("new.errorCreate"));
      return;
    }

    if (parsed.data.voltas_iniciais > 0) {
      const { error: logError } = await supabase.from("practice_logs").insert({
        sadhana_id: sadhana.id,
        user_id: userId,
        voltas_realizadas: parsed.data.voltas_iniciais,
      });
      if (logError) toast.error(t("new.errorInitialLog"));
    }

    await queryClient.invalidateQueries();
    setSubmitting(false);
    toast.success(t("new.created"));
    void navigate({ to: "/sadhana/$id", params: { id: sadhana.id } });
  }

  const previewMantras = Number(form.voltas_iniciais || 0) * MANTRAS_POR_VOLTA;

  return (
    <main className="mx-auto max-w-md space-y-8">
      <header className="space-y-2">
        <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
          {t("new.eyebrow")}
        </p>
        <h1 className="font-serif text-3xl">{t("new.title")}</h1>
      </header>

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="nome" className="text-xs uppercase tracking-widest-sm">
            {t("new.name")}
          </Label>
          <Input
            id="nome"
            required
            maxLength={120}
            value={form.nome_sadhana}
            onChange={(e) => update("nome_sadhana", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="mantra" className="text-xs uppercase tracking-widest-sm">
            {t("new.mantra")}
          </Label>
          <Input
            id="mantra"
            required
            maxLength={300}
            value={form.mantra_executado}
            onChange={(e) => update("mantra_executado", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="meta" className="text-xs uppercase tracking-widest-sm">
            {t("new.goal")}
          </Label>
          <Input
            id="meta"
            type="number"
            min={1}
            required
            value={form.meta_total_mantras}
            onChange={(e) => update("meta_total_mantras", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="voltas" className="text-xs uppercase tracking-widest-sm">
            {t("new.initialRounds")}
          </Label>
          <Input
            id="voltas"
            type="number"
            min={0}
            value={form.voltas_iniciais}
            onChange={(e) => update("voltas_iniciais", e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            {t("new.preview", {
              mantras: formatNumber(previewMantras, locale),
              per: MANTRAS_POR_VOLTA,
            })}
          </p>
        </div>

        <Button
          type="submit"
          className="w-full text-xs uppercase tracking-widest-sm"
          disabled={submitting}
        >
          {submitting ? t("common.saving") : t("new.submit")}
        </Button>
      </form>
    </main>
  );
}