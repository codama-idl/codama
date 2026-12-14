# codama

## 2.0.0-rc.2

### Patch Changes

- [#1309](https://github.com/codama-idl/codama/pull/1309) [`32efce1`](https://github.com/codama-idl/codama/commit/32efce1853db2e4ac7fe670f325332b0e3c562c8) Thanks [@Mursha3](https://github.com/Mursha3)! - Fix two README examples that fail on 2.0. The `codama` README now transforms `integerTypeNode`s, since `numberTypeNode` no longer exists, and its `Codama` interface shows the `'rootNode'` key that `accept` and `update` require. The `@codama/visitors` README now applies `fillDefaultPdaSeedValuesVisitor` to an instruction input value with `visit`, since `codama.update` throws with it.
- Updated dependencies [[`32efce1`](https://github.com/codama-idl/codama/commit/32efce1853db2e4ac7fe670f325332b0e3c562c8)]:
  - @codama/visitors@2.0.0-rc.2
  - @codama/cli@2.0.0-rc.2
  - @codama/errors@2.0.0-rc.2
  - @codama/fragments@2.0.0-rc.2
  - @codama/nodes@2.0.0-rc.2
  - @codama/validators@2.0.0-rc.2

## 2.0.0-rc.1

### Patch Changes

- Updated dependencies [[`0f1908e`](https://github.com/codama-idl/codama/commit/0f1908e954d4207488c7d30d04a369636384d262), [`141998e`](https://github.com/codama-idl/codama/commit/141998ef817294a79629c4592cdfdce93bd6939d), [`f56fc28`](https://github.com/codama-idl/codama/commit/f56fc28898b93bec3bfe2729f8b867311affc3c0)]:
  - @codama/cli@2.0.0-rc.1
  - @codama/nodes@2.0.0-rc.1
  - @codama/validators@2.0.0-rc.1
  - @codama/visitors@2.0.0-rc.1
  - @codama/errors@2.0.0-rc.1
  - @codama/fragments@2.0.0-rc.1

## 2.0.0-rc.0

### Major Changes

- [#1262](https://github.com/codama-idl/codama/pull/1262) [`e1cce0d`](https://github.com/codama-idl/codama/commit/e1cce0d1b1841c82f58896381b628c2beb6962d6) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove the deprecated node kind aliases, the `ProgramVersion` type and the duplicate node path formatters. Each has a canonical replacement that was already exported.
  
  **BREAKING CHANGES**
  
  **Node kind aliases removed.** The legacy `*_NODES` aliases of `@codama/nodes` are removed in favour of the `*_NODE_KINDS` constants generated from the spec.
  
  ```diff
  - import { CONTEXTUAL_VALUE_NODES, COUNT_NODES, DISCRIMINATOR_NODES, INSTRUCTION_INPUT_VALUE_NODES } from '@codama/nodes';
  - import { LINK_NODES, PDA_SEED_NODES, TYPE_NODES, VALUE_NODES } from '@codama/nodes';
  + import { CONTEXTUAL_VALUE_NODE_KINDS, COUNT_NODE_KINDS, DISCRIMINATOR_NODE_KINDS, INSTRUCTION_INPUT_VALUE_NODE_KINDS } from '@codama/nodes';
  + import { LINK_NODE_KINDS, PDA_SEED_NODE_KINDS, TYPE_NODE_KINDS, VALUE_NODE_KINDS } from '@codama/nodes';
  ```
  
  **`ProgramVersion` removed.** Use the `Version` type instead.
  
  ```diff
  - import type { ProgramVersion } from '@codama/node-types';
  + import type { Version } from '@codama/node-types';
  ```
  
  **Node path formatters removed.** `nodePathToString` and `nodePathToStringArray` are removed from `@codama/visitors-core`. Use `getNodePathString` from `@codama/errors`, which renders paths the way error messages do, or `NodeStack#toString` for the current path of a stack.
  
  ```diff
  - import { nodePathToString, nodePathToStringArray } from '@codama/visitors-core';
  + import { getNodePathString } from '@codama/errors';
  
  - nodePathToString(path);
  + getNodePathString(path);
  - nodePathToStringArray(path);
  + path.map(node => getNodePathString([node]));
  ```

- [#1157](https://github.com/codama-idl/codama/pull/1157) [`64d52eb`](https://github.com/codama-idl/codama/commit/64d52eb19d4d853337fd1fbc3a874b1647e7960d) Thanks [@codama-releases](https://github.com/apps/codama-releases)! - Release Codama v2, supporting IDLs of the v2 standard. Upgrade v1 IDLs with the `codama upgrade` command or the `@codama/upgrade` package.

- [#1248](https://github.com/codama-idl/codama/pull/1248) [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Support Codama v2 IDLs and keep exporting the `camelCase`, `capitalize`, `kebabCase`, `pascalCase`, `snakeCase` and `titleCase` helpers, now re-exported from `@codama/fragments` since `@codama/nodes` no longer provides them.
  
  **BREAKING CHANGES**
  
  **1.x IDLs are rejected.** `createFromRoot` and `createFromJson` now expect IDLs on the 2.x major and throw a `CODAMA_ERROR__VERSION_MISMATCH` error for 1.x IDLs. Upgrade them first, either once with the new `codama upgrade` command or on the fly with `@codama/upgrade`.
  
  ```diff
  + import { upgradeFromJson } from '@codama/upgrade';
  - const codama = createFromJson(v1Json);
  + const codama = createFromRoot(upgradeFromJson(v1Json));
  ```
  
  **Casing helpers return plain strings.** The casing helpers return `string` rather than branded types such as `CamelCaseString`, and split words following the Codama v2 casing rules, e.g. `titleCase('HTTPServer')` now returns `Http Server`.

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

- Updated dependencies [[`cedeb1e`](https://github.com/codama-idl/codama/commit/cedeb1e45d0434219895cfa90a9cdf3410da7ac0), [`1f0fb88`](https://github.com/codama-idl/codama/commit/1f0fb881c3334110ea673772dcdb832c1e3885df), [`3f76a7f`](https://github.com/codama-idl/codama/commit/3f76a7f841a195a86d1fa812ba1d781b1acb1a43), [`e1cce0d`](https://github.com/codama-idl/codama/commit/e1cce0d1b1841c82f58896381b628c2beb6962d6), [`64d52eb`](https://github.com/codama-idl/codama/commit/64d52eb19d4d853337fd1fbc3a874b1647e7960d), [`e92df74`](https://github.com/codama-idl/codama/commit/e92df74ea8495d419c74e5d42c4aa74293eae393), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`cedeb1e`](https://github.com/codama-idl/codama/commit/cedeb1e45d0434219895cfa90a9cdf3410da7ac0), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`909960f`](https://github.com/codama-idl/codama/commit/909960ff465c07d0fa63f977fe01bb53c9111806), [`3f76a7f`](https://github.com/codama-idl/codama/commit/3f76a7f841a195a86d1fa812ba1d781b1acb1a43), [`eb01f83`](https://github.com/codama-idl/codama/commit/eb01f832387455f55800fe82e93fd7e2e0c484e5), [`23a8cbd`](https://github.com/codama-idl/codama/commit/23a8cbdb0af36aab9701558dda224f24cb831b0c), [`bb09077`](https://github.com/codama-idl/codama/commit/bb09077c6f7e7590836d5c2f02c9fd7dca310b20), [`bb09077`](https://github.com/codama-idl/codama/commit/bb09077c6f7e7590836d5c2f02c9fd7dca310b20), [`3ad402a`](https://github.com/codama-idl/codama/commit/3ad402a5bf132263c989921f9e049468861319b7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`b869cef`](https://github.com/codama-idl/codama/commit/b869cefbe05a2ccd1fed9fb9750ad9de0abe66b8), [`23a8cbd`](https://github.com/codama-idl/codama/commit/23a8cbdb0af36aab9701558dda224f24cb831b0c), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`08d72e7`](https://github.com/codama-idl/codama/commit/08d72e75f10c587091c6e3384acf3d3e2c09d391), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7)]:
  - @codama/visitors@2.0.0-rc.0
  - @codama/errors@2.0.0-rc.0
  - @codama/fragments@2.0.0-rc.0
  - @codama/nodes@2.0.0-rc.0
  - @codama/cli@2.0.0-rc.0
  - @codama/validators@2.0.0-rc.0

## 1.11.0

### Patch Changes

- [#1094](https://github.com/codama-idl/codama/pull/1094) [`abefbeb`](https://github.com/codama-idl/codama/commit/abefbeb3ae369b01a46794ca3824a23391548040) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix `validateCodamaVersion` to compare the document's version against the Codama spec version (`CODAMA_VERSION`) instead of the npm package version, which is an unrelated namespace and caused false mismatches whenever the two drifted apart. The function now accepts any string and narrows it to `CodamaVersion` on success, rejects unparsable versions, and no longer special-cases 0.x versions. The `CODAMA_ERROR__VERSION_MISMATCH` message is reworded accordingly.
- Updated dependencies [[`fa4a453`](https://github.com/codama-idl/codama/commit/fa4a45315028a9cb125ebaf31695df82a6ffc1c6), [`abefbeb`](https://github.com/codama-idl/codama/commit/abefbeb3ae369b01a46794ca3824a23391548040), [`362f618`](https://github.com/codama-idl/codama/commit/362f618127d6642b3ec09d3016cb801629b2aa53), [`55b9ede`](https://github.com/codama-idl/codama/commit/55b9edef01767a29d7ebeeeaed3bd75610150e28), [`dabfe42`](https://github.com/codama-idl/codama/commit/dabfe42211380aa16109058142dec6b21ced3835), [`b418a9e`](https://github.com/codama-idl/codama/commit/b418a9e19b0b15a3dc1c79edb246d78694d6310e)]:
  - @codama/nodes@1.11.0
  - @codama/errors@1.11.0
  - @codama/visitors@1.11.0
  - @codama/cli@1.6.3
  - @codama/validators@1.11.0

## 1.10.2

### Patch Changes

- Updated dependencies [[`21c278c`](https://github.com/codama-idl/codama/commit/21c278c46a0e509095f7b88b0475280022bca794)]:
  - @codama/errors@1.10.2
  - @codama/visitors@1.10.2
  - @codama/nodes@1.10.2
  - @codama/validators@1.10.2
  - @codama/cli@1.6.2

## 1.10.1

### Patch Changes

- Updated dependencies [[`f69845c`](https://github.com/codama-idl/codama/commit/f69845cb89ee0cc3877ee89a4b734386e9336074)]:
    - @codama/nodes@1.10.1
    - @codama/cli@1.6.1
    - @codama/validators@1.10.1
    - @codama/visitors@1.10.1
    - @codama/errors@1.10.1

## 1.10.0

### Patch Changes

- Updated dependencies [[`add9be2`](https://github.com/codama-idl/codama/commit/add9be28470d66ad2e99fab7688597ef7840cb4a), [`62af2ed`](https://github.com/codama-idl/codama/commit/62af2eda8827609dd5e04031d135de8190e6e6dc), [`61ac0a6`](https://github.com/codama-idl/codama/commit/61ac0a6d426802d35d0fe0a1eb4fc92b33b0d8a9), [`d3e7f01`](https://github.com/codama-idl/codama/commit/d3e7f01860a5f27c240cbff363826ab34ae5d87e)]:
    - @codama/nodes@1.10.0
    - @codama/validators@1.10.0
    - @codama/cli@1.6.0
    - @codama/errors@1.10.0
    - @codama/visitors@1.10.0

## 1.9.0

### Patch Changes

- Updated dependencies [[`f6deb59`](https://github.com/codama-idl/codama/commit/f6deb59dfe27fc94ff93d7c3166bc2f04567df3a), [`d3d9c1d`](https://github.com/codama-idl/codama/commit/d3d9c1dcab8be709b7047f7a259ad63f12cb160d)]:
    - @codama/cli@1.5.4
    - @codama/nodes@1.9.0
    - @codama/validators@1.9.0
    - @codama/visitors@1.9.0
    - @codama/errors@1.9.0

## 1.8.0

### Patch Changes

- Updated dependencies [[`0b3a781`](https://github.com/codama-idl/codama/commit/0b3a781c024b27397e17ad456f039f76382cb519)]:
    - @codama/nodes@1.8.0
    - @codama/errors@1.8.0
    - @codama/cli@1.5.3
    - @codama/validators@1.8.0
    - @codama/visitors@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies [[`d4aa3bf`](https://github.com/codama-idl/codama/commit/d4aa3bfdd1ec7db95710aeed28ce62db84f11655)]:
    - @codama/nodes@1.7.0
    - @codama/cli@1.5.2
    - @codama/validators@1.7.0
    - @codama/visitors@1.7.0
    - @codama/errors@1.7.0

## 1.6.0

### Patch Changes

- Updated dependencies [[`2428220`](https://github.com/codama-idl/codama/commit/2428220162766b7f0547cea8d5f617a93b06732d), [`6487af5`](https://github.com/codama-idl/codama/commit/6487af56598eee691a67c7e7966626ac6d0a2624)]:
    - @codama/errors@1.6.0
    - @codama/nodes@1.6.0
    - @codama/validators@1.6.0
    - @codama/visitors@1.6.0
    - @codama/cli@1.5.1

## 1.5.1

### Patch Changes

- Updated dependencies [[`af76a71`](https://github.com/codama-idl/codama/commit/af76a7110d982f7888eeb993c39230dc28d6714c)]:
    - @codama/cli@1.5.0
    - @codama/errors@1.5.1
    - @codama/nodes@1.5.1
    - @codama/validators@1.5.1
    - @codama/visitors@1.5.1

## 1.5.0

### Patch Changes

- Updated dependencies [[`e537ed3`](https://github.com/codama-idl/codama/commit/e537ed3a08e0fc0c57251ac2109f8499ad8e3803)]:
    - @codama/nodes@1.5.0
    - @codama/cli@1.4.4
    - @codama/validators@1.5.0
    - @codama/visitors@1.5.0
    - @codama/errors@1.5.0

## 1.4.4

### Patch Changes

- [#944](https://github.com/codama-idl/codama/pull/944) [`6ad73e4`](https://github.com/codama-idl/codama/commit/6ad73e44a8c866706483a0da3280479324903307) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Enable Rollup treeshaking pass by default, disable only for CLI builds

- Updated dependencies [[`6ad73e4`](https://github.com/codama-idl/codama/commit/6ad73e44a8c866706483a0da3280479324903307)]:
    - @codama/cli@1.4.3
    - @codama/errors@1.4.4
    - @codama/nodes@1.4.4
    - @codama/validators@1.4.4
    - @codama/visitors@1.4.4

## 1.4.3

### Patch Changes

- [#942](https://github.com/codama-idl/codama/pull/942) [`ef5d104`](https://github.com/codama-idl/codama/commit/ef5d104af0746d46a41a2733f1cd5600c538aad9) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove treeshake workaround for Rollup's deprecated assert syntax

- Updated dependencies [[`ef5d104`](https://github.com/codama-idl/codama/commit/ef5d104af0746d46a41a2733f1cd5600c538aad9)]:
    - @codama/cli@1.4.2
    - @codama/errors@1.4.3
    - @codama/nodes@1.4.3
    - @codama/validators@1.4.3
    - @codama/visitors@1.4.3

## 1.4.2

### Patch Changes

- Updated dependencies [[`5ec491f`](https://github.com/codama-idl/codama/commit/5ec491f446e37cbb98407dc16b608fd2a649be00)]:
    - @codama/errors@1.4.2
    - @codama/nodes@1.4.2
    - @codama/validators@1.4.2
    - @codama/visitors@1.4.2
    - @codama/cli@1.4.1

## 1.4.1

### Patch Changes

- Updated dependencies [[`0da821b`](https://github.com/codama-idl/codama/commit/0da821b01eb6f5309fb4cdf0469adaa98930ce35)]:
    - @codama/cli@1.4.0
    - @codama/errors@1.4.1
    - @codama/nodes@1.4.1
    - @codama/validators@1.4.1
    - @codama/visitors@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies [[`5c3fb46`](https://github.com/codama-idl/codama/commit/5c3fb46cf5898ec9130d1f29bd7a876fcef19128)]:
    - @codama/nodes@1.4.0
    - @codama/errors@1.4.0
    - @codama/cli@1.3.7
    - @codama/validators@1.4.0
    - @codama/visitors@1.4.0

## 1.3.8

### Patch Changes

- Updated dependencies [[`07825de`](https://github.com/codama-idl/codama/commit/07825dec4cbd9d773f3197a46964dfb38d63d80e)]:
    - @codama/errors@1.3.8
    - @codama/nodes@1.3.8
    - @codama/validators@1.3.8
    - @codama/visitors@1.3.8
    - @codama/cli@1.3.6

## 1.3.7

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.3.7
    - @codama/nodes@1.3.7
    - @codama/validators@1.3.7
    - @codama/visitors@1.3.7
    - @codama/cli@1.3.5

## 1.3.6

### Patch Changes

- Updated dependencies [[`a62b4c5`](https://github.com/codama-idl/codama/commit/a62b4c5701b92642b8e4069953969f1f9c3dd20c)]:
    - @codama/errors@1.3.6
    - @codama/nodes@1.3.6
    - @codama/validators@1.3.6
    - @codama/visitors@1.3.6
    - @codama/cli@1.3.4

## 1.3.5

### Patch Changes

- Updated dependencies []:
    - @codama/cli@1.3.3
    - @codama/validators@1.3.5
    - @codama/visitors@1.3.5
    - @codama/errors@1.3.5
    - @codama/nodes@1.3.5

## 1.3.4

### Patch Changes

- Updated dependencies []:
    - @codama/cli@1.3.2
    - @codama/validators@1.3.4
    - @codama/visitors@1.3.4
    - @codama/errors@1.3.4
    - @codama/nodes@1.3.4

## 1.3.3

### Patch Changes

- Updated dependencies [[`a32c424`](https://github.com/codama-idl/codama/commit/a32c42450bea12a53ccc120e5bcee1c20868f4e0)]:
    - @codama/visitors@1.3.3
    - @codama/cli@1.3.1
    - @codama/errors@1.3.3
    - @codama/nodes@1.3.3
    - @codama/validators@1.3.3

## 1.3.2

### Patch Changes

- [#777](https://github.com/codama-idl/codama/pull/777) [`14e1614`](https://github.com/codama-idl/codama/commit/14e1614e233423b7acc21d96eb135bfdb9113f30) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Include CLI in main Codama library

- Updated dependencies [[`8d1888b`](https://github.com/codama-idl/codama/commit/8d1888bae841f2655783291f268cd8d6489cc99b), [`a11fcdc`](https://github.com/codama-idl/codama/commit/a11fcdc4894222621b137900df00ef175b028dea), [`14e1614`](https://github.com/codama-idl/codama/commit/14e1614e233423b7acc21d96eb135bfdb9113f30), [`99c299d`](https://github.com/codama-idl/codama/commit/99c299d65eb354100d97553111d85c73109533e7), [`1a93f7c`](https://github.com/codama-idl/codama/commit/1a93f7c8626c8c442146fb290ec9ec28eb517aab), [`4039219`](https://github.com/codama-idl/codama/commit/4039219df20b77a1e2c9a96066c3d79c5cebe626)]:
    - @codama/cli@1.3.0
    - @codama/visitors@1.3.2
    - @codama/validators@1.3.2
    - @codama/errors@1.3.2
    - @codama/nodes@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
    - @codama/validators@1.3.1
    - @codama/visitors@1.3.1
    - @codama/errors@1.3.1
    - @codama/nodes@1.3.1

## 1.3.0

### Minor Changes

- [#596](https://github.com/codama-idl/codama/pull/596) [`23f3795`](https://github.com/codama-idl/codama/commit/23f3795b5eeb05a98199e0ec4ff12b33127ace93) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Decouples the `@codama/cli` package to the main `codama` library as this was causing renderer updates to unnecessarily bump core Codama libraries.

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.3.0
    - @codama/nodes@1.3.0
    - @codama/validators@1.3.0
    - @codama/visitors@1.3.0

## 1.2.13

### Patch Changes

- Updated dependencies []:
    - @codama/cli@1.0.12
    - @codama/errors@1.2.13
    - @codama/nodes@1.2.13
    - @codama/validators@1.2.13
    - @codama/visitors@1.2.13

## 1.2.12

### Patch Changes

- Updated dependencies []:
    - @codama/cli@1.0.11
    - @codama/errors@1.2.12
    - @codama/nodes@1.2.12
    - @codama/validators@1.2.12
    - @codama/visitors@1.2.12

## 1.2.11

### Patch Changes

- Updated dependencies [[`5071455`](https://github.com/codama-idl/codama/commit/5071455b05359fc427c1d6295e7abb0e39503a15)]:
    - @codama/nodes@1.2.11
    - @codama/cli@1.0.10
    - @codama/validators@1.2.11
    - @codama/visitors@1.2.11
    - @codama/errors@1.2.11

## 1.2.10

### Patch Changes

- Updated dependencies []:
    - @codama/cli@1.0.9
    - @codama/errors@1.2.10
    - @codama/nodes@1.2.10
    - @codama/validators@1.2.10
    - @codama/visitors@1.2.10

## 1.2.9

### Patch Changes

- Updated dependencies []:
    - @codama/cli@1.0.8
    - @codama/errors@1.2.9
    - @codama/nodes@1.2.9
    - @codama/validators@1.2.9
    - @codama/visitors@1.2.9

## 1.2.8

### Patch Changes

- Updated dependencies [[`2e636a5`](https://github.com/codama-idl/codama/commit/2e636a5705cc5aa45d2352550bcd5d1bc92179ae)]:
    - @codama/cli@1.0.7
    - @codama/errors@1.2.8
    - @codama/nodes@1.2.8
    - @codama/validators@1.2.8
    - @codama/visitors@1.2.8

## 1.2.7

### Patch Changes

- Updated dependencies [[`7e275ab`](https://github.com/codama-idl/codama/commit/7e275ab51c6d1b20b54ea9f4976b0692a308b2d2)]:
    - @codama/errors@1.2.7
    - @codama/nodes@1.2.7
    - @codama/validators@1.2.7
    - @codama/visitors@1.2.7
    - @codama/cli@1.0.6

## 1.2.6

### Patch Changes

- Updated dependencies []:
    - @codama/cli@1.0.5
    - @codama/errors@1.2.6
    - @codama/nodes@1.2.6
    - @codama/validators@1.2.6
    - @codama/visitors@1.2.6

## 1.2.5

### Patch Changes

- Updated dependencies []:
    - @codama/cli@1.0.4
    - @codama/errors@1.2.5
    - @codama/nodes@1.2.5
    - @codama/validators@1.2.5
    - @codama/visitors@1.2.5

## 1.2.4

### Patch Changes

- [`f0c2190`](https://github.com/codama-idl/codama/commit/f0c219076af58c098319f4ca9494a98e198d99a1) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix wrong bin CLI path in package.json

- Updated dependencies [[`f0c2190`](https://github.com/codama-idl/codama/commit/f0c219076af58c098319f4ca9494a98e198d99a1)]:
    - @codama/errors@1.2.4
    - @codama/nodes@1.2.4
    - @codama/validators@1.2.4
    - @codama/visitors@1.2.4
    - @codama/cli@1.0.3

## 1.2.3

### Patch Changes

- [#430](https://github.com/codama-idl/codama/pull/430) [`4ceeb5e`](https://github.com/codama-idl/codama/commit/4ceeb5e6c479690fe878d25af6a5d48953adfa6a) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Improve ESM and CJS support when importing modules in CLI

- Updated dependencies [[`4ceeb5e`](https://github.com/codama-idl/codama/commit/4ceeb5e6c479690fe878d25af6a5d48953adfa6a)]:
    - @codama/errors@1.2.3
    - @codama/cli@1.0.2
    - @codama/nodes@1.2.3
    - @codama/validators@1.2.3
    - @codama/visitors@1.2.3

## 1.2.2

### Patch Changes

- [#425](https://github.com/codama-idl/codama/pull/425) [`7bb6920`](https://github.com/codama-idl/codama/commit/7bb6920d58d268f604889d5181c2dac0300efe0f) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Add new Codama CLI

- Updated dependencies [[`7bb6920`](https://github.com/codama-idl/codama/commit/7bb6920d58d268f604889d5181c2dac0300efe0f)]:
    - @codama/cli@1.0.1
    - @codama/errors@1.2.2
    - @codama/nodes@1.2.2
    - @codama/validators@1.2.2
    - @codama/visitors@1.2.2

## 1.2.1

### Patch Changes

- Updated dependencies [[`92efaa9`](https://github.com/codama-idl/codama/commit/92efaa9261f38de10a1b691c5b25ea0ecf95360b)]:
    - @codama/errors@1.2.1
    - @codama/nodes@1.2.1
    - @codama/validators@1.2.1
    - @codama/visitors@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies [[`e55bcd7`](https://github.com/codama-idl/codama/commit/e55bcd7ee7462cb485ec8642e46208072c437f2b), [`a3225b0`](https://github.com/codama-idl/codama/commit/a3225b0e68e59746f911865653bb1d05c3aec22b), [`2622727`](https://github.com/codama-idl/codama/commit/2622727abf05788bf9dac51a324cfc0a1e0685a7), [`d956af2`](https://github.com/codama-idl/codama/commit/d956af2db05b9499e6836b765599cacb20e179b9)]:
    - @codama/visitors@1.2.0
    - @codama/nodes@1.2.0
    - @codama/errors@1.2.0
    - @codama/validators@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies [[`c78f3ca`](https://github.com/codama-idl/codama/commit/c78f3ca2291d1b6aed48e65dece9f97bc8b27c03), [`c31eea8`](https://github.com/codama-idl/codama/commit/c31eea83c3f8659094324acc2b780054d72b7e90), [`5bdd745`](https://github.com/codama-idl/codama/commit/5bdd745b313c4611fbc75e3eb03e368c4905ffce), [`ce4936c`](https://github.com/codama-idl/codama/commit/ce4936c031a2ba07f1bdb52cab8debcfec810d8c)]:
    - @codama/visitors@1.1.0
    - @codama/validators@1.1.0
    - @codama/errors@1.1.0
    - @codama/nodes@1.1.0

## 1.0.0

### Major Changes

- [#236](https://github.com/codama-idl/codama/pull/236) [`4057b0d`](https://github.com/codama-idl/codama/commit/4057b0d6bb28a207ff6d473aa117d81336a323d8) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Publish codama v1 packages

### Patch Changes

- Updated dependencies [[`4057b0d`](https://github.com/codama-idl/codama/commit/4057b0d6bb28a207ff6d473aa117d81336a323d8)]:
    - @codama/errors@1.0.0
    - @codama/nodes@1.0.0
    - @codama/validators@1.0.0
    - @codama/visitors@1.0.0

## 0.22.0

### Patch Changes

- Updated dependencies [[`c8c5934`](https://github.com/codama-idl/codama/commit/c8c593466294f3ec7dca1fb828254e10aa312925), [`2b1259b`](https://github.com/codama-idl/codama/commit/2b1259b566aa439ca61c28f7ef72ff9c0817e540), [`93a318a`](https://github.com/codama-idl/codama/commit/93a318a9b7ee435eb37934b0ab390e160d50968b)]:
    - @codama/errors@0.22.0
    - @codama/nodes@0.22.0
    - @codama/validators@0.22.0
    - @codama/visitors@0.22.0

## 0.21.5

### Patch Changes

- Updated dependencies [[`a6849d3`](https://github.com/codama-idl/codama/commit/a6849d36a828e2b6b703f2a86d2ea0ae6d2fa0d8)]:
    - @codama/errors@0.21.5
    - @codama/nodes@0.21.5
    - @codama/validators@0.21.5
    - @codama/visitors@0.21.5

## 0.21.4

### Patch Changes

- [#181](https://github.com/codama-idl/codama/pull/181) [`28f3d38`](https://github.com/codama-idl/codama/commit/28f3d381f570859cbea1c72b7e352ad3e72db37f) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix TS bug on `accept` and `update` codama function

- Updated dependencies []:
    - @codama/errors@0.21.4
    - @codama/nodes@0.21.4
    - @codama/validators@0.21.4
    - @codama/visitors@0.21.4

## 0.21.3

### Patch Changes

- Updated dependencies []:
    - @codama/validators@0.21.3
    - @codama/visitors@0.21.3
    - @codama/errors@0.21.3
    - @codama/nodes@0.21.3

## 0.21.2

### Patch Changes

- Updated dependencies []:
    - @codama/validators@0.21.2
    - @codama/visitors@0.21.2
    - @codama/errors@0.21.2
    - @codama/nodes@0.21.2

## 0.21.1

### Patch Changes

- Updated dependencies []:
    - @codama/validators@0.21.1
    - @codama/visitors@0.21.1
    - @codama/errors@0.21.1
    - @codama/nodes@0.21.1

## 0.21.0

### Patch Changes

- Updated dependencies [[`2f26050`](https://github.com/codama-idl/codama/commit/2f26050ddbcbdefcefbd853e1017a30c94442e1f)]:
    - @codama/errors@0.21.0
    - @codama/nodes@0.21.0
    - @codama/validators@0.21.0
    - @codama/visitors@0.21.0

## 0.20.6

### Patch Changes

- [#102](https://github.com/codama-idl/codama/pull/102) [`bcf6a23`](https://github.com/codama-idl/codama/commit/bcf6a23fa0e0d1f1a064ea6ddcfc9c092190a51f) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Replace \_\_DEV\_\_ with NODE_ENV is not production in codama

- Updated dependencies [[`bcf6a23`](https://github.com/codama-idl/codama/commit/bcf6a23fa0e0d1f1a064ea6ddcfc9c092190a51f)]:
    - @codama/errors@0.20.6
    - @codama/nodes@0.20.6
    - @codama/validators@0.20.6
    - @codama/visitors@0.20.6

## 0.20.5

### Patch Changes

- Updated dependencies [[`908acba`](https://github.com/codama-idl/codama/commit/908acba99cdb0b761ed79aebf6828e23fde97ef8)]:
    - @codama/errors@0.20.5
    - @codama/nodes@0.20.5
    - @codama/validators@0.20.5
    - @codama/visitors@0.20.5

## 0.20.4

### Patch Changes

- Updated dependencies [[`668b550`](https://github.com/codama-idl/codama/commit/668b550aa2172c24ddb3b8751d91e67e94a93fa4)]:
    - @codama/visitors@0.20.4
    - @codama/nodes@0.20.4
    - @codama/errors@0.20.4
    - @codama/validators@0.20.4

## 0.20.3

### Patch Changes

- Updated dependencies [[`4bc5823`](https://github.com/codama-idl/codama/commit/4bc5823377824198bd5a6432d16333b2cb1d8b8c)]:
    - @codama/errors@0.20.3
    - @codama/validators@0.20.3
    - @codama/visitors@0.20.3
    - @codama/nodes@0.20.3

## 0.20.2

### Patch Changes

- [`964776f`](https://github.com/codama-idl/codama/commit/964776fe73402c236d334032821013674c3b1a5e) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix invalid package dependencies

- Updated dependencies [[`964776f`](https://github.com/codama-idl/codama/commit/964776fe73402c236d334032821013674c3b1a5e)]:
    - @codama/errors@0.20.2
    - @codama/nodes@0.20.2
    - @codama/validators@0.20.2
    - @codama/visitors@0.20.2

## 0.20.1

### Patch Changes

- [#21](https://github.com/codama-idl/codama/pull/21) [`0dec0c8`](https://github.com/codama-idl/codama/commit/0dec0c8fff5e80fafc964416058e4ddf1db2bda0) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix ESM and CJS exports on renderers

- Updated dependencies [[`0dec0c8`](https://github.com/codama-idl/codama/commit/0dec0c8fff5e80fafc964416058e4ddf1db2bda0)]:
    - @codama/errors@0.20.1
    - @codama/nodes@0.20.1
    - @codama/validators@0.20.1
    - @codama/visitors@0.20.1
