# Practice

All exercises run from the repo root with no `npm install`. Put new tests in `tests/practice-*.test.mjs` and run them with:

```bash
node --experimental-vm-modules --test tests/practice-store.test.mjs
```

Delete them when you are done. For exercises that edit `src/`, restore with `git checkout -- src` and re-run the main suite (4 pass).

## Shared setup for Exercises 3-6

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTypeScript } from './helpers/load-typescript.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const storage = { json: '', writes: 0 };
const fs = { mkdir: async () => {}, readFile: async () => storage.json,
  writeFile: async (_p, v) => { storage.writes++; storage.json = v; } };
const store = await loadTypeScript('src/lib/store.ts', { root, globals: { process: { cwd: () => '/stage' } }, stubs: {
  'node:fs/promises': fs,
  'node:path': { default: { join: (...p) => p.join('/'), dirname: (v) => v.slice(0, v.lastIndexOf('/')) } },
  '@/lib/scoring': { computeBagelScore: () => 0 }, '@/lib/research-schema': { researchResponseSchema: {} },
  clsx: { default: () => '' },
  slugify: { default: (v) => v.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') } } });
const city = (id, slug) => ({ id, name: slug, slug, state: 'NY', description: null, createdAt: '2026-01-01' });
const payload = { cityId: 7, name: 'Good Shop', neighborhood: null, address: null, priceRange: '$$',
  orderStyle: 'counter', specialties: [], editorialSummary: null, website: null, instagram: null };
```

---

## Exercise 1: Predict, then run (easy)

**Goal.** For each of these inputs to `createShopStore`, predict whether an id is allocated, whether `writeFile` is called, and what the caller sees:

- `cityId: 7`
- `cityId: 999`
- `cityId: '7'`
- `cityId: 7` with `writeFile` throwing
- `cityId: 7`, twice

**Check.** `node --experimental-vm-modules --test tests/runtime-shop-city.test.mjs` prints `# pass 4`. Compare your answers with the table in [07](07-TRACE-LAB.md).

## Exercise 2: Delete the guard (easy)

**Goal.** Remove `store.ts:328-330`. Predict which tests fail and what the failure message says.

**Check.** Exactly test 2 (`unknown and wrong-type parent ids ...`) fails, with `Missing expected rejection.`. The other three pass, because none of them uses a missing city. Restore the lines.

## Exercise 3: Duplicate slugs hide a shop (medium)

**Goal.** Show that two shops with the same name in one city are both stored, both listed on the city page, but only the first is reachable at its own URL.

**Hint.** Create twice. Then set `isPublished = true` on both rows in `storage.json` (parse, edit, stringify). Then call `getPublishedShopStore('north', 'good-shop')` (`store.ts:179-197`) and `getCityWithPublishedShopsStore('north')` (155-177).

```js
test('duplicate slug shadows the second shop', async () => {
  storage.json = JSON.stringify({ cities: [city(7, 'north')], shops: [], sourceMentions: [] });
  const a = await store.createShopStore(payload);
  const b = await store.createShopStore(payload);
  const s = JSON.parse(storage.json); s.shops.forEach((x) => (x.isPublished = true)); storage.json = JSON.stringify(s);
  assert.equal(b.slug, a.slug);
  assert.equal((await store.getPublishedShopStore('north', 'good-shop')).id, a.id);
  assert.equal((await store.getCityWithPublishedShopsStore('north')).shops.length, 2);
});
```

**Check.** The test passes: the city page lists two cards linking to the same URL, and that URL always resolves to shop `a`. Name the constraint in `db/schema.ts` that would have prevented this.

## Exercise 4: "Create city" can rename an existing city (medium)

**Goal.** `POST /api/admin/cities` calls `upsertCityStore` (`store.ts:234-268`). Show what happens when the submitted slug already exists.

```js
test('upsert with an existing slug overwrites that city', async () => {
  storage.json = JSON.stringify({ cities: [city(7, 'north')], shops: [], sourceMentions: [] });
  const r = await store.upsertCityStore({ name: 'Somewhere Else', slug: 'north', state: 'ca' });
  const s = JSON.parse(storage.json);
  assert.equal(r.id, 7);
  assert.equal(s.cities.length, 1);
  assert.equal(s.cities[0].name, 'Somewhere Else');
  assert.equal(s.cities[0].state, 'CA');
});
```

**Check.** The test passes. The route answers `201` (`src/app/api/admin/cities/route.ts:44`) for what was actually an update to city 7. Decide whether "create" should reject a taken slug with 409 instead.

## Exercise 5: Two cities, one slug (medium)

**Goal.** Show that `updateCityByIdStore` (`store.ts:270-293`) can give city 8 the slug of city 7, and which city the public page then shows.

**Check.**
- After `updateCityByIdStore(8, { name: 'South', slug: 'north', state: 'NY' })` on a store with cities `north` (7) and `south` (8), the saved slugs are `['north', 'north']`.
- `getCityWithPublishedShopsStore('north')` returns city 7. City 8 and its shops have no public URL.

## Exercise 6: A shared secret with a colon (medium)

**Goal.** `extractSecret` (`src/lib/admin-auth.ts:3-25`) decodes Basic credentials with `decoded.split(":")` and takes the second element. Show which secrets cannot log in through Basic auth.

**Hint.** Load `src/lib/admin-auth.ts` with:

- stubs `'next/server': { NextRequest: class {}, NextResponse: { json: (body, init) => ({ body, status: init?.status ?? 200 }) } }`
- globals `{ process: { env: { ADMIN_SECRET: 'pa:ss' } } }`

Build requests as `{ headers: { get: (n) => n === 'authorization' ? h : null } }`.

**Check.**
- `Bearer pa:ss` returns `null` (allowed).
- `Basic base64("admin:pa:ss")` returns status 401: the extracted "password" is `pa`.
- A missing header returns 401.

Propose a fix that splits only at the *first* colon. Then say why `receivedSecret !== expectedSecret` (line 39) should become `crypto.timingSafeEqual` on equal-length buffers.

## Exercise 7: Lost update (hard, design)

**Goal.** Explain how two concurrent `POST /api/admin/shops` requests in one Node process can both read the store, both compute `nextId = 31` (the highest shop id in `local-data/store.json` is 30), and lose one shop. Then propose two fixes.

**Hint.** Each `await` in `createShopStore` (`readStore` at 327, `writeStore` at 354) yields to the event loop.

**Check.** Your answer names the lines where each request reads and writes, and proposes two fixes with their costs:

1. A per-file promise queue that serializes read-modify-write. In-process only.
2. Moving to the Drizzle schema in `db/`, where `serial` ids and `shops_city_slug_idx` make the database arbitrate.
