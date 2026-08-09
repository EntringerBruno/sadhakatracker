import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser, notAuthenticated } from "../supabase";

export default defineTool({
  name: "create_sadhana",
  title: "Create a sadhana",
  description: "Create a new sadhana (practice) for the signed-in user with a mantra and a total mantra goal.",
  inputSchema: {
    name: z.string().trim().min(2).max(120).describe("Name of the sadhana."),
    mantra: z.string().trim().min(2).max(300).describe("Mantra being practiced."),
    goal_mantras: z
      .number()
      .int()
      .min(1)
      .max(100000000)
      .describe("Total number of mantras to be completed."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ name, mantra, goal_mantras }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("sadhanas")
      .insert({
        user_id: ctx.getUserId(),
        nome_sadhana: name,
        mantra_executado: mantra,
        meta_total_mantras: goal_mantras,
      })
      .select("id, nome_sadhana, mantra_executado, meta_total_mantras")
      .single();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    return {
      content: [{ type: "text", text: `Created sadhana "${data.nome_sadhana}" (${data.id}).` }],
      structuredContent: { sadhana: data },
    };
  },
});