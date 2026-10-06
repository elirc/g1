# Worked change

## The diff

```bash
diff <(tr -d '\r' < astraupskill/snapshots/src-lib-store.ts.before) <(tr -d '\r' < src/lib/store.ts)
```

```
327a328,330
>   if (!store.cities.some((city) => city.id === payload.cityId)) {
>     throw new Error("City not found.");
>   }
```

That is the whole source change. Before it, `createShopStore` went straight from `readStore()` to `const now = new Date().toISOString()`, and wrote `cityId: payload.cityId` into the new shop unchecked.

## Why this shape

- **`some`, not `find`.** The function only needs a yes/no answer. Nothing from the city is copied into the shop.
- **Same message as the existing import path.** `ingestManualResearchStore` already refuses an unknown city with `City not found for import.` (`store.ts:455-459`). The two write paths into `shops` now agree that a parent must exist.
- **A plain `Error`.** The store never picks HTTP statuses. The route's catch-all turns the message into a 400 (`route.ts:55-60`). Whether a missing parent should be 404 or 422 instead is a route decision; see 06.
- **No change to `nextId`, slugging or text cleaning.** Valid creates behave exactly as before.

## What a valid create produces

Test 1 starts from a store with city 7 and one existing shop, `{ id: 9, cityId: 7, name: 'Existing' }`. It creates with name `' Good Shop '`, address `'   '`, and specialties `[' plain ', 'plain', '']`. The result:

| Field | Value | Why |
|---|---|---|
| `id` | `10` | `nextId` is max id + 1 (`store.ts:78-80`) |
| `cityId` | `7` | |
| `name` | `'Good Shop'` | `.trim()` (line 336) |
| `slug` | `'good-shop'` | `createSlug`; slugify is stubbed in the test, so only the options `{ lower, strict, trim }` are checked |
| `address` | `null` | `cleanNullableText` maps whitespace-only to `null` (`src/lib/utils.ts:16-23`) |
| `specialties` | `['plain']` | `cleanStringArray` trims, drops empties, dedupes (`utils.ts:25-37`) |
| `isPublished` | `false` | new shops are drafts |
| `createdAt` | equal to `updatedAt` | one `now` |

The saved JSON keeps shop 9 byte-for-byte, appends shop 10, and leaves `cities` unchanged. `writeFile` is called exactly once.

## What a rejected create produces

Called with `cityId: 999`, or with the string `'7'`:

- `readStore` runs, including `mkdir`
- the guard throws `City not found.`
- `writeFile` is never called and the serialized store is byte-identical

The route would answer `400 { "error": "City not found." }`. That last step is source-reviewed only; no test executes the route.
