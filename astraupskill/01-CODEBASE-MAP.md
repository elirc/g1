# Map shop creation

The admin route authenticates, parses a Zod payload, calls research.createShop, and returns 201. research.ts delegates to createShopStore. store.ts reads JSON, constructs a StoreShop, and writes it.

The city catalog is in the same store shape. The new precondition belongs immediately after readStore and before timestamps, IDs, or push.

Trace route, research wrapper, store lookup, slugging, write, response. Links: [route](../src/app/api/admin/shops/route.ts), [research](../src/lib/research.ts), [store](../src/lib/store.ts), [test](../tests/runtime-shop-city.test.mjs).

Read the POST handler carefully: it returns 201 only after creation succeeds, and maps caught errors to 400 with a message. The store throws a plain Error; it does not choose an HTTP status itself. The wrapper passes normalized optional fields through to the store. Within readStore, ensureStoreFile calls mkdir before reading, so rejected creation still may perform directory setup. The zero-write assertion specifically means no writeFile call. Follow the successful return object back through the wrapper to the response, marking which layers are only source-reviewed and which the VM actually executes.
