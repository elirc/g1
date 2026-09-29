# Test the orphan boundary

The Node VM command executes production TypeScript with explicit fs/promises, path, scoring, schema, and utility contracts. readFile returns fixture JSON and writeFile records calls.

The positive test proves the child contains cityId and write occurs. The negative test proves error text and zero writes; nonempty fixture prevents vacuous results.

Debug readStore output, city lookup, shop construction, and writeStore. Links: [test](../tests/runtime-shop-city.test.mjs), [loader](../tests/helpers/load-typescript.mjs), [store](../src/lib/store.ts). Limits exclude native database behavior.

Debug prompt: remove the city guard and observe the rejection assertion fail. 
 The fixture is intentionally nonempty.

The four accepted cases use fresh serialized fixtures. The negative matrix includes an unknown numeric id and a string containing the valid number, demonstrating strict comparison at the store boundary. A write-error case preserves error identity and records one attempted write, while a repeated-create case checks ids ten and eleven. The fixture's write adapter throws before saving bytes; real filesystem failures can behave differently. Do not infer atomic writes or rollback from that test. Debug the first mismatch in returned payload, serialized bytes or call count rather than assuming every failed assertion points at the city guard.
