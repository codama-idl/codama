# @codama/nodes-from-anchor

## 2.0.0-rc.3

### Patch Changes

- Updated dependencies [[`32efce1`](https://github.com/codama-idl/codama/commit/32efce1853db2e4ac7fe670f325332b0e3c562c8)]:
  - @codama/visitors@2.0.0-rc.2
  - @codama/errors@2.0.0-rc.2
  - @codama/fragments@2.0.0-rc.2
  - @codama/nodes@2.0.0-rc.2

## 2.0.0-rc.2

### Patch Changes

- [#1290](https://github.com/codama-idl/codama/pull/1290) [`8bf7e2a`](https://github.com/codama-idl/codama/commit/8bf7e2af6cb2ae5c0eac2b1c54067241a0215c38) Thanks [@Iamsohungrynow](https://github.com/Iamsohungrynow)! - Remove the quotes Anchor keeps around string constants, e.g. `pub const SEED: &str = "anchor";` now gives the value `anchor` instead of `"anchor"`.

## 2.0.0-rc.1

### Patch Changes

- Updated dependencies [[`141998e`](https://github.com/codama-idl/codama/commit/141998ef817294a79629c4592cdfdce93bd6939d)]:
  - @codama/nodes@2.0.0-rc.1
  - @codama/visitors@2.0.0-rc.1
  - @codama/errors@2.0.0-rc.1
  - @codama/fragments@2.0.0-rc.1

## 2.0.0-rc.0

### Major Changes

- [#1157](https://github.com/codama-idl/codama/pull/1157) [`64d52eb`](https://github.com/codama-idl/codama/commit/64d52eb19d4d853337fd1fbc3a874b1647e7960d) Thanks [@codama-releases](https://github.com/apps/codama-releases)! - Release Codama v2, supporting IDLs of the v2 standard. Upgrade v1 IDLs with the `codama upgrade` command or the `@codama/upgrade` package.

- [#1248](https://github.com/codama-idl/codama/pull/1248) [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Convert Anchor IDLs into Codama v2 IDLs. Alongside the new node model, the conversion now captures more of the Anchor IDL:
  
  - Instruction account `relations` become `anchor.relations` plugins listing the accounts that must hold the account's address in their data. Legacy (v00) relations are flipped to follow the direction of current (v01) IDLs.
  - PDA seeds can point to nested instruction arguments, following links to defined types, e.g. a `params.seed` seed becomes a `params_seed` seed whose value is `dataValueNode('params.seed')`. Only the PDAs of nested account seeds, e.g. `mint.authority`, are still skipped, since they require fetching the account.
  - Legacy (v00) instruction accounts get PDA default values from their `pda` attribute.
  - Instruction `returns` become the instruction's `returnData`.
  - Type aliases (`kind: 'type'`) of current (v01) IDLs resolve to their aliased type.
  - Programs, accounts and events carry their docs.
  
  **BREAKING CHANGES**
  
  **Identifiers keep the IDL's casing.** Names are no longer camelCased, so the identifiers of programs, accounts, instructions, arguments, types, events, errors and PDAs match the Anchor IDL, e.g. `transfer_tokens` in current (v01) IDLs. Discriminators are still derived from the names Anchor hashes.
  
  **Instruction arguments become instruction data.** Instructions store their discriminator and arguments as the fields of a `data` struct, and PDA seeds refer to them through `dataValueNode`s. The `instructionArgumentNodeFromAnchorV00` and `instructionArgumentNodeFromAnchorV01` helpers are removed: use `structFieldTypeNodeFromAnchorV00` and `structFieldTypeNodeFromAnchorV01` instead. The instruction account helpers take these data fields and an options bag instead of a positional prefix, and `pdaSeedNodeFromAnchorV01` returns `undefined` for seeds that cannot be expressed statically.
  
  ```diff
  - instructionAccountNodesFromAnchorV00(accounts, prefix);
  + instructionAccountNodesFromAnchorV00(accounts, dataFields, { definedTypes, prefix });
  - instructionAccountNodesFromAnchorV01(accounts, instructionArguments, prefix);
  + instructionAccountNodesFromAnchorV01(accounts, dataFields, { definedTypes, prefix });
  - pdaSeedNodeFromAnchorV01(seed, instructionArguments, prefix);
  + pdaSeedNodeFromAnchorV01(seed, dataFields, { definedTypes, prefix });
  ```
  
  The same applies to `instructionAccountNodeFromAnchorV00` and `instructionAccountNodeFromAnchorV01`.
  
  **Enum variant helpers unified.** The `enumEmptyVariantTypeNodeFromAnchorV0x`, `enumStructVariantTypeNodeFromAnchorV0x` and `enumTupleVariantTypeNodeFromAnchorV0x` helpers are replaced by `enumVariantTypeNodeFromAnchorV00` and `enumVariantTypeNodeFromAnchorV01`, which return an `enumVariantTypeNode` with a struct, tuple or no `data`.
  
  **Lossless numbers.** Numbers become `integerTypeNode`s or `floatTypeNode`s, and integer constants become string-encoded `integerValueNode`s, so 64- and 128-bit constants are no longer rounded.
  
  **No program origin.** Programs no longer carry an `origin`, which v2 removes.

- [#1264](https://github.com/codama-idl/codama/pull/1264) [`909960f`](https://github.com/codama-idl/codama/commit/909960ff465c07d0fa63f977fe01bb53c9111806) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Trim public exports that were only meant for internal use, so the public API only exposes what consumers need.
  
  **BREAKING CHANGES**
  
  **`@codama/errors` no longer exports `safeCaptureStackTrace`.** It was unused, even by `CodamaError`, and is also gone from `codama`, which re-exports it. Call `Error.captureStackTrace` directly if you need it.
  
  **`@codama/fragments/javascript` no longer exports `preferIncoming`.** Use `mergeImportMaps` or `addToImportMap`, which apply the same conflict-resolution rule.
  
  **`@codama/dynamic-address-resolution` no longer exports `OPTIONAL_NODE_KINDS`.** Check the type node kind directly, e.g. `isNode(type, ['optionTypeNode', 'remainderOptionTypeNode', 'zeroableOptionTypeNode'])`.
  
  **`@codama/nodes-from-anchor` only exports its root and program converters.** The per-node converters, their options types and the generics helpers are now internal. Convert whole IDLs with `rootNodeFromAnchor` (or `rootNodeFromAnchorV00`, `rootNodeFromAnchorV01`, `programNodeFromAnchorV00` and `programNodeFromAnchorV01`) and pick the nodes you need from the result. The removed exports are:
  
  - `accountNodeFromAnchorV00`, `arrayTypeNodeFromAnchorV00`, `constantNodeFromAnchorV00`, `definedTypeNodeFromAnchorV00`, `enumTypeNodeFromAnchorV00`, `enumVariantTypeNodeFromAnchorV00`, `errorNodeFromAnchorV00`, `eventNodeFromAnchorV00`, `instructionAccountNodeFromAnchorV00`, `instructionAccountNodesFromAnchorV00`, `instructionNodeFromAnchorV00`, `mapTypeNodeFromAnchorV00`, `optionTypeNodeFromAnchorV00`, `pdaNodeFromAnchorV00`, `pdaSeedTypeNodeFromAnchorV00`, `setTypeNodeFromAnchorV00`, `structFieldTypeNodeFromAnchorV00`, `structTypeNodeFromAnchorV00`, `tupleTypeNodeFromAnchorV00`, `typeNodeFromAnchorV00` and `InstructionAccountNodeFromAnchorV00Options`.
  - `accountNodeFromAnchorV01`, `arrayTypeNodeFromAnchorV01`, `constantNodeFromAnchorV01`, `definedTypeNodeFromAnchorV01`, `enumTypeNodeFromAnchorV01`, `enumVariantTypeNodeFromAnchorV01`, `errorNodeFromAnchorV01`, `eventNodeFromAnchorV01`, `instructionAccountNodeFromAnchorV01`, `instructionAccountNodesFromAnchorV01`, `instructionNodeFromAnchorV01`, `optionTypeNodeFromAnchorV01`, `pdaSeedNodeFromAnchorV01`, `structFieldTypeNodeFromAnchorV01`, `structTypeNodeFromAnchorV01`, `tupleTypeNodeFromAnchorV01`, `typeNodeFromAnchorV01`, `unwrapGenericTypeFromAnchorV01`, `extractGenerics`, `GenericsV01`, `InstructionAccountNodeFromAnchorV01Options` and `PdaSeedNodeFromAnchorV01Options`.
  - `extractPdasFromProgram`: use `extractPdasVisitor` instead.
  
  ```diff
  - import { accountNodeFromAnchorV01 } from '@codama/nodes-from-anchor';
  - const account = accountNodeFromAnchorV01(idl.accounts[0], idl.types, generics);
  + import { rootNodeFromAnchor } from '@codama/nodes-from-anchor';
  + const account = rootNodeFromAnchor(idl).program.accounts?.[0];
  ```
  
  **`@codama/visitors-core` no longer exports `LINKABLE_NODES`, `getDependencies` and `assertNodePathHasProgram`.** These are also gone from `@codama/visitors` and `codama`, which re-export it. Use `findProgramNodeFromPath` to check that a path has a program, and `getResolvedInstructionInputsVisitor` to resolve instruction input dependencies.

- [#1260](https://github.com/codama-idl/codama/pull/1260) [`3ad402a`](https://github.com/codama-idl/codama/commit/3ad402a5bf132263c989921f9e049468861319b7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Require Node.js 22.12.0 or later.
  
  **BREAKING CHANGES**
  
  **Node.js 20 is no longer supported.** Every package now declares `"engines": { "node": ">=22.12.0" }`, the first Node.js 22 release that supports `require(esm)` by default. Node.js 20 reached its end of life in April 2026, and some dependencies (e.g. `commander`) already require Node.js 22.12.0.

### Patch Changes

- [#1260](https://github.com/codama-idl/codama/pull/1260) [`3ad402a`](https://github.com/codama-idl/codama/commit/3ad402a5bf132263c989921f9e049468861319b7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Inline `@noble/hashes` in CommonJS builds so `require` works on Node.js versions without `require(esm)` support.

- [#1248](https://github.com/codama-idl/codama/pull/1248) [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix the instruction discriminators of legacy (v00) IDLs and the error thrown for unknown generic types:
  
  - Instruction names containing acronyms now hash to the name Anchor uses, e.g. `setHTTPConfig` hashes `global:set_http_config` instead of `global:set_h_t_t_p_config`.
  - Shank instruction discriminators below 16 are zero-padded to a full byte, e.g. `0a` instead of `a`.
  - References to an unknown generic type in current (v01) IDLs throw a `CODAMA_ERROR__ANCHOR__GENERIC_TYPE_MISSING` error instead of a `TypeError`.
- Updated dependencies [[`cedeb1e`](https://github.com/codama-idl/codama/commit/cedeb1e45d0434219895cfa90a9cdf3410da7ac0), [`1f0fb88`](https://github.com/codama-idl/codama/commit/1f0fb881c3334110ea673772dcdb832c1e3885df), [`3f76a7f`](https://github.com/codama-idl/codama/commit/3f76a7f841a195a86d1fa812ba1d781b1acb1a43), [`e1cce0d`](https://github.com/codama-idl/codama/commit/e1cce0d1b1841c82f58896381b628c2beb6962d6), [`64d52eb`](https://github.com/codama-idl/codama/commit/64d52eb19d4d853337fd1fbc3a874b1647e7960d), [`e92df74`](https://github.com/codama-idl/codama/commit/e92df74ea8495d419c74e5d42c4aa74293eae393), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`cedeb1e`](https://github.com/codama-idl/codama/commit/cedeb1e45d0434219895cfa90a9cdf3410da7ac0), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`909960f`](https://github.com/codama-idl/codama/commit/909960ff465c07d0fa63f977fe01bb53c9111806), [`3f76a7f`](https://github.com/codama-idl/codama/commit/3f76a7f841a195a86d1fa812ba1d781b1acb1a43), [`bb09077`](https://github.com/codama-idl/codama/commit/bb09077c6f7e7590836d5c2f02c9fd7dca310b20), [`bb09077`](https://github.com/codama-idl/codama/commit/bb09077c6f7e7590836d5c2f02c9fd7dca310b20), [`3ad402a`](https://github.com/codama-idl/codama/commit/3ad402a5bf132263c989921f9e049468861319b7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`b869cef`](https://github.com/codama-idl/codama/commit/b869cefbe05a2ccd1fed9fb9750ad9de0abe66b8), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`08d72e7`](https://github.com/codama-idl/codama/commit/08d72e75f10c587091c6e3384acf3d3e2c09d391), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7)]:
  - @codama/visitors@2.0.0-rc.0
  - @codama/errors@2.0.0-rc.0
  - @codama/fragments@2.0.0-rc.0
  - @codama/nodes@2.0.0-rc.0

## 1.5.6

### Patch Changes

- [#1126](https://github.com/codama-idl/codama/pull/1126) [`9a19abf`](https://github.com/codama-idl/codama/commit/9a19abf09f47bc72fe9279e587c83f76ff768cf1) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix `Vec<u8>` instruction arguments used as PDA seeds to derive from their raw bytes instead of the Borsh size-prefixed encoding. Anchor derives byte-array seeds from the unprefixed bytes, so the generated seed type previously produced a different PDA than the on-chain program for any program using a `Vec<u8>` seed.

- [#1127](https://github.com/codama-idl/codama/pull/1127) [`3e5388a`](https://github.com/codama-idl/codama/commit/3e5388a918ed0ca9acfdde8522127913b758c864) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix variable `string` and `bytes` PDA seeds from legacy Anchor IDLs to derive from their raw bytes instead of their Borsh size-prefixed encoding, matching the existing behaviour of constant seeds.
- Updated dependencies [[`fa4a453`](https://github.com/codama-idl/codama/commit/fa4a45315028a9cb125ebaf31695df82a6ffc1c6), [`abefbeb`](https://github.com/codama-idl/codama/commit/abefbeb3ae369b01a46794ca3824a23391548040), [`362f618`](https://github.com/codama-idl/codama/commit/362f618127d6642b3ec09d3016cb801629b2aa53), [`55b9ede`](https://github.com/codama-idl/codama/commit/55b9edef01767a29d7ebeeeaed3bd75610150e28), [`dabfe42`](https://github.com/codama-idl/codama/commit/dabfe42211380aa16109058142dec6b21ced3835), [`b418a9e`](https://github.com/codama-idl/codama/commit/b418a9e19b0b15a3dc1c79edb246d78694d6310e)]:
  - @codama/nodes@1.11.0
  - @codama/errors@1.11.0
  - @codama/visitors@1.11.0

## 1.5.5

### Patch Changes

- Updated dependencies [[`21c278c`](https://github.com/codama-idl/codama/commit/21c278c46a0e509095f7b88b0475280022bca794)]:
  - @codama/errors@1.10.2
  - @codama/visitors@1.10.2
  - @codama/nodes@1.10.2

## 1.5.4

### Patch Changes

- [#1030](https://github.com/codama-idl/codama/pull/1030) [`f69845c`](https://github.com/codama-idl/codama/commit/f69845cb89ee0cc3877ee89a4b734386e9336074) Thanks [@ChiefWoods](https://github.com/ChiefWoods)! - fix(nodes): uppercased snake case not correctly converted to snake case

- Updated dependencies [[`f69845c`](https://github.com/codama-idl/codama/commit/f69845cb89ee0cc3877ee89a4b734386e9336074)]:
    - @codama/nodes@1.10.1
    - @codama/visitors@1.10.1
    - @codama/errors@1.10.1

## 1.5.3

### Patch Changes

- Updated dependencies [[`add9be2`](https://github.com/codama-idl/codama/commit/add9be28470d66ad2e99fab7688597ef7840cb4a), [`61ac0a6`](https://github.com/codama-idl/codama/commit/61ac0a6d426802d35d0fe0a1eb4fc92b33b0d8a9)]:
    - @codama/nodes@1.10.0
    - @codama/errors@1.10.0
    - @codama/visitors@1.10.0

## 1.5.2

### Patch Changes

- Updated dependencies [[`d3d9c1d`](https://github.com/codama-idl/codama/commit/d3d9c1dcab8be709b7047f7a259ad63f12cb160d)]:
    - @codama/nodes@1.9.0
    - @codama/visitors@1.9.0
    - @codama/errors@1.9.0

## 1.5.1

### Patch Changes

- [#995](https://github.com/codama-idl/codama/pull/995) [`2f7c443`](https://github.com/codama-idl/codama/commit/2f7c44377520fdb512de7d25b74a03ffd8c1a491) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Regenerate the entire `@codama/node-types` source surface from the encoded `@codama/spec` description, via the new private `@codama-internal/spec-generators` package.

    The bulk of the surface lives under `src/generated/` and is produced by the `gen-ts-node-types` generator from the spec. The previously hand-maintained interfaces are gone; every node, union, enumeration, and per-spec shared type is rebuilt from the spec on every `pnpm generate` run.

    A small set of static helpers — the brand types, the `Docs` alias, and the `Version` template-literal type — live as hand-written sibling files at the top of `packages/node-types/src/`, alongside the existing `ProgramVersion` deprecated alias. They are imported by the generated surface but never regenerated, since their content doesn't depend on the spec. The generator wipes only `src/generated/` on every run; hand-written content at the top level survives. The per-spec `CodamaVersion` literal stays generated, in its own `src/generated/shared/codamaVersion.ts` file pinned to the spec version at generation time.

    Most of the rebuild is structural: imports now point at per-file paths (`./linkNodes/PdaLinkNode`) instead of subdirectory barrels, every interface and field carries a JSDoc block sourced from the spec, and array fields are emitted as `Array<T>` rather than `T[]` so an inline-union element type doesn't need extra parentheses to preserve precedence. A handful of named API differences also shake out from this:
    - `accountNode.size` is now typed as `number | undefined` (the previous `| null` arm had no consumer and is dropped).
    - `programNode.origin` is now typed as the named `ProgramOrigin` union (`'anchor' | 'shank'`) instead of an inline literal union.
    - `instructionAccountNode.isSigner` and `instructionRemainingAccountsNode.isSigner` now read `boolean | 'either'` instead of `true | false | 'either'` (a TypeScript-only readability normalisation; the encoded spec keeps the explicit `true | false` form so other codegen targets can still emit a multi-variant enum).
    - `numberTypeNode.format` and `stringTypeNode.encoding` are emitted as named `NumberFormat` / `BytesEncoding` aliases imported from `./shared/`, with the same generic-narrowing behaviour preserved.
    - `programNode.version` is now typed as the unified `Version` template-literal alias (`` `${number}.${number}.${number}` ``) — a tighter shape than the previous plain string, so non-conforming literal strings will now surface as TypeScript errors at the call site. The historical `ProgramVersion` name is preserved as a hand-written `@deprecated` re-export so existing consumers continue to compile; `@codama/nodes-from-anchor` is updated to import `Version` directly.
    - `docs?` fields use a `Docs = Array<string>` alias mirroring the `'docs'` `TypeExpr` kind in `@codama/spec`. The alias is hand-written and lives at `packages/node-types/src/Docs.ts`.
    - Documentation strings that ship as multiple paragraphs in the spec now render as multi-paragraph JSDoc blocks. Affected fields and types include `accountNode.discriminators`, `instructionNode.discriminators`, `instructionAccountNode.isSigner`, `instructionRemainingAccountsNode.isSigner`, `rootNode`, the `ConditionalValueNode` interface and its `condition`, `InstructionInputValueNode`, `ResolverValueNode`, `AmountTypeNode` and its `unit`, `MapTypeNode.size`, `NestedTypeNode`, `StringTypeNode.size`, `EnumValueNode.value`, and `NumberValueNode.number`.

    Alongside the per-node interfaces, the package now exports seven `Registered<Category>Node` category-registry unions (`RegisteredContextualValueNode`, `RegisteredCountNode`, `RegisteredDiscriminatorNode`, `RegisteredLinkNode`, `RegisteredPdaSeedNode`, `RegisteredTypeNode`, `RegisteredValueNode`) corresponding one-to-one with `@codama/spec`'s category registries, plus a `GetNodeFromKind<TKind extends NodeKind>` helper that resolves to the concrete interface for a given kind. The registry unions are the recommended extension point for downstream packages that need to introduce custom node kinds.

    The generator consumes `@codama/spec@1.6.0-rc.4`, which reshapes the spec into per-category groups (`spec.categories[]`) and renames the `nestedTypeNode` `TypeExpr` kind to `nestedUnion` (with an explicit `alias` field). All `docs?` fields throughout the spec are arrays of paragraph strings rather than single newline-separated strings — the renderer accepts the array shape directly. Internally, the generator's renderers are layout-agnostic: they emit `use(...)` calls keyed by symbolic module strings (e.g. `'node:numberTypeNode'`, `'enumeration:Endianness'`, `'brand:CamelCaseString'`), and a single per-spec `RenderScope` resolves those symbolic keys to concrete file locations at write time. Adding a new file kind to the generator means extending the `RenderScope` symbol map; renderers themselves stay free of file-layout knowledge.

- Updated dependencies [[`0b3a781`](https://github.com/codama-idl/codama/commit/0b3a781c024b27397e17ad456f039f76382cb519)]:
    - @codama/nodes@1.8.0
    - @codama/errors@1.8.0
    - @codama/visitors@1.8.0

## 1.5.0

### Minor Changes

- [#958](https://github.com/codama-idl/codama/pull/958) [`d4aa3bf`](https://github.com/codama-idl/codama/commit/d4aa3bfdd1ec7db95710aeed28ce62db84f11655) Thanks [@tanmay4l](https://github.com/tanmay4l)! - Add support for constants with new ConstantNode

- [#998](https://github.com/codama-idl/codama/pull/998) [`88ef0b8`](https://github.com/codama-idl/codama/commit/88ef0b80b5e2cd047b221f58b8908457b9dfa026) Thanks [@stegaBOB](https://github.com/stegaBOB)! - Add event support to V00 anchor IDLs

### Patch Changes

- Updated dependencies [[`d4aa3bf`](https://github.com/codama-idl/codama/commit/d4aa3bfdd1ec7db95710aeed28ce62db84f11655)]:
    - @codama/nodes@1.7.0
    - @codama/visitors@1.7.0
    - @codama/errors@1.7.0

## 1.4.1

### Patch Changes

- [#985](https://github.com/codama-idl/codama/pull/985) [`6487af5`](https://github.com/codama-idl/codama/commit/6487af56598eee691a67c7e7966626ac6d0a2624) Thanks [@daog1](https://github.com/daog1)! - Add new `EventNode` to `ProgramNode` and update the Anchor adapter accordingly.

- Updated dependencies [[`2428220`](https://github.com/codama-idl/codama/commit/2428220162766b7f0547cea8d5f617a93b06732d), [`6487af5`](https://github.com/codama-idl/codama/commit/6487af56598eee691a67c7e7966626ac6d0a2624)]:
    - @codama/errors@1.6.0
    - @codama/nodes@1.6.0
    - @codama/visitors@1.6.0

## 1.4.0

### Minor Changes

- [#984](https://github.com/codama-idl/codama/pull/984) [`a644f59`](https://github.com/codama-idl/codama/commit/a644f59589906be63d89e79795ab1477cc993709) Thanks [@amilz](https://github.com/amilz)! - Auto-extract inline PDAs from v01 Anchor instruction accounts into program-level PdaNodes

## 1.3.9

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.5.1
    - @codama/nodes@1.5.1
    - @codama/visitors@1.5.1

## 1.3.8

### Patch Changes

- [#953](https://github.com/codama-idl/codama/pull/953) [`5bad9f1`](https://github.com/codama-idl/codama/commit/5bad9f193afffbc079d650dac67db68fbdde4e51) Thanks [@AvhiMaz](https://github.com/AvhiMaz)! - Prevent duplicate account names in nested groups by applying conditional prefixing

## 1.3.7

### Patch Changes

- Updated dependencies [[`e537ed3`](https://github.com/codama-idl/codama/commit/e537ed3a08e0fc0c57251ac2109f8499ad8e3803)]:
    - @codama/nodes@1.5.0
    - @codama/visitors@1.5.0
    - @codama/errors@1.5.0

## 1.3.6

### Patch Changes

- [#944](https://github.com/codama-idl/codama/pull/944) [`6ad73e4`](https://github.com/codama-idl/codama/commit/6ad73e44a8c866706483a0da3280479324903307) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Enable Rollup treeshaking pass by default, disable only for CLI builds

- Updated dependencies [[`6ad73e4`](https://github.com/codama-idl/codama/commit/6ad73e44a8c866706483a0da3280479324903307)]:
    - @codama/errors@1.4.4
    - @codama/nodes@1.4.4
    - @codama/visitors@1.4.4

## 1.3.5

### Patch Changes

- [#942](https://github.com/codama-idl/codama/pull/942) [`ef5d104`](https://github.com/codama-idl/codama/commit/ef5d104af0746d46a41a2733f1cd5600c538aad9) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove treeshake workaround for Rollup's deprecated assert syntax

- Updated dependencies [[`ef5d104`](https://github.com/codama-idl/codama/commit/ef5d104af0746d46a41a2733f1cd5600c538aad9)]:
    - @codama/errors@1.4.3
    - @codama/nodes@1.4.3
    - @codama/visitors@1.4.3

## 1.3.4

### Patch Changes

- Updated dependencies [[`5ec491f`](https://github.com/codama-idl/codama/commit/5ec491f446e37cbb98407dc16b608fd2a649be00)]:
    - @codama/errors@1.4.2
    - @codama/nodes@1.4.2
    - @codama/visitors@1.4.2

## 1.3.3

### Patch Changes

- [#929](https://github.com/codama-idl/codama/pull/929) [`ead8796`](https://github.com/codama-idl/codama/commit/ead879695c33a60a24f83805704e6d29bc7e77d4) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix a casing bug that was missing valid seed arguments

## 1.3.2

### Patch Changes

- [#924](https://github.com/codama-idl/codama/pull/924) [`23fa670`](https://github.com/codama-idl/codama/commit/23fa670a6a9dfce16eeb23c67e0a796b50226cea) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove string prefix from Anchor seeds

## 1.3.1

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.4.1
    - @codama/nodes@1.4.1
    - @codama/visitors@1.4.1

## 1.3.0

### Minor Changes

- [#915](https://github.com/codama-idl/codama/pull/915) [`5c3fb46`](https://github.com/codama-idl/codama/commit/5c3fb46cf5898ec9130d1f29bd7a876fcef19128) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add optional programId field to PdaValueNode to allow using a provided account as the program of the PDA

### Patch Changes

- Updated dependencies [[`5c3fb46`](https://github.com/codama-idl/codama/commit/5c3fb46cf5898ec9130d1f29bd7a876fcef19128)]:
    - @codama/nodes@1.4.0
    - @codama/errors@1.4.0
    - @codama/visitors@1.4.0

## 1.2.10

### Patch Changes

- [#913](https://github.com/codama-idl/codama/pull/913) [`07825de`](https://github.com/codama-idl/codama/commit/07825dec4cbd9d773f3197a46964dfb38d63d80e) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Unwrap generic types and constants from Anchor IDLs when converting them to Codama IDLs.

- Updated dependencies [[`07825de`](https://github.com/codama-idl/codama/commit/07825dec4cbd9d773f3197a46964dfb38d63d80e)]:
    - @codama/errors@1.3.8
    - @codama/nodes@1.3.8
    - @codama/visitors@1.3.8

## 1.2.9

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.3.7
    - @codama/nodes@1.3.7
    - @codama/visitors@1.3.7

## 1.2.8

### Patch Changes

- Updated dependencies [[`a62b4c5`](https://github.com/codama-idl/codama/commit/a62b4c5701b92642b8e4069953969f1f9c3dd20c)]:
    - @codama/errors@1.3.6
    - @codama/nodes@1.3.6
    - @codama/visitors@1.3.6

## 1.2.7

### Patch Changes

- Updated dependencies []:
    - @codama/visitors@1.3.5
    - @codama/errors@1.3.5
    - @codama/nodes@1.3.5

## 1.2.6

### Patch Changes

- Updated dependencies []:
    - @codama/visitors@1.3.4
    - @codama/errors@1.3.4
    - @codama/nodes@1.3.4

## 1.2.5

### Patch Changes

- [#780](https://github.com/codama-idl/codama/pull/780) [`2de1b2c`](https://github.com/codama-idl/codama/commit/2de1b2c11f9f8790e62a8fad2c4e286dd87a900f) Thanks [@mcintyre94](https://github.com/mcintyre94)! - Export defaultVisitor from nodes-with-anchor

- Updated dependencies [[`a32c424`](https://github.com/codama-idl/codama/commit/a32c42450bea12a53ccc120e5bcee1c20868f4e0)]:
    - @codama/visitors@1.3.3
    - @codama/errors@1.3.3
    - @codama/nodes@1.3.3

## 1.2.4

### Patch Changes

- Updated dependencies [[`99c299d`](https://github.com/codama-idl/codama/commit/99c299d65eb354100d97553111d85c73109533e7)]:
    - @codama/visitors@1.3.2
    - @codama/errors@1.3.2
    - @codama/nodes@1.3.2

## 1.2.3

### Patch Changes

- Updated dependencies []:
    - @codama/visitors@1.3.1
    - @codama/errors@1.3.1
    - @codama/nodes@1.3.1

## 1.2.2

### Patch Changes

- [#713](https://github.com/codama-idl/codama/pull/713) [`364578e`](https://github.com/codama-idl/codama/commit/364578e45eca74fa24b452cc9ef22222da03ba39) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Update `@solana/kit` dependencies and remove `I` prefixes in types

## 1.2.1

### Patch Changes

- [#621](https://github.com/codama-idl/codama/pull/621) [`14aeb2d`](https://github.com/codama-idl/codama/commit/14aeb2d0c8ac022fd043a01bc1589ec600566963) Thanks [@daog1](https://github.com/daog1)! - Recognize program addresses from seeds of kind set to `"account"` if the address of the account it points to is statically known. (See #607)

## 1.2.0

### Minor Changes

- [#590](https://github.com/codama-idl/codama/pull/590) [`9936e03`](https://github.com/codama-idl/codama/commit/9936e036da0d2565e77cecca4d1b7c6ca5d05ce2) Thanks [@fernandodeluret](https://github.com/fernandodeluret)! - Add support for default shank ix discriminators (using 1 byte at the start of the ix data) in nodes-from-anchor

## 1.1.14

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.3.0
    - @codama/nodes@1.3.0
    - @codama/visitors@1.3.0

## 1.1.13

### Patch Changes

- [#555](https://github.com/codama-idl/codama/pull/555) [`b12908d`](https://github.com/codama-idl/codama/commit/b12908d60842773c4311ea1f6fe3ea165169712a) Thanks [@daog1](https://github.com/daog1)! - Add support for Anchor alias types

- Updated dependencies []:
    - @codama/errors@1.2.13
    - @codama/nodes@1.2.13
    - @codama/visitors@1.2.13

## 1.1.12

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.12
    - @codama/nodes@1.2.12
    - @codama/visitors@1.2.12

## 1.1.11

### Patch Changes

- Updated dependencies [[`5071455`](https://github.com/codama-idl/codama/commit/5071455b05359fc427c1d6295e7abb0e39503a15)]:
    - @codama/nodes@1.2.11
    - @codama/visitors@1.2.11
    - @codama/errors@1.2.11

## 1.1.10

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.10
    - @codama/nodes@1.2.10
    - @codama/visitors@1.2.10

## 1.1.9

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.9
    - @codama/nodes@1.2.9
    - @codama/visitors@1.2.9

## 1.1.8

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.8
    - @codama/nodes@1.2.8
    - @codama/visitors@1.2.8

## 1.1.7

### Patch Changes

- Updated dependencies [[`7e275ab`](https://github.com/codama-idl/codama/commit/7e275ab51c6d1b20b54ea9f4976b0692a308b2d2)]:
    - @codama/errors@1.2.7
    - @codama/nodes@1.2.7
    - @codama/visitors@1.2.7

## 1.1.6

### Patch Changes

- [#452](https://github.com/codama-idl/codama/pull/452) [`59125a8`](https://github.com/codama-idl/codama/commit/59125a8ad2250b6c5acf5e445fd0316d74e46649) Thanks [@stegaBOB](https://github.com/stegaBOB)! - recognize unit structs types from anchor

- Updated dependencies []:
    - @codama/errors@1.2.6
    - @codama/nodes@1.2.6
    - @codama/visitors@1.2.6

## 1.1.5

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.5
    - @codama/nodes@1.2.5
    - @codama/visitors@1.2.5

## 1.1.4

### Patch Changes

- Updated dependencies [[`f0c2190`](https://github.com/codama-idl/codama/commit/f0c219076af58c098319f4ca9494a98e198d99a1)]:
    - @codama/errors@1.2.4
    - @codama/nodes@1.2.4
    - @codama/visitors@1.2.4

## 1.1.3

### Patch Changes

- Updated dependencies [[`4ceeb5e`](https://github.com/codama-idl/codama/commit/4ceeb5e6c479690fe878d25af6a5d48953adfa6a)]:
    - @codama/errors@1.2.3
    - @codama/nodes@1.2.3
    - @codama/visitors@1.2.3

## 1.1.2

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.2
    - @codama/nodes@1.2.2
    - @codama/visitors@1.2.2

## 1.1.1

### Patch Changes

- [#390](https://github.com/codama-idl/codama/pull/390) [`92efaa9`](https://github.com/codama-idl/codama/commit/92efaa9261f38de10a1b691c5b25ea0ecf95360b) Thanks [@lithdew](https://github.com/lithdew)! - Support constant program ID's for PDA instruction accounts in Anchor.

- Updated dependencies [[`92efaa9`](https://github.com/codama-idl/codama/commit/92efaa9261f38de10a1b691c5b25ea0ecf95360b)]:
    - @codama/errors@1.2.1
    - @codama/nodes@1.2.1
    - @codama/visitors@1.2.1

## 1.1.0

### Minor Changes

- [#362](https://github.com/codama-idl/codama/pull/362) [`d956af2`](https://github.com/codama-idl/codama/commit/d956af2db05b9499e6836b765599cacb20e179b9) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Transform all u8 arrays by default in `transformU8ArraysToBytesVisitor`

### Patch Changes

- [#334](https://github.com/codama-idl/codama/pull/334) [`2622727`](https://github.com/codama-idl/codama/commit/2622727abf05788bf9dac51a324cfc0a1e0685a7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Bump dependencies

- Updated dependencies [[`e55bcd7`](https://github.com/codama-idl/codama/commit/e55bcd7ee7462cb485ec8642e46208072c437f2b), [`a3225b0`](https://github.com/codama-idl/codama/commit/a3225b0e68e59746f911865653bb1d05c3aec22b), [`2622727`](https://github.com/codama-idl/codama/commit/2622727abf05788bf9dac51a324cfc0a1e0685a7), [`d956af2`](https://github.com/codama-idl/codama/commit/d956af2db05b9499e6836b765599cacb20e179b9)]:
    - @codama/visitors@1.2.0
    - @codama/nodes@1.2.0
    - @codama/errors@1.2.0

## 1.0.1

### Patch Changes

- Updated dependencies [[`c78f3ca`](https://github.com/codama-idl/codama/commit/c78f3ca2291d1b6aed48e65dece9f97bc8b27c03), [`c31eea8`](https://github.com/codama-idl/codama/commit/c31eea83c3f8659094324acc2b780054d72b7e90), [`5bdd745`](https://github.com/codama-idl/codama/commit/5bdd745b313c4611fbc75e3eb03e368c4905ffce), [`ce4936c`](https://github.com/codama-idl/codama/commit/ce4936c031a2ba07f1bdb52cab8debcfec810d8c)]:
    - @codama/visitors@1.1.0
    - @codama/errors@1.1.0
    - @codama/nodes@1.1.0

## 1.0.0

### Major Changes

- [#236](https://github.com/codama-idl/codama/pull/236) [`4057b0d`](https://github.com/codama-idl/codama/commit/4057b0d6bb28a207ff6d473aa117d81336a323d8) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Publish codama v1 packages

### Patch Changes

- Updated dependencies [[`4057b0d`](https://github.com/codama-idl/codama/commit/4057b0d6bb28a207ff6d473aa117d81336a323d8)]:
    - @codama/errors@1.0.0
    - @codama/nodes@1.0.0
    - @codama/visitors@1.0.0

## 0.22.0

### Minor Changes

- [#175](https://github.com/codama-idl/codama/pull/175) [`2b1259b`](https://github.com/codama-idl/codama/commit/2b1259b566aa439ca61c28f7ef72ff9c0817e540) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove `importFrom` attributes from link nodes and resolvers

    Instead, a new `linkOverrides` attribute is introduced on all renderers to redirect a link node or a resolver to a custom path or module.

### Patch Changes

- Updated dependencies [[`c8c5934`](https://github.com/codama-idl/codama/commit/c8c593466294f3ec7dca1fb828254e10aa312925), [`2b1259b`](https://github.com/codama-idl/codama/commit/2b1259b566aa439ca61c28f7ef72ff9c0817e540), [`93a318a`](https://github.com/codama-idl/codama/commit/93a318a9b7ee435eb37934b0ab390e160d50968b)]:
    - @codama/errors@0.22.0
    - @codama/nodes@0.22.0
    - @codama/visitors@0.22.0

## 0.21.3

### Patch Changes

- Updated dependencies [[`a6849d3`](https://github.com/codama-idl/codama/commit/a6849d36a828e2b6b703f2a86d2ea0ae6d2fa0d8)]:
    - @codama/errors@0.21.5
    - @codama/nodes@0.21.5
    - @codama/visitors@0.21.5

## 0.21.2

### Patch Changes

- Updated dependencies []:
    - @codama/errors@0.21.4
    - @codama/nodes@0.21.4
    - @codama/visitors@0.21.4

## 0.21.1

### Patch Changes

- [#123](https://github.com/codama-idl/codama/pull/123) [`59ceb1d`](https://github.com/codama-idl/codama/commit/59ceb1d7803307b3a1a5e23ea3267934ad87bfc6) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update prettier

- Updated dependencies []:
    - @codama/visitors@0.21.3
    - @codama/errors@0.21.3
    - @codama/nodes@0.21.3

## 0.21.0

### Minor Changes

- [`f13abb0`](https://github.com/codama-idl/codama/commit/f13abb01fc4a6fc76fe4566e3f667aab92b43480) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Bring some packages to 0.21 range

### Patch Changes

- Updated dependencies []:
    - @codama/visitors@0.21.2
    - @codama/errors@0.21.2
    - @codama/nodes@0.21.2

## 0.20.10

### Patch Changes

- Updated dependencies []:
    - @codama/visitors@0.21.1
    - @codama/errors@0.21.1
    - @codama/nodes@0.21.1

## 0.20.9

### Patch Changes

- Updated dependencies [[`2f26050`](https://github.com/codama-idl/codama/commit/2f26050ddbcbdefcefbd853e1017a30c94442e1f)]:
    - @codama/errors@0.21.0
    - @codama/nodes@0.21.0
    - @codama/visitors@0.21.0

## 0.20.8

### Patch Changes

- [#109](https://github.com/codama-idl/codama/pull/109) [`4979b94`](https://github.com/codama-idl/codama/commit/4979b94720465a58538ee61bb1a4a23fd5471511) Thanks [@kespinola](https://github.com/kespinola)! - Fix argument node lookup for anchor v01 instruction pda seeds.

- Updated dependencies [[`bcf6a23`](https://github.com/codama-idl/codama/commit/bcf6a23fa0e0d1f1a064ea6ddcfc9c092190a51f)]:
    - @codama/errors@0.20.6
    - @codama/nodes@0.20.6
    - @codama/visitors@0.20.6

## 0.20.7

### Patch Changes

- [#42](https://github.com/codama-idl/codama/pull/42) [`908acba`](https://github.com/codama-idl/codama/commit/908acba99cdb0b761ed79aebf6828e23fde97ef8) Thanks [@kespinola](https://github.com/kespinola)! - set anchor account seed definitions on instructions as defaultValue for the associated instruction account. Removes hoisting PDAs to the program node for the time being.

- Updated dependencies [[`908acba`](https://github.com/codama-idl/codama/commit/908acba99cdb0b761ed79aebf6828e23fde97ef8)]:
    - @codama/errors@0.20.5
    - @codama/nodes@0.20.5
    - @codama/visitors@0.20.5

## 0.20.6

### Patch Changes

- Updated dependencies [[`668b550`](https://github.com/codama-idl/codama/commit/668b550aa2172c24ddb3b8751d91e67e94a93fa4)]:
    - @codama/visitors@0.20.4
    - @codama/nodes@0.20.4
    - @codama/errors@0.20.4

## 0.20.5

### Patch Changes

- Updated dependencies [[`4bc5823`](https://github.com/codama-idl/codama/commit/4bc5823377824198bd5a6432d16333b2cb1d8b8c)]:
    - @codama/errors@0.20.3
    - @codama/visitors@0.20.3
    - @codama/nodes@0.20.3

## 0.20.4

### Patch Changes

- [#37](https://github.com/codama-idl/codama/pull/37) [`c5bc916`](https://github.com/codama-idl/codama/commit/c5bc91609b5cb16caec13214bbe7a39e74e8d52c) Thanks [@kespinola](https://github.com/kespinola)! - Remove Anchor V01 accounts from defined types to resolve duplicate exports in generated clients

## 0.20.3

### Patch Changes

- [`964776f`](https://github.com/codama-idl/codama/commit/964776fe73402c236d334032821013674c3b1a5e) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix invalid package dependencies

- Updated dependencies [[`964776f`](https://github.com/codama-idl/codama/commit/964776fe73402c236d334032821013674c3b1a5e)]:
    - @codama/errors@0.20.2
    - @codama/nodes@0.20.2
    - @codama/visitors@0.20.2

## 0.20.2

### Patch Changes

- [#30](https://github.com/codama-idl/codama/pull/30) [`d43493e`](https://github.com/codama-idl/codama/commit/d43493e0e42c4b1064c174050a91e71c4d28e252) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix type definition of Anchor discriminators

## 0.20.1

### Patch Changes

- Updated dependencies [[`0dec0c8`](https://github.com/codama-idl/codama/commit/0dec0c8fff5e80fafc964416058e4ddf1db2bda0)]:
    - @codama/errors@0.20.1
    - @codama/nodes@0.20.1
    - @codama/visitors@0.20.1
