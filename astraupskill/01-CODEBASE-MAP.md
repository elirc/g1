# Map

## Layers

```text
src/app/api/admin/*/route.ts     auth (ensureAdminRequest) -> Zod parse -> call research.ts -> JSON response
src/lib/research.ts              thin pass-through wrappers (createShop, upsertCity, deleteCityById, ...)
src/lib/data.ts                  thin read wrappers used by pages (getPublishedCities, getAdminShopById, ...)
src/lib/store.ts                 every read and write against local-data/store.json
src/lib/utils.ts                 createSlug (slugify), cleanNullableText, cleanStringArray
```

Pages under `src/app/cities/...` and `src/app/admin/...` read through `data.ts`. All five admin API routes call `ensureAdminRequest` first. `db/` (Drizzle plus Neon) is present but unused by `src/`.

## The create path

| Step | Where | What happens |
|---|---|---|
| 1 | `src/app/api/admin/shops/route.ts:33-37` | `ensureAdminRequest`; a 401 or 500 response returns early |
| 2 | `route.ts:8-19`, `40` | `createShopSchema.parse`: `cityId` is `z.number().int().positive()`, `name` is a trimmed non-empty string, everything else optional |
| 3 | `route.ts:41-52` | Optional fields become `null` and `specialties` defaults to `[]`; then `createShop(...)` |
| 4 | `src/lib/research.ts:35-53` | `createShop` spreads the payload into `createShopStore`, with no other logic |
| 5 | `src/lib/store.ts:327` | `readStore()` (lines 87-92): `ensureStoreFile` runs `mkdir` on `local-data/`, then `readFile` and `JSON.parse` |
| 6 | `store.ts:328-330` | **The guard.** `store.cities.some((city) => city.id === payload.cityId)`, else `throw new Error("City not found.")` |
| 7 | `store.ts:331-351` | Build the shop: `id: nextId(store.shops)` (max id + 1, lines 78-80); slug from `createSlug(name)`; text cleaned; `bagelScore: 0`, `hours: null`, `isPublished: false` |
| 8 | `store.ts:353-355` | `push`, `writeStore` (lines 94-97: `mkdir` again, then `writeFile` of the whole store), `return shop` |
| 9 | `route.ts:54` | `201 { shop }` |
| err | `route.ts:55-60` | *Any* thrown error, Zod or `City not found.`, becomes `400 { error: message }` |

The store throws plain `Error`s and never chooses an HTTP status; the route maps everything to 400. Note that `mkdir` runs even on the rejection path (step 5), so "no side effects" here precisely means "no `writeFile`".

## Every write function in `store.ts`

Each one reads the whole file, changes the parsed object, and writes the whole file back. None of them takes a lock.

| Function | Lines | Parent or uniqueness checks |
|---|---|---|
| `upsertCityStore` | 234-268 | Looks up by slug. If a city already has that slug, it **overwrites** that city's name, state and description in place (245-253). |
| `updateCityByIdStore` | 270-293 | None. It can set a slug that another city already uses. |
| `deleteCityByIdStore` | 295-313 | Cascades by hand: removes the city's shops and their source mentions. |
| `createShopStore` | 315-356 | City must exist (the fix). Slug is **not** checked for uniqueness. |
| `updateShopByIdStore` | 358-403 | Re-slugs from the new name with no collision check. Replaces all of the shop's mentions. |
| `deleteShopByIdStore` | 405-418 | Removes the shop and its mentions. |
| `ingestManualResearchStore` | 449-536 | City must exist (455-459). Matches existing shops by `(cityId, slug)` and updates them; otherwise inserts. |

## How reads find a shop

`getPublishedShopStore(citySlug, shopSlug)` (lines 179-197) uses `find`, which returns the *first* city with that slug and the *first* published shop with that slug. When slugs are duplicated, later rows become unreachable from public URLs. 05 Exercises 3-5 measure this.

## The schema that is not used

`db/schema.ts` declares the constraints a database would enforce:

- `cities.slug` is `.unique()` (line 27)
- `shops.city_id` references `cities.id` with `onDelete: "cascade"` (lines 39-41)
- `uniqueIndex("shops_city_slug_idx").on(cityId, slug)` (line 65)

The JSON store re-implements only the first half of that by hand: the foreign key on create (the fix) and the cascade on delete. 02 explains why the gap matters.
