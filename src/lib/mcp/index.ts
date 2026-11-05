import { auth, defineMcp, type McpDefinitionInput } from "@lovable.dev/mcp-js";

type McpTools = McpDefinitionInput["tools"];

import createSadhanaTool from "./tools/create-sadhana";
import getSadhanaTool from "./tools/get-sadhana";
import listSadhanasTool from "./tools/list-sadhanas";
import logPracticeTool from "./tools/log-practice";
import updateSadhanaTool from "./tools/update-sadhana";

// The OAuth issuer must be the direct Supabase host; the project ref is the only
// Supabase value that survives publish unchanged.
const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "sadhana-tracker",
  title: "Sadhana Tracker",
  version: "0.1.0",
  instructions:
    "Tools for Sadhana Tracker, a mantra practice tracker. Each mala round equals 108 mantras. Use `list_sadhanas` to see the user's practices and progress, `get_sadhana` for one practice with its full history, `log_practice` to record rounds chanted, `create_sadhana` to start a new practice, and `update_sadhana` to edit name, guru, mantra or parent sadhana.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [
    listSadhanasTool,
    getSadhanaTool,
    logPracticeTool,
    createSadhanaTool,
    updateSadhanaTool,
  ] as unknown as McpTools,
});