import { relations, sql } from "drizzle-orm";
import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const publicationTiers = ["major", "local", "blogger"] as const;
export const orderStyles = ["counter", "sit-down", "both"] as const;
export const priceRanges = ["$", "$$", "$$$"] as const;
export const sentiments = [
  "highly_praised",
  "recommended",
  "mentioned",
  "mixed",
] as const;

export const cities = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  state: text("state").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const shops = pgTable(
  "shops",
  {
    id: serial("id").primaryKey(),
    cityId: integer("city_id")
      .notNull()
      .references(() => cities.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    address: text("address"),
    neighborhood: text("neighborhood"),
    priceRange: text("price_range"),
    orderStyle: text("order_style"),
    specialties: text("specialties")
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    bagelScore: integer("bagel_score").notNull().default(0),
    editorialSummary: text("editorial_summary"),
    hours: jsonb("hours").$type<Record<string, string | null>>(),
    website: text("website"),
    instagram: text("instagram"),
    isPublished: boolean("is_published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [uniqueIndex("shops_city_slug_idx").on(table.cityId, table.slug)],
);

export const sourceMentions = pgTable("source_mentions", {
  id: serial("id").primaryKey(),
  shopId: integer("shop_id")
    .notNull()
    .references(() => shops.id, { onDelete: "cascade" }),
  publication: text("publication").notNull(),
  publicationTier: text("publication_tier").notNull(),
  articleTitle: text("article_title"),
  articleUrl: text("article_url"),
  publishedAt: date("published_at"),
  excerpt: text("excerpt"),
  sentiment: text("sentiment").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const citiesRelations = relations(cities, ({ many }) => ({
  shops: many(shops),
}));

export const shopsRelations = relations(shops, ({ one, many }) => ({
  city: one(cities, {
    fields: [shops.cityId],
    references: [cities.id],
  }),
  sourceMentions: many(sourceMentions),
}));

export const sourceMentionsRelations = relations(sourceMentions, ({ one }) => ({
  shop: one(shops, {
    fields: [sourceMentions.shopId],
    references: [shops.id],
  }),
}));

export type City = typeof cities.$inferSelect;
export type NewCity = typeof cities.$inferInsert;
export type Shop = typeof shops.$inferSelect;
export type NewShop = typeof shops.$inferInsert;
export type SourceMention = typeof sourceMentions.$inferSelect;
export type NewSourceMention = typeof sourceMentions.$inferInsert;
