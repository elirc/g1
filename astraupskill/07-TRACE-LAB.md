# Trace a shop create

Trace city 7: read, find city, timestamp, construct shop, push, write, return. Trace city 999: read, city check fails, no timestamp-dependent mutation, no write.

Mutation lab removes the guard; unknown city test then sees a second shop and write count changes. Moving the guard after push but before write is not detectable solely from saved bytes; inspect source order separately.

Use [store](../src/lib/store.ts), [research](../src/lib/research.ts), and [test](../tests/runtime-shop-city.test.mjs). The trace is single-process and mocked at I/O.

Trace prompt: record read, parent check, child construction, push, and write as separate events. 
 Compare each event with the TAP log.

Use this worksheet to separate attempts from durable effects:

| Input | Read and directory setup | Guard | writeFile |
|---|---|---|---|
| Valid city | Attempted | Pass | Once |
| Unknown city | Attempted | Throw | Never |
| String city id | Attempted | Throw | Never |
| Valid city, write fails | Attempted | Pass | One failed attempt |

An in-memory push before a later throw does not necessarily change the saved JSON, because readStore parsed a fresh object. Therefore a zero-write assertion cannot detect every temporary object mutation. Inspect source placement as well as observable I/O; the accepted guard precedes both construction and push.
