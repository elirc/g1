# Shop-city ownership course

The admin shop CRUD path accepts cityId and creates a catalog record. The old store wrote any numeric cityId, allowing orphan shops. The fix checks store.cities before assigning an ID or writing.

The runtime executes src/lib/store.ts with a real createShopStore function, an in-memory serialized store double, and four cases covering valid creation, invalid parents, write failure and repeated creation.

Links: [store](../src/lib/store.ts), [route](../src/app/api/admin/shops/route.ts), [test](../tests/runtime-shop-city.test.mjs), [snapshot](snapshots/src-lib-store.ts.before). No live filesystem or database claim.

Orientation prompt: explain why a catalog UI cannot make an arbitrary city ID safe. 
 The handoff records this bounded referential-integrity decision.

Use this project to distinguish request shape from relationship validity. A positive integer passes the route schema even when no corresponding city exists. The store guard closes that gap for direct callers as well as the admin UI. The expanded four-case lab also preserves existing rows, checks actual text/list normalization, propagates write failure and documents duplicate-name behavior. Begin with a prediction, inspect the before snapshot, then run the tests. Finish by explaining why reading a JSON file and later rewriting it is not equivalent to a database transaction.
