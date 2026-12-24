---
'@codama/dynamic-address-resolution': patch
---

Encode number values of PDA seeds with the declared type of the seed. `constantPdaSeedNode(numberTypeNode('u64'), numberValueNode(1))` was encoded as the single byte `[1]` instead of the eight bytes of a `u64`, so the derived address did not match the program's, and values outside the `u8` range, such as `-1` for an `i8` seed or anything above 255, were rejected. The same goes for number values given to variable seeds through a `pdaSeedValueNode`.
