export type RequiredEnvName =
  | "DATABASE_URL"
  | "ANTHROPIC_API_KEY"
  | "ADMIN_SECRET";

export function getRequiredEnv(name: RequiredEnvName) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not configured.`);
  }

  return value;
}

export const researchConfig = {
  model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514",
  webSearchTool: (process.env.ANTHROPIC_WEB_SEARCH_TOOL ??
    "web_search_20250305") as "web_search_20250305" | "web_search_20260209",
};
