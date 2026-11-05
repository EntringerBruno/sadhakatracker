import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser, notAuthenticated } from "../supabase";

const err = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });

export default defineTool({
  name: "update_sadhana",
  title: "Update a sadhana",
  description:
    "Update an existing sadhana's name, guru, mantra or parent sadhana link. Only provided fields change; pass parent_sadhana_id null to unlink.",
  inputSchema: {
    sadhana_id: z.string().uuid().describe("ID of the sadhana to update."),
    name: z.string().trim().min(2).max(120).optional().describe("New name."),
    guru: z.string().trim().max(120).nullable().optional().describe("Guru name; null to clear."),
    mantra: z.string().trim().min(2).max(300).optional().describe("New mantra."),
    parent_sadhana_id: z
      .string()
      .uuid()
      .nullable()
      .optional()
      .describe("ID of the parent (mother) sadhana; null to unlink."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  handler: async ({ sadhana_id, name, guru, mantra, parent_sadhana_id }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);

    const patch: {
      nome_sadhana?: string;
      guru?: string | null;
      mantra_executado?: string;
      parent_sadhana_id?: string | null;
    } = {};
    if (name !== undefined) patch.nome_sadhana = name;
    if (guru !== undefined) patch.guru = guru || null;
    if (mantra !== undefined) patch.mantra_executado = mantra;
    if (parent_sadhana_id !== undefined) {
      if (parent_sadhana_id === sadhana_id) return err("A sadhana cannot be its own parent.");
      if (parent_sadhana_id) {
        // Walk up the chain to prevent cycles (RLS ensures parent belongs to user).
        let cursor: string | null = parent_sadhana_id;
        for (let i = 0; cursor && i < 50; i++) {
          const res: { data: { id: string; parent_sadhana_id: string | null } | null; error: { message: string } | null } = await supabase.from("sadhanas").select("id, parent_sadhana_id").eq("id", cursor).maybeSingle();
          if (res.error) return err(res.error.message);
          if (!res.data) return err(i === 0 ? "Parent sadhana not found." : "Broken parent chain.");
          if (res.data.parent_sadhana_id === sadhana_id) return err("This link would create a cycle.");
          cursor = res.data.parent_sadhana_id;
        }
      }
      patch.parent_sadhana_id = parent_sadhana_id;
    }
    if (Object.keys(patch).length === 0) return err("Provide at least one field to update.");

    const { data, error } = await supabase
      .from("sadhanas")
      .update(patch)
      .eq("id", sadhana_id)
      .select("id, nome_sadhana, guru, mantra_executado, parent_sadhana_id, meta_total_mantras")
      .maybeSingle();
    if (error) return err(error.message);
    if (!data) return err("Sadhana not found.");

    return {
      content: [{ type: "text", text: `Updated sadhana "${data.nome_sadhana}" (${data.id}).` }],
      structuredContent: { sadhana: data },
    };
  },
});
