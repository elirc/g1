import { z } from "zod";

export const sourceMentionSchema = z.object({
  publication: z.string().trim().min(1),
  publicationTier: z.enum(["major", "local", "blogger"]),
  articleTitle: z.string().trim().min(1).nullable(),
  articleUrl: z.string().url().nullable(),
  publishedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  excerpt: z.string().trim().min(1),
  sentiment: z.enum([
    "highly_praised",
    "recommended",
    "mentioned",
    "mixed",
  ]),
});

export const researchedShopSchema = z.object({
  name: z.string().trim().min(1),
  neighborhood: z.string().trim().min(1).nullable().catch(null),
  address: z.string().trim().min(1).nullable().catch(null),
  priceRange: z.enum(["$", "$$", "$$$"]),
  orderStyle: z.enum(["counter", "sit-down", "both"]),
  specialties: z.array(z.string().trim().min(1)).min(1),
  editorialSummary: z.string().trim().min(40),
  website: z.string().url().nullable(),
  sourceMentions: z.array(sourceMentionSchema).min(1),
});

export const researchResponseSchema = z.object({
  shops: z.array(researchedShopSchema).min(1),
});

export type ResearchResponse = z.infer<typeof researchResponseSchema>;
export type ResearchedShop = z.infer<typeof researchedShopSchema>;
export type ResearchedMention = z.infer<typeof sourceMentionSchema>;
