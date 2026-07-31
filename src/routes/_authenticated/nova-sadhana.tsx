import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { MANTRAS_POR_VOLTA, formatNumber } from "@/lib/sadhana";

export const Route = createFileRoute("/_authenticated/nova-sadhana")({
  head: () => ({
    meta: [
      { title: "Nova Sadhana — Sadhana Tracker" },
      {
        name: "description",
        content: "Cadastre uma nova sadhana com mantra, meta total e voltas já realizadas.",
      },
      { property: "og:title", content: "Nova Sadhana — Sadhana Tracker" },
      { property: "og:description", content: "Defina o mantra e a meta da sua nova prática." },
    ],
  }),
  component: NovaSadhana,
});

const schema = z.object({
  nome_sadhana: z.string().trim().min(2, "Informe o nome da sadhana").max(120),
  mantra_executado: z.string().trim().min(2, "Informe o mantra executado").max(300),
  meta_total_mantras: z
    .number({ invalid_type_error: "Informe a meta de mantras" })
    .int()
    .min(1, "A meta deve ser maior que zero")
    .max(100000000),
  voltas_iniciais: z.number().int().min(0).max(1000000),
});

function NovaSadhana() {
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
    const parsed = schema.safeParse({
      nome_sadhana: form.nome_sadhana,
      mantra_executado: form.mantra_executado,
      meta_total_mantras: Number(form.meta_total_mantras),
      voltas_iniciais: Number(form.voltas_iniciais || 0),
    });
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? "Dados inválidos");
      return;
    }

    setSubmitting(true);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) {
      setSubmitting(false);
      toast.error("Sessão expirada. Entre novamente.");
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
      toast.error("Não foi possível criar a sadhana.");
      return;
    }

    if (parsed.data.voltas_iniciais > 0) {
      const { error: logError } = await supabase.from("practice_logs").insert({
        sadhana_id: sadhana.id,
        user_id: userId,
        voltas_realizadas: parsed.data.voltas_iniciais,
      });
      if (logError) toast.error("Sadhana criada, mas o registro inicial falhou.");
    }

    await queryClient.invalidateQueries();
    setSubmitting(false);
    toast.success("Sadhana criada.");
    void navigate({ to: "/sadhana/$id", params: { id: sadhana.id } });
  }

  const previewMantras = Number(form.voltas_iniciais || 0) * MANTRAS_POR_VOLTA;

  return (
    <main className="mx-auto max-w-md space-y-8">
      <header className="space-y-2">
        <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
          Cadastro
        </p>
        <h1 className="font-serif text-3xl">Nova Sadhana</h1>
      </header>

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="nome" className="text-xs uppercase tracking-widest-sm">
            Nome da Sadhana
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
            Mantra executado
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
            Total de mantras a serem feitos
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
            Voltas já dadas na última prática
          </Label>
          <Input
            id="voltas"
            type="number"
            min={0}
            value={form.voltas_iniciais}
            onChange={(e) => update("voltas_iniciais", e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            {formatNumber(previewMantras)} mantras ({MANTRAS_POR_VOLTA} por volta)
          </p>
        </div>

        <Button
          type="submit"
          className="w-full text-xs uppercase tracking-widest-sm"
          disabled={submitting}
        >
          {submitting ? "Salvando…" : "Criar Sadhana"}
        </Button>
      </form>
    </main>
  );
}