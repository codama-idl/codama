---
'@codama/nodes-from-anchor': patch
---

Parse number constants that legacy Anchor IDLs keep as Rust source, e.g. `1_000_000` or `- 443636`, instead of turning them into strings.
