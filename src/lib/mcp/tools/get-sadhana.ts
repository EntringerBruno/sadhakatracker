import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser, notAuthenticated } from "../supabase";

export default defineTool({
  name: "get_sadhana",
  title: "Get sadhana detail",
  description:
    "Get one sadhana of the signed-in user with its full practice history (date, rounds, mantras per session, notes).",
  inputSchema: {
    sadhana_id: z.string().uuid().describe("The sadhana id, as returned by list_sadhanas."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ sadhana_id }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("sadhanas")
      .select("id, nome_sadhana, mantra_executado, meta_total_mantras, created_at")
      .eq("id", sadhana_id)
      .maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) return { content: [{ type: "text", text: "Sadhana not found." }], isError: true };

    const { data: logs, error: logsError } = await supabase
      .from("practice_logs")
      .select("id, voltas_realizadas, mantras_desta_sessao, data_pratica, observacoes")
      .eq("sadhana_id", sadhana_id)
      .order("data_pratica", { ascending: false });
    if (logsError) return { content: [{ type: "text", text: logsError.message }], isError: true };

    const history = logs ?? [];
    const done = history.reduce((sum, log) => sum + log.mantras_desta_sessao, 0);
    const result = {
      id: data.id,
      name: data.nome_sadhana,
      mantra: data.mantra_executado,
      goal: data.meta_total_mantras,
      mantras_done: done,
      progress_percent:
        data.meta_total_mantras > 0
          ? Math.round((done / data.meta_total_mantras) * 1000) / 10
          : null,
      history: history.map((log) => ({
        id: log.id,
        date: log.data_pratica,
        rounds: log.voltas_realizadas,
        mantras: log.mantras_desta_sessao,
        notes: log.observacoes,
      })),
    };

    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      structuredContent: result,
    };
  },
});