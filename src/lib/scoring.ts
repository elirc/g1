type Tier = "major" | "local" | "blogger";
type Sentiment = "highly_praised" | "recommended" | "mentioned" | "mixed";

type MentionForScoring = {
  publicationTier: Tier;
  sentiment: Sentiment;
};

const TIER_WEIGHTS: Record<Tier, number> = {
  major: 20,
  local: 12,
  blogger: 6,
};

const TIER_CAPS: Record<Tier, number> = {
  major: 2,
  local: 3,
  blogger: 4,
};

const SENTIMENT_MULTIPLIERS: Record<Sentiment, number> = {
  highly_praised: 1,
  recommended: 0.8,
  mentioned: 0.5,
  mixed: 0.3,
};

export function computeBagelScore(sourceMentions: MentionForScoring[]) {
  const total = (["major", "local", "blogger"] as const).reduce(
    (score, tier) => {
      const mentions = sourceMentions
        .filter((mention) => mention.publicationTier === tier)
        .sort(
          (left, right) =>
            SENTIMENT_MULTIPLIERS[right.sentiment] -
            SENTIMENT_MULTIPLIERS[left.sentiment],
        )
        .slice(0, TIER_CAPS[tier]);

      const tierScore = mentions.reduce((sum, mention) => {
        return sum + TIER_WEIGHTS[tier] * SENTIMENT_MULTIPLIERS[mention.sentiment];
      }, 0);

      return score + tierScore;
    },
    0,
  );

  return Math.max(0, Math.min(100, Math.round(total)));
}
