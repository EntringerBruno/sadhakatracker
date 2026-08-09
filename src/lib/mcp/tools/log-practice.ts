import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { MANTRAS_PER_ROUND, supabaseForUser, notAuthenticated } from "../supabase";

export default defineTool({
  name: "log_practice",
  title: "Log a practice session",
  description:
    "Record a practice session for one of the signed-in user's sadhanas. Each mala round counts as 108 mantras and is added to that sadhana's total.",
  inputSchema: {
    sadhana_id: z.string().uuid().describe("The sadhana id, as returned by list_sadhanas."),
    rounds: z.number().int().min(1).max(100000).describe("Number of mala rounds completed."),
    notes: z.string().trim().max(1000).optional().describe("Optional note about the session."),
    date: z
      .string()
      .datetime()
      .optional()
      .describe("Optional ISO 8601 UTC timestamp of the practice. Defaults to now."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ sadhana_id, rounds, notes, date }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("practice_logs")
      .insert({
        sadhana_id,
        user_id: ctx.getUserId(),
        voltas_realizadas: rounds,
        ...(notes ? { observacoes: notes } : {}),
        ...(date ? { data_pratica: date } : {}),
      })
      .select("id, voltas_realizadas, mantras_desta_sessao, data_pratica")
      .single();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    return {
      content: [
        {
          type: "text",
          text: `Logged ${data.voltas_realizadas} round(s) = ${data.mantras_desta_sessao} mantras (${MANTRAS_PER_ROUND} per round).`,
        },
      ],
      structuredContent: { log: data },
    };
  },
});