---
'@codama/dynamic-address-resolution': patch
'@codama/dynamic-instructions': patch
'@codama/dynamic-client': patch
---

Use the default value of instruction arguments that are not provided. Arguments such as the `idempotent` flag of token-2022's `removeTokenMetadataKey`, which defaults to `false`, were rejected as missing instead of being encoded with their default value, and their generated types marked them as required. The default value is also used when resolving accounts, e.g. for PDA seeds, and an option argument with a default value other than `none` now uses it when not provided, instead of `none`.
