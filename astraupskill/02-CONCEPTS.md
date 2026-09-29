# Referential integrity in a file store

A foreign key is a relationship invariant even when persistence is JSON. A numeric cityId is syntactically valid but semantically invalid if no city exists. Creation must establish parent existence before child mutation.

The patch preserves existing normalization and scoring behavior. It adds no cascade policy and does not change deletion.

Exercise: classify malformed payload versus unknown city. Answer: route validation handles shape; the store raises City not found. The VM test does not prove multi-process locking or SQL constraints. Links: [store](../src/lib/store.ts), [schema](../db/schema.ts).

Call this parent existence or referential integrity, not user ownership: city membership does not authorize an actor. Authentication remains in the admin request helper, which the focused tests do not run. Likewise, a parent check does not enforce unique shop names. Repeating a valid create allocates another id with the same slug under the current policy. A future uniqueness rule needs its own contract and concurrency design. The same-file parent lookup provides a useful single-operation check, but another process could still modify the file between read and write.
