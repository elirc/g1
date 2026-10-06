# Concepts

## 1. A foreign key is an invariant, whatever the storage

`StoreShop.cityId` (`src/lib/store.ts:22`) is a number. The route schema accepts any positive integer (`src/app/api/admin/shops/route.ts:9`). Neither fact proves that city 999 exists.

In Postgres, the declared reference `shops.city_id -> cities.id` (`db/schema.ts:39-41`) would reject an orphan at insert time. In a JSON file there is no engine to do that, so the code must check it before mutating:

```ts
const store = await readStore();
if (!store.cities.some((city) => city.id === payload.cityId)) {
  throw new Error("City not found.");
}
```

What an orphan shop would have broken:

- `getAdminShopsOverviewStore` would show it with `city: null` (`enrichShop`, line 120).
- No public page would ever list it, because every public read starts from a city slug.
- `deleteCityByIdStore` could never cascade it away, because no city has its id.

## 2. Shape, relationship and permission are different checks

| Question | Answered by | Failure |
|---|---|---|
| Is the caller an admin? | `ensureAdminRequest` (`src/lib/admin-auth.ts:27-52`) | 401, or 500 if `ADMIN_SECRET` is unset |
| Is the body well-formed? | `createShopSchema` (`route.ts:8-19`) | 400 with the Zod message |
| Does the parent exist? | the guard (`store.ts:328-330`) | 400 "City not found." |
| Is the name unique in the city? | **nothing** | duplicate slug is written |

The guard is not authorization: an admin may attach a shop to *any* existing city. It is not ownership either, because this app has no per-user records.

## 3. Strict equality is part of the contract

`city.id === payload.cityId` uses `===`. Called directly with the string `"7"`, the store refuses, even though city 7 exists. Test 2 asserts this. The route never sends a string, because Zod requires a number. But the store is a library function, and its own contract should not depend on every caller's validation.

## 4. Check before you allocate

The guard sits after `readStore()` and before the following steps:

- `new Date()` (line 331)
- `nextId` (line 334)
- `push` (line 353)
- `writeStore` (line 354)

Placing it later, between `push` and `writeStore`, would produce the same saved bytes, because the rejected object was a fresh parse that is then discarded. The order still matters for readers, and for the day someone caches the parsed store. Rejections should happen before any work that looks like progress. 07 has the worksheet.

## 5. What the guard does not cover

- **Uniqueness.** The Drizzle schema has `uniqueIndex("shops_city_slug_idx")` (`db/schema.ts:65`). The JSON store does not, so two "Good Shop" creates in one city produce two rows with slug `good-shop`. Test 4 pins that as current policy. Public routing then shows only the first; see 05 Exercise 3.
- **City slug uniqueness.** `cities.slug` is `.unique()` in the schema (line 27). `upsertCityStore` treats a repeated slug as "update that city", and `updateCityByIdStore` does not check at all.
- **Concurrency.** Every write is read-modify-write of the whole file with no lock. Two concurrent creates can both compute the same `nextId`, and the second `writeFile` silently drops the first shop. Single-threaded Node does not prevent this, because each `await` yields between the read and the write.
- **Crash safety.** `writeFile` replaces the file in place. A crash mid-write leaves truncated JSON, and every later `readStore` throws.
