import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { computeBagelScore } from "@/lib/scoring";
import {
  type ResearchResponse,
  researchResponseSchema,
} from "@/lib/research-schema";
import { cleanNullableText, cleanStringArray, createSlug } from "@/lib/utils";

export type StoreCity = {
  id: number;
  name: string;
  slug: string;
  state: string;
  description: string | null;
  createdAt: string;
};

export type StoreShop = {
  id: number;
  cityId: number;
  name: string;
  slug: string;
  address: string | null;
  neighborhood: string | null;
  priceRange: "$" | "$$" | "$$$" | null;
  orderStyle: "counter" | "sit-down" | "both" | null;
  specialties: string[];
  bagelScore: number;
  editorialSummary: string | null;
  hours: Record<string, string | null> | null;
  website: string | null;
  instagram: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StoreSourceMention = {
  id: number;
  shopId: number;
  publication: string;
  publicationTier: "major" | "local" | "blogger";
  articleTitle: string | null;
  articleUrl: string | null;
  publishedAt: string | null;
  excerpt: string | null;
  sentiment: "highly_praised" | "recommended" | "mentioned" | "mixed";
  createdAt: string;
};

type StoreShape = {
  cities: StoreCity[];
  shops: StoreShop[];
  sourceMentions: StoreSourceMention[];
};

export type EditableMentionInput = Omit<StoreSourceMention, "id" | "shopId" | "createdAt">;

export type EditableShopInput = {
  name: string;
  neighborhood: string | null;
  address: string | null;
  priceRange: "$" | "$$" | "$$$" | null;
  orderStyle: "counter" | "sit-down" | "both" | null;
  specialties: string[];
  editorialSummary: string | null;
  hours: Record<string, string | null> | null;
  website: string | null;
  instagram: string | null;
  isPublished: boolean;
  sourceMentions: EditableMentionInput[];
};

const STORE_PATH = path.join(process.cwd(), "local-data", "store.json");

function nextId(values: Array<{ id: number }>) {
  return values.reduce((highest, value) => Math.max(highest, value.id), 0) + 1;
}

async function ensureStoreFile() {
  const directory = path.dirname(STORE_PATH);
  await mkdir(directory, { recursive: true });
}

export async function readStore(): Promise<StoreShape> {
  await ensureStoreFile();

  const file = await readFile(STORE_PATH, "utf8");
  return JSON.parse(file) as StoreShape;
}

export async function writeStore(store: StoreShape) {
  await ensureStoreFile();
  await writeFile(STORE_PATH, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

function sortMentions(mentions: StoreSourceMention[]) {
  return [...mentions].sort((left, right) => {
    if (left.publishedAt && right.publishedAt) {
      return right.publishedAt.localeCompare(left.publishedAt);
    }

    if (left.publishedAt) {
      return -1;
    }

    if (right.publishedAt) {
      return 1;
    }

    return right.id - left.id;
  });
}

function enrichShop(store: StoreShape, shop: StoreShop) {
  return {
    ...shop,
    city: store.cities.find((city) => city.id === shop.cityId) ?? null,
    sourceMentions: sortMentions(
      store.sourceMentions.filter((mention) => mention.shopId === shop.id),
    ),
  };
}

export async function getPublishedCitiesStore() {
  const store = await readStore();

  return store.cities
    .map((city) => {
      const shopCount = store.shops.filter(
        (shop) => shop.cityId === city.id && shop.isPublished,
      ).length;

      return {
        ...city,
        shopCount,
      };
    })
    .filter((city) => city.shopCount > 0);
}

export async function getCityDirectoryStore() {
  const store = await readStore();

  return store.cities.map((city) => ({
    ...city,
    publishedShopCount: store.shops.filter(
      (shop) => shop.cityId === city.id && shop.isPublished,
    ).length,
  }));
}

export async function getCityWithPublishedShopsStore(citySlug: string) {
  const store = await readStore();
  const city = store.cities.find((item) => item.slug === citySlug);

  if (!city) {
    return null;
  }

  const cityShops = store.shops
    .filter((shop) => shop.cityId === city.id && shop.isPublished)
    .sort((left, right) => right.bagelScore - left.bagelScore || left.name.localeCompare(right.name))
    .map((shop) => ({
      ...shop,
      sourceMentions: sortMentions(
        store.sourceMentions.filter((mention) => mention.shopId === shop.id),
      ),
    }));

  return {
    ...city,
    shops: cityShops,
  };
}

export async function getPublishedShopStore(citySlug: string, shopSlug: string) {
  const store = await readStore();
  const city = store.cities.find((item) => item.slug === citySlug);

  if (!city) {
    return null;
  }

  const shop = store.shops.find(
    (item) =>
      item.cityId === city.id && item.slug === shopSlug && item.isPublished,
  );

  if (!shop) {
    return null;
  }

  return enrichShop(store, shop);
}

export async function getAdminCitiesOverviewStore() {
  const store = await readStore();

  return store.cities.map((city) => ({
    ...city,
    totalShops: store.shops.filter((shop) => shop.cityId === city.id).length,
    publishedShops: store.shops.filter(
      (shop) => shop.cityId === city.id && shop.isPublished,
    ).length,
  }));
}

export async function getAdminShopsOverviewStore() {
  const store = await readStore();

  return store.shops
    .map((shop) => enrichShop(store, shop))
    .sort(
      (left, right) =>
        right.updatedAt.localeCompare(left.updatedAt) ||
        right.bagelScore - left.bagelScore,
    );
}

export async function getAdminShopByIdStore(id: number) {
  const store = await readStore();
  const shop = store.shops.find((item) => item.id === id);

  if (!shop) {
    return null;
  }

  return enrichShop(store, shop);
}

export async function upsertCityStore(payload: {
  name: string;
  slug: string;
  state: string;
  description?: string | null;
}) {
  const store = await readStore();
  const slug = createSlug(payload.slug || payload.name);
  const existingCity = store.cities.find((city) => city.slug === slug);
  const now = new Date().toISOString();

  if (existingCity) {
    Object.assign(existingCity, {
      name: payload.name.trim(),
      slug,
      state: payload.state.trim().toUpperCase(),
      description: cleanNullableText(payload.description),
    });
    await writeStore(store);
    return existingCity;
  }

  const city: StoreCity = {
    id: nextId(store.cities),
    name: payload.name.trim(),
    slug,
    state: payload.state.trim().toUpperCase(),
    description: cleanNullableText(payload.description),
    createdAt: now,
  };

  store.cities.push(city);
  await writeStore(store);
  return city;
}

export async function updateCityByIdStore(
  id: number,
  payload: {
    name: string;
    slug: string;
    state: string;
    description?: string | null;
  },
) {
  const store = await readStore();
  const city = store.cities.find((item) => item.id === id);

  if (!city) {
    return null;
  }

  city.name = payload.name.trim();
  city.slug = createSlug(payload.slug || payload.name);
  city.state = payload.state.trim().toUpperCase();
  city.description = cleanNullableText(payload.description);

  await writeStore(store);
  return city;
}

export async function deleteCityByIdStore(id: number) {
  const store = await readStore();
  const city = store.cities.find((item) => item.id === id);

  if (!city) {
    return null;
  }

  const shopIds = store.shops.filter((shop) => shop.cityId === id).map((shop) => shop.id);

  store.cities = store.cities.filter((item) => item.id !== id);
  store.shops = store.shops.filter((shop) => shop.cityId !== id);
  store.sourceMentions = store.sourceMentions.filter(
    (mention) => !shopIds.includes(mention.shopId),
  );

  await writeStore(store);
  return city;
}

export async function createShopStore(payload: {
  cityId: number;
  name: string;
  neighborhood: string | null;
  address: string | null;
  priceRange: "$" | "$$" | "$$$" | null;
  orderStyle: "counter" | "sit-down" | "both" | null;
  specialties: string[];
  editorialSummary: string | null;
  website: string | null;
  instagram: string | null;
}) {
  const store = await readStore();
  if (!store.cities.some((city) => city.id === payload.cityId)) {
    throw new Error("City not found.");
  }
  const now = new Date().toISOString();

  const shop: StoreShop = {
    id: nextId(store.shops),
    cityId: payload.cityId,
    name: payload.name.trim(),
    slug: createSlug(payload.name),
    neighborhood: cleanNullableText(payload.neighborhood),
    address: cleanNullableText(payload.address),
    priceRange: payload.priceRange,
    orderStyle: payload.orderStyle,
    specialties: cleanStringArray(payload.specialties),
    bagelScore: 0,
    editorialSummary: cleanNullableText(payload.editorialSummary),
    hours: null,
    website: cleanNullableText(payload.website),
    instagram: cleanNullableText(payload.instagram),
    isPublished: false,
    createdAt: now,
    updatedAt: now,
  };

  store.shops.push(shop);
  await writeStore(store);
  return shop;
}

export async function updateShopByIdStore(id: number, payload: EditableShopInput) {
  const store = await readStore();
  const shop = store.shops.find((item) => item.id === id);

  if (!shop) {
    return null;
  }

  const bagelScore = computeBagelScore(payload.sourceMentions);
  const now = new Date().toISOString();

  shop.name = payload.name.trim();
  shop.slug = createSlug(payload.name);
  shop.neighborhood = cleanNullableText(payload.neighborhood);
  shop.address = cleanNullableText(payload.address);
  shop.priceRange = payload.priceRange;
  shop.orderStyle = payload.orderStyle;
  shop.specialties = cleanStringArray(payload.specialties);
  shop.editorialSummary = cleanNullableText(payload.editorialSummary);
  shop.hours = payload.hours;
  shop.website = cleanNullableText(payload.website);
  shop.instagram = cleanNullableText(payload.instagram);
  shop.isPublished = payload.isPublished;
  shop.bagelScore = bagelScore;
  shop.updatedAt = now;

  store.sourceMentions = store.sourceMentions.filter((mention) => mention.shopId !== id);

  for (const mention of payload.sourceMentions) {
    store.sourceMentions.push({
      id: nextId(store.sourceMentions),
      shopId: id,
      publication: mention.publication.trim(),
      publicationTier: mention.publicationTier,
      articleTitle: cleanNullableText(mention.articleTitle),
      articleUrl: cleanNullableText(mention.articleUrl),
      publishedAt: mention.publishedAt,
      excerpt: cleanNullableText(mention.excerpt),
      sentiment: mention.sentiment,
      createdAt: now,
    });
  }

  await writeStore(store);
  return enrichShop(store, shop);
}

export async function deleteShopByIdStore(id: number) {
  const store = await readStore();
  const shop = store.shops.find((item) => item.id === id);

  if (!shop) {
    return null;
  }

  store.shops = store.shops.filter((item) => item.id !== id);
  store.sourceMentions = store.sourceMentions.filter((mention) => mention.shopId !== id);

  await writeStore(store);
  return shop;
}

function normalizeResearchPayload(payload: ResearchResponse) {
  const deduped = new Map<string, ResearchResponse["shops"][number]>();

  for (const shop of payload.shops) {
    const slug = createSlug(shop.name);
    const existing = deduped.get(slug);

    if (!existing) {
      deduped.set(slug, {
        ...shop,
        specialties: cleanStringArray(shop.specialties),
        sourceMentions: shop.sourceMentions.filter((mention) => mention.publication),
      });
      continue;
    }

    deduped.set(slug, {
      ...existing,
      neighborhood: existing.neighborhood ?? shop.neighborhood,
      address: existing.address ?? shop.address,
      website: existing.website ?? shop.website,
      specialties: cleanStringArray([...existing.specialties, ...shop.specialties]),
      sourceMentions: [...existing.sourceMentions, ...shop.sourceMentions],
    });
  }

  return Array.from(deduped.values()).slice(0, 15);
}

export async function ingestManualResearchStore(input: {
  cityId: number;
  cityName: string;
  rawJson: string;
}) {
  const store = await readStore();
  const city = store.cities.find((item) => item.id === input.cityId);

  if (!city) {
    throw new Error("City not found for import.");
  }

  const parsedJson = JSON.parse(input.rawJson);
  const payload = researchResponseSchema.parse(parsedJson);
  const normalizedShops = normalizeResearchPayload(payload);

  let inserted = 0;
  let updated = 0;
  const now = new Date().toISOString();
  const importedShops: string[] = [];

  for (const researchedShop of normalizedShops) {
    const slug = createSlug(researchedShop.name);
    const existingShop = store.shops.find(
      (shop) => shop.cityId === input.cityId && shop.slug === slug,
    );
    const shopId = existingShop?.id ?? nextId(store.shops);
    const bagelScore = computeBagelScore(researchedShop.sourceMentions);

    const nextShop: StoreShop = {
      id: shopId,
      cityId: input.cityId,
      name: researchedShop.name.trim(),
      slug,
      address: cleanNullableText(researchedShop.address),
      neighborhood: cleanNullableText(researchedShop.neighborhood),
      priceRange: researchedShop.priceRange,
      orderStyle: researchedShop.orderStyle,
      specialties: cleanStringArray(researchedShop.specialties),
      bagelScore,
      editorialSummary: researchedShop.editorialSummary.trim(),
      hours: existingShop?.hours ?? null,
      website: cleanNullableText(researchedShop.website),
      instagram: existingShop?.instagram ?? null,
      isPublished: existingShop?.isPublished ?? false,
      createdAt: existingShop?.createdAt ?? now,
      updatedAt: now,
    };

    if (existingShop) {
      const index = store.shops.findIndex((shop) => shop.id === existingShop.id);
      store.shops[index] = nextShop;
      updated += 1;
    } else {
      store.shops.push(nextShop);
      inserted += 1;
    }

    store.sourceMentions = store.sourceMentions.filter((mention) => mention.shopId !== shopId);

    for (const mention of researchedShop.sourceMentions) {
      store.sourceMentions.push({
        id: nextId(store.sourceMentions),
        shopId,
        publication: mention.publication.trim(),
        publicationTier: mention.publicationTier,
        articleTitle: cleanNullableText(mention.articleTitle),
        articleUrl: cleanNullableText(mention.articleUrl),
        publishedAt: mention.publishedAt,
        excerpt: mention.excerpt.trim(),
        sentiment: mention.sentiment,
        createdAt: now,
      });
    }

    importedShops.push(nextShop.name);
  }

  await writeStore(store);

  return {
    city: city.name,
    inserted,
    updated,
    total: importedShops.length,
    shops: importedShops,
  };
}
