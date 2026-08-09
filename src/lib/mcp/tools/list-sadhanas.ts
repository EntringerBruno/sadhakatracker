import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseForUser, notAuthenticated } from "../supabase";

export default defineTool({
  name: "list_sadhanas",
  title: "List sadhanas",
  description:
    "List the signed-in user's sadhanas with mantra, goal, total mantras chanted so far and progress percentage.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("sadhanas")
      .select("id, nome_sadhana, mantra_executado, meta_total_mantras, created_at, practice_logs(mantras_desta_sessao)")
      .order("created_at", { ascending: false });
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    const sadhanas = (data ?? []).map((row) => {
      const logs = (row.practice_logs ?? []) as { mantras_desta_sessao: number }[];
      const done = logs.reduce((sum, log) => sum + log.mantras_desta_sessao, 0);
      const goal = row.meta_total_mantras ?? 0;
      return {
        id: row.id,
        name: row.nome_sadhana,
        mantra: row.mantra_executado,
        goal,
        mantras_done: done,
        sessions: logs.length,
        progress_percent: goal > 0 ? Math.round((done / goal) * 1000) / 10 : null,
        created_at: row.created_at,
      };
    });

    return {
      content: [{ type: "text", text: JSON.stringify(sadhanas, null, 2) }],
      structuredContent: { sadhanas },
    };
  },
});