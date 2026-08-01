import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export const MANTRAS_POR_VOLTA = 108;

export type Sadhana = {
  id: string;
  user_id: string;
  nome_sadhana: string;
  mantra_executado: string;
  meta_total_mantras: number;
  voltas_por_sessao_padrao: number;
  created_at: string;
};

export type PracticeLog = {
  id: string;
  sadhana_id: string;
  user_id: string;
  voltas_realizadas: number;
  mantras_desta_sessao: number;
  data_pratica: string;
  observacoes: string | null;
};

export const sadhanasQuery = queryOptions({
  queryKey: ["sadhanas"],
  queryFn: async (): Promise<Sadhana[]> => {
    const { data, error } = await supabase
      .from("sadhanas")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as Sadhana[];
  },
});

export const logsQuery = queryOptions({
  queryKey: ["practice_logs"],
  queryFn: async (): Promise<PracticeLog[]> => {
    const { data, error } = await supabase
      .from("practice_logs")
      .select("*")
      .order("data_pratica", { ascending: false });
    if (error) throw error;
    return (data ?? []) as PracticeLog[];
  },
});

export function totalMantras(logs: PracticeLog[], sadhanaId: string) {
  return logs
    .filter((log) => log.sadhana_id === sadhanaId)
    .reduce((sum, log) => sum + log.mantras_desta_sessao, 0);
}

export function progressoPercentual(feitos: number, meta: number) {
  if (!meta || meta <= 0) return 0;
  return Math.min(100, (feitos / meta) * 100);
}

export function formatNumber(value: number, locale = "en-US") {
  return new Intl.NumberFormat(locale).format(value);
}

export function formatDate(iso: string, locale = "en-US") {
  return new Date(iso).toLocaleString(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export async function deleteSadhana(id: string) {
  const { error } = await supabase.from("sadhanas").delete().eq("id", id);
  if (error) throw error;
}