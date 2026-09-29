import Anthropic from "@anthropic-ai/sdk";

import { getRequiredEnv, researchConfig } from "./env";

let anthropicClient: Anthropic | undefined;

export function getAnthropicClient() {
  if (!anthropicClient) {
    anthropicClient = new Anthropic({
      apiKey: getRequiredEnv("ANTHROPIC_API_KEY"),
    });
  }

  return anthropicClient;
}

export const ANTHROPIC_RESEARCH_MODEL = researchConfig.model;
export const ANTHROPIC_WEB_SEARCH_TOOL = researchConfig.webSearchTool;
