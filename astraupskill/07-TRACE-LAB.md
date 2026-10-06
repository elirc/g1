# Trace a shop create

Trace each input through `createShopStore` (`src/lib/store.ts:315-356`). Record five events in order: read, parent check, construction, push, write. Fill in the worksheet before checking it against the TAP output of `tests/runtime-shop-city.test.mjs`.

## Worksheet

| Input | `mkdir` + `readFile` | Guard (328) | `nextId` / construct (331-351) | `push` (353) | `writeFile` (354) | Result |
|---|---|---|---|---|---|---|
| `cityId: 7` | | | | | | |
| `cityId: 999` | | | | | | |
| `cityId: '7'` | | | | | | |
| `cityId: 7`, write fails | | | | | | |

## Answer key

| Input | `mkdir` + `readFile` | Guard (328) | `nextId` / construct (331-351) | `push` (353) | `writeFile` (354) | Result |
|---|---|---|---|---|---|---|
| `cityId: 7` | yes | pass | id 10 | yes | once, succeeds | returns shop |
| `cityId: 999` | yes | **throw** | no | no | never | `City not found.` |
| `cityId: '7'` | yes | **throw** (`===`) | no | no | never | `City not found.` |
| `cityId: 7`, write fails | yes | pass | id 10 | yes, in memory | one failed attempt | original error; saved bytes unchanged |

## Two subtleties

**"No side effects" means "no write".** `readStore` calls `ensureStoreFile` (lines 82-85), which runs `mkdir` on `local-data/`, before the guard can run. In the test this is a no-op stub. On a real disk it can create a directory even for a rejected request. The tests assert zero `writeFile` calls, which is the precise claim.

**Guard placement is not fully observable from saved bytes.** Suppose the guard were moved to sit after `push` but before `writeStore`. Every test would still pass. The pushed shop lives only in the object `readStore` parsed for this call, and that object is thrown away. Test 2 cannot tell the difference. The source order is still the contract: rejections come before anything that looks like progress. Review it by reading the code, not only by running tests.

## Trace the response layer (source only)

Continue the `999` trace into the route. `createShop` (`src/lib/research.ts:35-53`) rethrows. The catch at `src/app/api/admin/shops/route.ts:55-60` sees an `Error` and answers `400 { "error": "City not found." }`.

Now trace a body with `cityId: "7"` (a string) through the route instead of the store. Zod rejects it at line 40, before `createShop` is ever called, and that is also a 400. The client gets the same status for two different problems; 06 discusses it.

## Trace a delete, for contrast

`deleteCityByIdStore(7)` (lines 295-313) collects the city's shop ids, then filters cities, shops and source mentions, then writes once. The schema's `onDelete: "cascade"` (`db/schema.ts:41`) is hand-implemented here. If a future change adds another child collection (for example reviews), this function must be updated by hand. A database would not need that.
