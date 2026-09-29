# Shop verification

Command: `node --experimental-vm-modules --test tests/runtime-shop-city.test.mjs`. Four tests pass against actual createShopStore: valid city attaches and writes once; unknown city rejects with no additional write or shop.

The local loader supplies explicit I/O and utility doubles. Evidence and JSON report numeric executedTests 4.

Limits: no live filesystem, SQL, HTTP auth, concurrency, or deletion cascade. Links: [source](../src/lib/store.ts), [test](../tests/runtime-shop-city.test.mjs), [snapshot](snapshots/src-lib-store.ts.before), [loader](../tests/helpers/load-typescript.mjs).

The accepted label crud-b04-astra-runtime has four passing cases. Actual store and utility modules execute, while filesystem, path, slugify, clsx, scoring and research-schema dependencies are adapters. Nullable-text and array cleanup are real; third-party slug generation is not. The local Next.js documentation directory was absent after dependency cleanup, and no framework API was changed. The write-failure case verifies rejection with the original error, not preservation under a real partial disk write. All failed attempts remain in workspace evidence; accepted logs and exact command are linked below after review.

## Astra execution evidence

The captured focused production-source suite executed 4 tests: all passed, zero failed and zero skipped. Read the [captured output](evidence/crud-b04-astra-runtime.log) and [exact command and limits](evidence/results.json). Earlier check records remain preserved in the workspace.
