# Solutions and review

Every Check in 05 was executed on 2026-10-06 against the current source. Exercise 2's sabotage ran on a scratch copy.

## Exercise answers

**1. Predict, then run.**

| Input | Id allocated? | `writeFile` | Caller sees |
|---|---|---|---|
| `cityId: 7` | yes (10 in the test fixture) | once | the new shop |
| `cityId: 999` | no | never | `Error("City not found.")` |
| `cityId: '7'` | no | never | `Error("City not found.")`, because `===` |
| `cityId: 7`, `writeFile` throws | yes, in memory only | one failed attempt | the original disk error, identical object |
| `cityId: 7`, twice | 10, then 11 | twice | two shops with the same slug |

**2. Delete the guard.** Only test 2 fails (`Missing expected rejection.`). The positive tests cannot tell whether a guard exists; only a negative test with a non-empty fixture can. Test 2 also loops over `'7'`, so a "fix" using loose `==` would fail it too.

**3. Duplicate slugs.** Confirmed: both rows have slug `good-shop`. `getPublishedShopStore` returns the first one (`find`, `store.ts:187-190`), while the city page lists both. The second shop's card links to a page that shows the first. `uniqueIndex("shops_city_slug_idx").on(table.cityId, table.slug)` (`db/schema.ts:65`) is the constraint the JSON store lacks. The smallest store-side fix rejects a create when `store.shops.some(s => s.cityId === payload.cityId && s.slug === slug)`. It must change test 4, which currently *pins* duplicates as the policy, so treat it as a deliberate contract change.

**4. Upsert overwrites.** Confirmed: city 7 keeps its id and gets the new name and state, and the route returns 201. This is by design (`upsertCityStore`), but the route and admin UI call it "create". A reviewer should ask for either `409 Conflict` on a taken slug, or a UI label that says "create or update".

**5. Two cities, one slug.** Confirmed: slugs become `['north', 'north']`, and `/cities/north` shows city 7 forever. City 8's shops disappear from public pages without being deleted. The fix is a uniqueness check in `updateCityByIdStore` that excludes the city being edited.

**6. Colons in the secret.** Confirmed:
- `Bearer pa:ss` is accepted.
- `Basic base64("admin:pa:ss")` is rejected, because `split(":")` yields `['admin', 'pa', 'ss']` and line 17 takes `'pa'`.

The fix is `const i = decoded.indexOf(":"); const password = i >= 0 ? decoded.slice(i + 1) : decoded;`. Separately, `!==` on strings can return early on the first differing character. `timingSafeEqual(Buffer.from(a), Buffer.from(b))` after a length check removes that timing signal. It matters little for a localhost admin and a lot for anything deployed. The repo ships a `vercel.json`, so deployment is plausible.

**7. Lost update.** Request A awaits `readStore()` (line 327). Request B runs its own `readStore()` before A reaches `writeStore()` (line 354). Both see max id 30, both build shop 31, and the second `writeFile` overwrites the first. One shop is lost, with no error. The two fixes:

- **Serialize** read-modify-write per file path with a promise chain: `queue = queue.then(() => work())`. This is cheap, but only works within one process, and a Vercel deployment runs many.
- **Switch to the unused Drizzle schema** (`db/`). Postgres then assigns `serial` ids and enforces the FK and the unique index, so this whole course's guard becomes a database constraint.

## Review of the fix itself

**Approve, with notes.**

- The guard is placed before `now`, `nextId`, `push` and `writeStore` (`store.ts:328-330`). Test 2 proves zero writes and unchanged bytes for an unknown and a wrongly typed id.
- Test 1 proves the valid path is unchanged: normalization, id 10, existing rows preserved, one write.
- Test 3 proves disk errors are not swallowed or rewrapped.
- Note: the route maps "City not found." to 400 (`route.ts:55-60`), the same status as a malformed body. A client cannot distinguish "fix your JSON" from "that city was deleted". 404 or 422 would be clearer, but it is a route change and nothing here tests the route.
- Note: test 4 enshrines duplicate slugs. That is honest about current behavior, but it is not a policy anyone chose. Raise it as its own ticket (Exercise 3).

## Beyond this diff

1. **Uniqueness is unenforced** for shop slugs per city and for city slugs (Exercises 3-5). This has visible effects on public URLs.
2. **Every write is a lost-update risk** (Exercise 7). It also has a crash-safety risk: `writeFile` in place, no temp-file-and-rename.
3. **The `db/` schema and `src/lib/anthropic.ts` are dead code** relative to `src/`. Either wire them in or mark them clearly as unused. A new contributor reading `BAGEL_ATLAS_CODEX_PROMPT.md` will otherwise assume Postgres is live.
4. **Admin auth parsing** (Exercise 6).
