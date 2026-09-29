# Practice parent-child writes

Predict valid city, missing city, and repeated valid city outcomes. For each, state whether an ID is allocated, whether JSON is written, and whether a shop appears.

Record your predictions before reading the separate solutions chapter.

Add a project exercise: if cities are deleted with cascading shops, explain why create validation still matters. Source links: [store](../src/lib/store.ts), [route](../src/app/api/admin/shops/route.ts), [test](../tests/runtime-shop-city.test.mjs).

Practice prompt: predict whether duplicate city names or duplicate shop names are addressed by this patch; they are separate policies.

Use two points each for relationship validation, valid normalization, preservation of existing rows, error propagation and limits. Predict the result for cityId 7 versus the string "7" when calling the store directly, then compare this with the route's numeric schema. For mutation practice, remove the guard and observe the rejected-call assertion fail. For design practice, draw two processes that read the same highest id before either writes; explain what can be lost. Propose a database constraint or serialized write mechanism as future work without claiming the current patch implements it.
