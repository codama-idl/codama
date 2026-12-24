---
'@codama/dynamic-codecs': patch
---

Honor the endianness of number types. `numberTypeNode('u64', 'be')` was encoded and decoded as little-endian, so values and PDA seeds of big-endian numbers did not match what the program and generated clients use.
