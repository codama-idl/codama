---
'codama': patch
'@codama/visitors': patch
---

Fix two README examples that fail on 2.0. The `codama` README now transforms `integerTypeNode`s, since `numberTypeNode` no longer exists, and its `Codama` interface shows the `'rootNode'` key that `accept` and `update` require. The `@codama/visitors` README now applies `fillDefaultPdaSeedValuesVisitor` to an instruction input value with `visit`, since `codama.update` throws with it.
