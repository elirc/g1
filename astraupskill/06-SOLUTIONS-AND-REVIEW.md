# Review shop ownership

A good review checks the city predicate, error contract, zero-write path, and unchanged valid payload normalization. Reject tests that only inspect thrown text or allow an orphan in the fixture.

The test uses actual store code and a serialized data boundary, but not a live filesystem. A broader review may add concurrent write behavior and database schema checks separately.

Rubric: parent existence, side-effect order, response compatibility, and honest limits. Links: [source](../src/lib/store.ts), [snapshot](snapshots/src-lib-store.ts.before), [test](../tests/runtime-shop-city.test.mjs).

Starting from id nine, valid creates return ten and then eleven; duplicate names are still allowed. City 999 and string "7" fail the strict predicate without writeFile calls. The actual text utility turns a whitespace-only address into null and deduplicates trimmed specialties. A disk adapter rejection returns no successful shop to the caller and preserves the original error. The route's existing catch would map an Error message to 400, but that handler was not executed. Full review credit requires separating parent integrity, authentication, normalization, uniqueness and persistence guarantees rather than treating them as one generic validation feature.
