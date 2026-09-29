import { createSlug } from "@/lib/utils";
import {
  createShopStore,
  deleteCityByIdStore,
  deleteShopByIdStore,
  ingestManualResearchStore,
  upsertCityStore,
} from "@/lib/store";

export async function ingestManualResearch(input: {
  cityId: number;
  cityName: string;
  rawJson: string;
}) {
  return ingestManualResearchStore(input);
}

export async function upsertCity(payload: {
  name: string;
  slug: string;
  state: string;
  description?: string | null;
}) {
  return upsertCityStore(payload);
}

export async function deleteCityById(id: number) {
  return deleteCityByIdStore(id);
}

export async function deleteShopById(id: number) {
  return deleteShopByIdStore(id);
}

export async function createShop(payload: {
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
  return createShopStore({
    ...payload,
    name: payload.name,
    website: payload.website,
    instagram: payload.instagram,
  });
}

export function slugFromName(name: string) {
  return createSlug(name);
}
