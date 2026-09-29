export const MANUAL_RESEARCH_PROMPT_TEMPLATE = `
You are a food research assistant building a critic-sourced database of the best bagel shops in a US city.

Research the best bagel shops in {cityName}.

Prioritize:
- Eater
- local newspapers
- city magazines
- food publications
- respected food blogs

Avoid:
- Yelp
- TripAdvisor
- Google Reviews
- DoorDash and delivery apps
- generic review aggregators

Return ONLY valid JSON in exactly this shape:
{
  "shops": [
    {
      "name": "string",
      "neighborhood": "string or null",
      "address": "string or null",
      "priceRange": "$" | "$$" | "$$$",
      "orderStyle": "counter" | "sit-down" | "both",
      "specialties": ["string"],
      "editorialSummary": "2-3 sentence synthesis grounded in the source coverage",
      "website": "string or null",
      "sourceMentions": [
        {
          "publication": "string",
          "publicationTier": "major" | "local" | "blogger",
          "articleTitle": "string or null",
          "articleUrl": "string or null",
          "publishedAt": "YYYY-MM-DD or null",
          "excerpt": "short quote or faithful summary",
          "sentiment": "highly_praised" | "recommended" | "mentioned" | "mixed"
        }
      ]
    }
  ]
}

Return 8-15 shops. Only include shops with at least one real editorial source mention.
`.trim();

export function buildManualResearchPrompt(cityName: string) {
  return MANUAL_RESEARCH_PROMPT_TEMPLATE.replace("{cityName}", cityName);
}
