---
'@codama/nodes-from-anchor': patch
---

Resolve the generic arguments that Anchor types pass through to other generic types, e.g. `Outer<T> { inner: Inner<T> }`. They were looked up among the parameters of the inner type, which exceeded the call stack or used the wrong type when both types share a parameter name, and const parameters gave arrays of size `NaN`.
