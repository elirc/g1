# Worked create change

Before, createShopStore read the store and immediately built a shop with payload.cityId. After, it checks `store.cities.some(city => city.id === payload.cityId)` and throws `City not found.` before generating now or pushing.

Valid city 7 creates slug good-shop and writes once. City 999 throws and leaves serialized shops and write count unchanged.

Compare [snapshot](snapshots/src-lib-store.ts.before) to [source](../src/lib/store.ts). The minimal diff enforces parent existence without broad schema changes.

Diff prompt: identify the exact line before timestamp creation and explain why its position prevents partial writes. 
 This keeps valid catalog writes unchanged.

The accepted positive fixture starts with shop id nine, so the next id must be ten. Existing rows and cities must survive serialization unchanged. Name whitespace is trimmed, an empty address becomes null, duplicate specialties collapse and publication remains false. Actual utility functions execute for text and array cleanup; slugify itself is an explicit adapter, so only its options and propagation are asserted. This distinction prevents a passing test from claiming coverage of a third-party algorithm it never loaded. The source patch remains the small parent guard; broader tests protect the surrounding valid behavior.
