import {
  getAdminCitiesOverviewStore,
  getAdminShopByIdStore,
  getAdminShopsOverviewStore,
  getCityDirectoryStore,
  getCityWithPublishedShopsStore,
  getPublishedCitiesStore,
  getPublishedShopStore,
  readStore,
} from "@/lib/store";

export async function getPublishedCities() {
  return getPublishedCitiesStore();
}

export async function getAllCities() {
  const store = await readStore();
  return [...store.cities].sort((left, right) => left.name.localeCompare(right.name));
}

export async function getCityDirectory() {
  return getCityDirectoryStore();
}

export async function getCityWithPublishedShops(citySlug: string) {
  return getCityWithPublishedShopsStore(citySlug);
}

export async function getPublishedShop(citySlug: string, shopSlug: string) {
  return getPublishedShopStore(citySlug, shopSlug);
}

export async function getAdminCitiesOverview() {
  return getAdminCitiesOverviewStore();
}

export async function getAdminShopsOverview() {
  return getAdminShopsOverviewStore();
}

export async function getAdminShopById(id: number) {
  return getAdminShopByIdStore(id);
}
