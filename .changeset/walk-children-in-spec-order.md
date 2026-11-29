---
'@codama/visitors-core': minor
---

Walk the children of every node in the declaration order of the spec, in both the merge and the identity visitors, like the Rust visitors. Previously, a few nodes walked some children first, e.g. the `pdas` of a `programNode` before its accounts and instructions, or the `count` of an `arrayTypeNode` before its `item`, and the identity visitor visited every single child of a node before its list children. Results are unchanged, but the order in which visitors, interceptors and node selectors see nodes changes, including which siblings are visited before an identity visitor drops a node whose required child returns `null`, and so do the output of `getDebugStringVisitor` and the order of validation items. A pda link now resolves to the pda of its program rather than to a pda of the same identifier inlined in a `pdaValueNode`.

```ts
visit(arrayTypeNode(publicKeyTypeNode(), prefixedCountNode(integerTypeNode('u64'))), getDebugStringVisitor());
// Before: arrayTypeNode(prefixedCountNode(integerTypeNode[u64]), publicKeyTypeNode)
// After:  arrayTypeNode(publicKeyTypeNode, prefixedCountNode(integerTypeNode[u64]))
```
