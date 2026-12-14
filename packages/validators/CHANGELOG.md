# @codama/validators

## 2.0.0-rc.2

### Patch Changes

- Updated dependencies []:
  - @codama/errors@2.0.0-rc.2
  - @codama/fragments@2.0.0-rc.2
  - @codama/nodes@2.0.0-rc.2
  - @codama/visitors-core@2.0.0-rc.2

## 2.0.0-rc.1

### Minor Changes

- [#1289](https://github.com/codama-idl/codama/pull/1289) [`f56fc28`](https://github.com/codama-idl/codama/commit/f56fc28898b93bec3bfe2729f8b867311affc3c0) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Report PDA, instruction and instruction account links that point to no node of their program, e.g. `pdaLinkNode('vualt')`, as errors. Links naming a program that is not in the tree point outside of it, such as the PDA of the associated token program, so they are not checked, and neither are account and defined type links to such programs anymore.

### Patch Changes

- Updated dependencies [[`9146ad3`](https://github.com/codama-idl/codama/commit/9146ad38aa121ee6c3862315f6cf8dd3fb7bc641), [`9210c1f`](https://github.com/codama-idl/codama/commit/9210c1f87827a29751db42a9402bcbbacc954f11), [`f56fc28`](https://github.com/codama-idl/codama/commit/f56fc28898b93bec3bfe2729f8b867311affc3c0), [`141998e`](https://github.com/codama-idl/codama/commit/141998ef817294a79629c4592cdfdce93bd6939d), [`638cd1c`](https://github.com/codama-idl/codama/commit/638cd1c62cd80cb566e83fd7bb8b74e3d1ce4e6a)]:
  - @codama/visitors-core@2.0.0-rc.1
  - @codama/nodes@2.0.0-rc.1
  - @codama/errors@2.0.0-rc.1
  - @codama/fragments@2.0.0-rc.1

## 2.0.0-rc.0

### Major Changes

- [#1157](https://github.com/codama-idl/codama/pull/1157) [`64d52eb`](https://github.com/codama-idl/codama/commit/64d52eb19d4d853337fd1fbc3a874b1647e7960d) Thanks [@codama-releases](https://github.com/apps/codama-releases)! - Release Codama v2, supporting IDLs of the v2 standard. Upgrade v1 IDLs with the `codama upgrade` command or the `@codama/upgrade` package.

- [#1248](https://github.com/codama-idl/codama/pull/1248) [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Validate Codama v2 IDLs with new rules covering identifier collisions, contextual values, paths, interpolated intents, numeric attributes, value labels and cyclic defined types.
  
  **BREAKING CHANGES**
  
  **Identifier-based messages.** Items refer to identifiers instead of names, e.g. `Account has no identifier.` instead of `Account has no name.`, and the `Program has no origin.` info item is removed along with `programNode.origin`. The bump check now reads `Data field "…" cannot default to the bump of the "…" account as it may be a signer.`
  
  **Identifier collisions.** Duplicated identifiers and distinct identifiers sharing a camelCase form are reported as errors, against the offending entry, among programs, each collection of a program, struct fields, enum variants, variable PDA seeds, and the accounts, remaining accounts, provided values and sub-instructions of an instruction. This replaces the former duplicated struct field, instruction account and instruction argument checks.
  
  **New error-level rules.**
  
  - Account links pointing to a missing account.
  - Contextual values within instructions: `dataValueNode` paths must resolve within the instruction data, `accountValueNode`, `accountBumpValueNode` and `accountDataValueNode` accounts must be accounts of the instruction, and `accountDataValueNode`s need an account link and a path resolving within the linked account's data. Paths may cross account links through a `.data` segment (e.g. `mint.data.decimals`).
  - Injected values consumed by an instruction that are neither provided nor have a fallback.
  - Field discriminator paths must resolve to a struct field of their account, event or instruction data, and must not cross an account link.
  - Interpolated intents of instruction displays must have valid placeholders, and their `${data.…}` and `${accounts.…}` placeholders are checked like the contextual values they stand for.
  - `fixedPointTypeNode` scales must be positive integers, and `ticksPerSecond` of `dateTimeTypeNode`s and `durationTypeNode`s must be positive integers.
  - Value labels on struct fields must be concrete values matching the field's type, not injected or constant values.
  - Defined types in a cycle without any finite value, such as `loop = struct { next: link(loop) }`, are reported on every type of the cycle, carrying the `CODAMA_ERROR__DEFINED_TYPE_HAS_NO_FINITE_VALUE` error their codecs would throw as `cause`. Types outside a program are not checked.
  
  **New info-level rule.** A `textNode` without plugins suggests using a plain string instead.

- [#1261](https://github.com/codama-idl/codama/pull/1261) [`bb09077`](https://github.com/codama-idl/codama/commit/bb09077c6f7e7590836d5c2f02c9fd7dca310b20) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Carry node paths in the remaining error contexts. Contexts that still held nodes or account names now hold node paths instead, e.g. the `cycle` of a circular dependency lists the path of each account and data field it goes through. Production-encoded contexts encode lists of node paths as lists of node selectors. `getInstructionDataFields` now returns the `fieldPath` of each field, and `mapVisitor` gives the visited node to its map function.
  
  **BREAKING CHANGES**
  
  **Nodes and account names replaced by node paths in error contexts.** The following contexts changed, completing the move to node paths.
  
  ```diff
    if (isCodamaError(e, CODAMA_ERROR__DYNAMIC_CLIENT__CIRCULAR_ACCOUNT_DEPENDENCY)) {
  -     const { chain } = e.context; // "a -> b -> a"
  +     const { cycle, formattedCycle, path } = e.context; // formattedCycle: "a -> b -> a"
  +     const account = cycle[0].at(-1); // instructionAccountNode a
    }
    if (isCodamaError(e, CODAMA_ERROR__DYNAMIC_CLIENT__UNEXPECTED_ADDRESS_TYPE)) {
  -     const { accountName } = e.context;
  +     const account = e.context.path.at(-1); // e.g. instructionAccountNode
    }
  ```
  
  | Code | Removed | Added |
  | --- | --- | --- |
  | `VISITORS__CYCLIC_DEPENDENCY_DETECTED_WHEN_RESOLVING_INSTRUCTION_DEFAULT_VALUES` (1200002) | | `cycle` holds the path of each account and data field instead of the nodes themselves |
  | `VISITORS__INVALID_INSTRUCTION_DEFAULT_VALUE_DEPENDENCY` (1200004) | `dependency` | use `dependencyKind` and `dependencyName` |
  | `VISITORS__INVALID_NUMBER_WRAPPER` (1200006) | | `path` of the number to wrap (empty when the wrapper is invalid on its own) |
  | `VISITORS__FAILED_TO_VALIDATE_NODE` (1200008) | | `path` of the validated node |
  | `DYNAMIC_CLIENT__INSTRUCTION_NOT_FOUND` (2500000) | | `path` of the program |
  | `DYNAMIC_CLIENT__PDA_NOT_FOUND` (2500001) | | `path` of the program |
  | `DYNAMIC_CLIENT__UNEXPECTED_ADDRESS_TYPE` (2500005) | `accountName` | `path` of the account, remaining accounts, PDA or data field, and the `index` of the remaining account at fault |
  | `DYNAMIC_CLIENT__CIRCULAR_ACCOUNT_DEPENDENCY` (2500008) | `chain` | `path` of the instruction, `cycle`, `formattedCycle` |
  
  **`toAddressOrThrow` takes a node path.** The second argument of `toAddressOrThrow` from `@codama/dynamic-address-resolution` is now the path of the node the value should be the address of, rather than an account name.
  
  ```diff
  - toAddressOrThrow(value, 'mint');
  + toAddressOrThrow(value, [root, program, instruction, mint]);
  ```
  
  It also takes an optional `index` for values given in a list, e.g. `toAddressOrThrow(value, [root, program, instruction, signers], 1)`, which the error carries in its context (it is not rendered in the message).
  
  **Messages changed accordingly.** The messages of these errors now render their `path`, e.g. `Circular dependency detected: [a -> b -> a].` becomes `Circular dependency detected when resolving the accounts and data of instruction [programNode]token.[instructionNode]transfer. Got the following dependency cycle [a -> b -> a].`.

- [#1260](https://github.com/codama-idl/codama/pull/1260) [`3ad402a`](https://github.com/codama-idl/codama/commit/3ad402a5bf132263c989921f9e049468861319b7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Require Node.js 22.12.0 or later.
  
  **BREAKING CHANGES**
  
  **Node.js 20 is no longer supported.** Every package now declares `"engines": { "node": ">=22.12.0" }`, the first Node.js 22 release that supports `require(esm)` by default. Node.js 20 reached its end of life in April 2026, and some dependencies (e.g. `commander`) already require Node.js 22.12.0.

- [#1248](https://github.com/codama-idl/codama/pull/1248) [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Drop the `node` attribute of validation items in favour of their `path`, and keep the `CodamaError` a validation item stems from as its `cause`.
  
  **BREAKING CHANGES**
  
  **`ValidationItem.node` removed.** The node an item is about is now the last node of its `path`, which `ValidationItem<TNode>` can type. Items about identifier collisions and instruction accounts without identifiers now lead to the offending entry rather than its parent.
  
  ```diff
  - const node = item.node;
  + const node = getLastNodeFromPath(item.path);
  ```
  
  **`ValidationItem.cause` added.** Items matching a `CodamaError`, whether thrown while validating (e.g. a cyclic dependency between instruction inputs) or the error a codec would throw (e.g. a defined type without a finite value), keep it as their `cause`, so consumers can match its code and context rather than its message.
  
  ```ts
  const cycles = items.filter(item =>
      isCodamaError(
          item.cause,
          CODAMA_ERROR__VISITORS__CYCLIC_DEPENDENCY_DETECTED_WHEN_RESOLVING_INSTRUCTION_DEFAULT_VALUES,
      ),
  );
  ```
  
  **`validationItem` signature changed.** The `node` parameter is removed and an optional `cause` is appended. Passing an empty path, or a `NodeStack` whose path is empty, throws `CODAMA_ERROR__UNEXPECTED_NODE_KIND`, since an item must be about a node.
  
  ```diff
  - validationItem('warn', 'Program has no version.', program, stack);
  + validationItem('warn', 'Program has no version.', stack);
  + validationItem('error', error.message, stack, error);
  ```

### Minor Changes

- [#1254](https://github.com/codama-idl/codama/pull/1254) [`eb01f83`](https://github.com/codama-idl/codama/commit/eb01f832387455f55800fe82e93fd7e2e0c484e5) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Report instructions whose identifier collides with another instruction or sub-instruction of their program, at any nesting level, whether as an exact duplicate or once converted to camelCase, since instruction links would otherwise resolve to the wrong instruction and renderers would write flattened instructions to the same file. Collisions within the same set of sibling instructions are still only reported once, by the existing identifier collision check.

### Patch Changes

- Updated dependencies [[`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`1f0fb88`](https://github.com/codama-idl/codama/commit/1f0fb881c3334110ea673772dcdb832c1e3885df), [`3f76a7f`](https://github.com/codama-idl/codama/commit/3f76a7f841a195a86d1fa812ba1d781b1acb1a43), [`e1cce0d`](https://github.com/codama-idl/codama/commit/e1cce0d1b1841c82f58896381b628c2beb6962d6), [`64d52eb`](https://github.com/codama-idl/codama/commit/64d52eb19d4d853337fd1fbc3a874b1647e7960d), [`e92df74`](https://github.com/codama-idl/codama/commit/e92df74ea8495d419c74e5d42c4aa74293eae393), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`909960f`](https://github.com/codama-idl/codama/commit/909960ff465c07d0fa63f977fe01bb53c9111806), [`3f76a7f`](https://github.com/codama-idl/codama/commit/3f76a7f841a195a86d1fa812ba1d781b1acb1a43), [`bb09077`](https://github.com/codama-idl/codama/commit/bb09077c6f7e7590836d5c2f02c9fd7dca310b20), [`bb09077`](https://github.com/codama-idl/codama/commit/bb09077c6f7e7590836d5c2f02c9fd7dca310b20), [`277eae1`](https://github.com/codama-idl/codama/commit/277eae120b39ab578232e86547fda6281a928ddb), [`277eae1`](https://github.com/codama-idl/codama/commit/277eae120b39ab578232e86547fda6281a928ddb), [`3ad402a`](https://github.com/codama-idl/codama/commit/3ad402a5bf132263c989921f9e049468861319b7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`277eae1`](https://github.com/codama-idl/codama/commit/277eae120b39ab578232e86547fda6281a928ddb), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`b869cef`](https://github.com/codama-idl/codama/commit/b869cefbe05a2ccd1fed9fb9750ad9de0abe66b8), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`7f8beda`](https://github.com/codama-idl/codama/commit/7f8beda9e468638f05b9c5de20c8ea80a5d740a7), [`08d72e7`](https://github.com/codama-idl/codama/commit/08d72e75f10c587091c6e3384acf3d3e2c09d391)]:
  - @codama/visitors-core@2.0.0-rc.0
  - @codama/errors@2.0.0-rc.0
  - @codama/fragments@2.0.0-rc.0
  - @codama/nodes@2.0.0-rc.0

## 1.11.0

### Patch Changes

- Updated dependencies [[`fa4a453`](https://github.com/codama-idl/codama/commit/fa4a45315028a9cb125ebaf31695df82a6ffc1c6), [`abefbeb`](https://github.com/codama-idl/codama/commit/abefbeb3ae369b01a46794ca3824a23391548040), [`55b9ede`](https://github.com/codama-idl/codama/commit/55b9edef01767a29d7ebeeeaed3bd75610150e28), [`dabfe42`](https://github.com/codama-idl/codama/commit/dabfe42211380aa16109058142dec6b21ced3835), [`b418a9e`](https://github.com/codama-idl/codama/commit/b418a9e19b0b15a3dc1c79edb246d78694d6310e)]:
  - @codama/nodes@1.11.0
  - @codama/errors@1.11.0
  - @codama/visitors-core@1.11.0

## 1.10.2

### Patch Changes

- Updated dependencies [[`21c278c`](https://github.com/codama-idl/codama/commit/21c278c46a0e509095f7b88b0475280022bca794)]:
  - @codama/errors@1.10.2
  - @codama/nodes@1.10.2
  - @codama/visitors-core@1.10.2

## 1.10.1

### Patch Changes

- Updated dependencies [[`f69845c`](https://github.com/codama-idl/codama/commit/f69845cb89ee0cc3877ee89a4b734386e9336074)]:
    - @codama/nodes@1.10.1
    - @codama/visitors-core@1.10.1
    - @codama/errors@1.10.1

## 1.10.0

### Patch Changes

- [#1017](https://github.com/codama-idl/codama/pull/1017) [`62af2ed`](https://github.com/codama-idl/codama/commit/62af2eda8827609dd5e04031d135de8190e6e6dc) Thanks [@cds-amal](https://github.com/cds-amal)! - Fix `getValidationItemsVisitor` throwing `Expected node of kind [definedTypeLinkNode]` on any nested `definedTypeLinkNode` (a struct field, argument, array element, or PDA seed), and recording `ValidationItem` paths that omitted the node itself. The visitor now composes `recordNodeStackVisitor` outermost, like every other visitor, so the current node is on the stack when validation runs.

- Updated dependencies [[`add9be2`](https://github.com/codama-idl/codama/commit/add9be28470d66ad2e99fab7688597ef7840cb4a), [`61ac0a6`](https://github.com/codama-idl/codama/commit/61ac0a6d426802d35d0fe0a1eb4fc92b33b0d8a9)]:
    - @codama/nodes@1.10.0
    - @codama/errors@1.10.0
    - @codama/visitors-core@1.10.0

## 1.9.0

### Patch Changes

- Updated dependencies [[`d3d9c1d`](https://github.com/codama-idl/codama/commit/d3d9c1dcab8be709b7047f7a259ad63f12cb160d)]:
    - @codama/nodes@1.9.0
    - @codama/visitors-core@1.9.0
    - @codama/errors@1.9.0

## 1.8.0

### Patch Changes

- Updated dependencies [[`0b3a781`](https://github.com/codama-idl/codama/commit/0b3a781c024b27397e17ad456f039f76382cb519), [`b1f6a75`](https://github.com/codama-idl/codama/commit/b1f6a75d9ff3a176c8977c6f9938b8a703bbad71)]:
    - @codama/nodes@1.8.0
    - @codama/visitors-core@1.8.0
    - @codama/errors@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies [[`d4aa3bf`](https://github.com/codama-idl/codama/commit/d4aa3bfdd1ec7db95710aeed28ce62db84f11655)]:
    - @codama/visitors-core@1.7.0
    - @codama/nodes@1.7.0
    - @codama/errors@1.7.0

## 1.6.0

### Patch Changes

- Updated dependencies [[`2428220`](https://github.com/codama-idl/codama/commit/2428220162766b7f0547cea8d5f617a93b06732d), [`6487af5`](https://github.com/codama-idl/codama/commit/6487af56598eee691a67c7e7966626ac6d0a2624)]:
    - @codama/errors@1.6.0
    - @codama/nodes@1.6.0
    - @codama/visitors-core@1.6.0

## 1.5.1

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.5.1
    - @codama/nodes@1.5.1
    - @codama/visitors-core@1.5.1

## 1.5.0

### Patch Changes

- Updated dependencies [[`e537ed3`](https://github.com/codama-idl/codama/commit/e537ed3a08e0fc0c57251ac2109f8499ad8e3803)]:
    - @codama/visitors-core@1.5.0
    - @codama/nodes@1.5.0
    - @codama/errors@1.5.0

## 1.4.4

### Patch Changes

- [#944](https://github.com/codama-idl/codama/pull/944) [`6ad73e4`](https://github.com/codama-idl/codama/commit/6ad73e44a8c866706483a0da3280479324903307) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Enable Rollup treeshaking pass by default, disable only for CLI builds

- Updated dependencies [[`6ad73e4`](https://github.com/codama-idl/codama/commit/6ad73e44a8c866706483a0da3280479324903307)]:
    - @codama/errors@1.4.4
    - @codama/nodes@1.4.4
    - @codama/visitors-core@1.4.4

## 1.4.3

### Patch Changes

- [#942](https://github.com/codama-idl/codama/pull/942) [`ef5d104`](https://github.com/codama-idl/codama/commit/ef5d104af0746d46a41a2733f1cd5600c538aad9) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove treeshake workaround for Rollup's deprecated assert syntax

- Updated dependencies [[`ef5d104`](https://github.com/codama-idl/codama/commit/ef5d104af0746d46a41a2733f1cd5600c538aad9)]:
    - @codama/errors@1.4.3
    - @codama/nodes@1.4.3
    - @codama/visitors-core@1.4.3

## 1.4.2

### Patch Changes

- Updated dependencies [[`5ec491f`](https://github.com/codama-idl/codama/commit/5ec491f446e37cbb98407dc16b608fd2a649be00)]:
    - @codama/errors@1.4.2
    - @codama/nodes@1.4.2
    - @codama/visitors-core@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.4.1
    - @codama/nodes@1.4.1
    - @codama/visitors-core@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies [[`5c3fb46`](https://github.com/codama-idl/codama/commit/5c3fb46cf5898ec9130d1f29bd7a876fcef19128)]:
    - @codama/nodes@1.4.0
    - @codama/errors@1.4.0
    - @codama/visitors-core@1.4.0

## 1.3.8

### Patch Changes

- Updated dependencies [[`07825de`](https://github.com/codama-idl/codama/commit/07825dec4cbd9d773f3197a46964dfb38d63d80e)]:
    - @codama/errors@1.3.8
    - @codama/nodes@1.3.8
    - @codama/visitors-core@1.3.8

## 1.3.7

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.3.7
    - @codama/nodes@1.3.7
    - @codama/visitors-core@1.3.7

## 1.3.6

### Patch Changes

- Updated dependencies [[`a62b4c5`](https://github.com/codama-idl/codama/commit/a62b4c5701b92642b8e4069953969f1f9c3dd20c)]:
    - @codama/errors@1.3.6
    - @codama/nodes@1.3.6
    - @codama/visitors-core@1.3.6

## 1.3.5

### Patch Changes

- Updated dependencies [[`8638fa7`](https://github.com/codama-idl/codama/commit/8638fa7b9b81ca4fb2ad895ec52221a1804649fe), [`0bb08e6`](https://github.com/codama-idl/codama/commit/0bb08e64855ec4671b263dd6c145bb8567eefb94)]:
    - @codama/visitors-core@1.3.5
    - @codama/errors@1.3.5
    - @codama/nodes@1.3.5

## 1.3.4

### Patch Changes

- Updated dependencies [[`1f9f614`](https://github.com/codama-idl/codama/commit/1f9f614d3ed02439135a6037343f139e8a127c48)]:
    - @codama/visitors-core@1.3.4
    - @codama/errors@1.3.4
    - @codama/nodes@1.3.4

## 1.3.3

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.3.3
    - @codama/nodes@1.3.3
    - @codama/visitors-core@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies [[`b912ac8`](https://github.com/codama-idl/codama/commit/b912ac89b2d041c1f783da8d6f023fdf77dbd7e7)]:
    - @codama/visitors-core@1.3.2
    - @codama/errors@1.3.2
    - @codama/nodes@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [[`71caa87`](https://github.com/codama-idl/codama/commit/71caa87d7010ecfeed5fb08e79955e5a7e8c0779)]:
    - @codama/visitors-core@1.3.1
    - @codama/errors@1.3.1
    - @codama/nodes@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.3.0
    - @codama/nodes@1.3.0
    - @codama/visitors-core@1.3.0

## 1.2.13

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.13
    - @codama/nodes@1.2.13
    - @codama/visitors-core@1.2.13

## 1.2.12

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.12
    - @codama/nodes@1.2.12
    - @codama/visitors-core@1.2.12

## 1.2.11

### Patch Changes

- Updated dependencies [[`5071455`](https://github.com/codama-idl/codama/commit/5071455b05359fc427c1d6295e7abb0e39503a15)]:
    - @codama/visitors-core@1.2.11
    - @codama/nodes@1.2.11
    - @codama/errors@1.2.11

## 1.2.10

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.10
    - @codama/nodes@1.2.10
    - @codama/visitors-core@1.2.10

## 1.2.9

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.9
    - @codama/nodes@1.2.9
    - @codama/visitors-core@1.2.9

## 1.2.8

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.8
    - @codama/nodes@1.2.8
    - @codama/visitors-core@1.2.8

## 1.2.7

### Patch Changes

- Updated dependencies [[`7e275ab`](https://github.com/codama-idl/codama/commit/7e275ab51c6d1b20b54ea9f4976b0692a308b2d2)]:
    - @codama/errors@1.2.7
    - @codama/nodes@1.2.7
    - @codama/visitors-core@1.2.7

## 1.2.6

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.6
    - @codama/nodes@1.2.6
    - @codama/visitors-core@1.2.6

## 1.2.5

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.5
    - @codama/nodes@1.2.5
    - @codama/visitors-core@1.2.5

## 1.2.4

### Patch Changes

- Updated dependencies [[`f0c2190`](https://github.com/codama-idl/codama/commit/f0c219076af58c098319f4ca9494a98e198d99a1)]:
    - @codama/errors@1.2.4
    - @codama/nodes@1.2.4
    - @codama/visitors-core@1.2.4

## 1.2.3

### Patch Changes

- Updated dependencies [[`4ceeb5e`](https://github.com/codama-idl/codama/commit/4ceeb5e6c479690fe878d25af6a5d48953adfa6a)]:
    - @codama/errors@1.2.3
    - @codama/nodes@1.2.3
    - @codama/visitors-core@1.2.3

## 1.2.2

### Patch Changes

- Updated dependencies []:
    - @codama/errors@1.2.2
    - @codama/nodes@1.2.2
    - @codama/visitors-core@1.2.2

## 1.2.1

### Patch Changes

- Updated dependencies [[`92efaa9`](https://github.com/codama-idl/codama/commit/92efaa9261f38de10a1b691c5b25ea0ecf95360b)]:
    - @codama/errors@1.2.1
    - @codama/nodes@1.2.1
    - @codama/visitors-core@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies [[`a3225b0`](https://github.com/codama-idl/codama/commit/a3225b0e68e59746f911865653bb1d05c3aec22b), [`2622727`](https://github.com/codama-idl/codama/commit/2622727abf05788bf9dac51a324cfc0a1e0685a7)]:
    - @codama/nodes@1.2.0
    - @codama/visitors-core@1.2.0
    - @codama/errors@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies [[`c31eea8`](https://github.com/codama-idl/codama/commit/c31eea83c3f8659094324acc2b780054d72b7e90), [`81dedc1`](https://github.com/codama-idl/codama/commit/81dedc195feab40bfc3aa676a633a8340ad56e24), [`4799a7f`](https://github.com/codama-idl/codama/commit/4799a7f291677304823aa206bed64baabc20eb5b), [`1f52f00`](https://github.com/codama-idl/codama/commit/1f52f00ba2a75a783879abfbaf4397c3e04e4db4), [`ce4936c`](https://github.com/codama-idl/codama/commit/ce4936c031a2ba07f1bdb52cab8debcfec810d8c), [`e95783b`](https://github.com/codama-idl/codama/commit/e95783bf02fd12327ca5b6f1c1c4e50e189dd241)]:
    - @codama/visitors-core@1.1.0
    - @codama/errors@1.1.0
    - @codama/nodes@1.1.0

## 1.0.0

### Major Changes

- [#236](https://github.com/codama-idl/codama/pull/236) [`4057b0d`](https://github.com/codama-idl/codama/commit/4057b0d6bb28a207ff6d473aa117d81336a323d8) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Publish codama v1 packages

### Patch Changes

- Updated dependencies [[`4057b0d`](https://github.com/codama-idl/codama/commit/4057b0d6bb28a207ff6d473aa117d81336a323d8)]:
    - @codama/errors@1.0.0
    - @codama/nodes@1.0.0
    - @codama/visitors-core@1.0.0

## 0.22.0

### Minor Changes

- [#175](https://github.com/codama-idl/codama/pull/175) [`2b1259b`](https://github.com/codama-idl/codama/commit/2b1259b566aa439ca61c28f7ef72ff9c0817e540) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Remove `importFrom` attributes from link nodes and resolvers

    Instead, a new `linkOverrides` attribute is introduced on all renderers to redirect a link node or a resolver to a custom path or module.

### Patch Changes

- Updated dependencies [[`c8c5934`](https://github.com/codama-idl/codama/commit/c8c593466294f3ec7dca1fb828254e10aa312925), [`2b1259b`](https://github.com/codama-idl/codama/commit/2b1259b566aa439ca61c28f7ef72ff9c0817e540), [`93a318a`](https://github.com/codama-idl/codama/commit/93a318a9b7ee435eb37934b0ab390e160d50968b)]:
    - @codama/visitors-core@0.22.0
    - @codama/errors@0.22.0
    - @codama/nodes@0.22.0

## 0.21.5

### Patch Changes

- Updated dependencies [[`a6849d3`](https://github.com/codama-idl/codama/commit/a6849d36a828e2b6b703f2a86d2ea0ae6d2fa0d8)]:
    - @codama/errors@0.21.5
    - @codama/nodes@0.21.5
    - @codama/visitors-core@0.21.5

## 0.21.4

### Patch Changes

- Updated dependencies []:
    - @codama/errors@0.21.4
    - @codama/nodes@0.21.4
    - @codama/visitors-core@0.21.4

## 0.21.3

### Patch Changes

- Updated dependencies [[`59ceb1d`](https://github.com/codama-idl/codama/commit/59ceb1d7803307b3a1a5e23ea3267934ad87bfc6)]:
    - @codama/visitors-core@0.21.3
    - @codama/errors@0.21.3
    - @codama/nodes@0.21.3

## 0.21.2

### Patch Changes

- Updated dependencies [[`23e3dc2`](https://github.com/codama-idl/codama/commit/23e3dc2da6072fefc40e8205c19e44b646aa40a0), [`33de843`](https://github.com/codama-idl/codama/commit/33de84386af661dc870b248b5301dafe1df2aba2)]:
    - @codama/visitors-core@0.21.2
    - @codama/errors@0.21.2
    - @codama/nodes@0.21.2

## 0.21.1

### Patch Changes

- Updated dependencies [[`2e8ce36`](https://github.com/codama-idl/codama/commit/2e8ce36af43a853673b0805c86a62672869de487)]:
    - @codama/visitors-core@0.21.1
    - @codama/errors@0.21.1
    - @codama/nodes@0.21.1

## 0.21.0

### Patch Changes

- Updated dependencies [[`2f26050`](https://github.com/codama-idl/codama/commit/2f26050ddbcbdefcefbd853e1017a30c94442e1f)]:
    - @codama/visitors-core@0.21.0
    - @codama/errors@0.21.0
    - @codama/nodes@0.21.0

## 0.20.6

### Patch Changes

- Updated dependencies [[`bcf6a23`](https://github.com/codama-idl/codama/commit/bcf6a23fa0e0d1f1a064ea6ddcfc9c092190a51f)]:
    - @codama/errors@0.20.6
    - @codama/nodes@0.20.6
    - @codama/visitors-core@0.20.6

## 0.20.5

### Patch Changes

- Updated dependencies [[`908acba`](https://github.com/codama-idl/codama/commit/908acba99cdb0b761ed79aebf6828e23fde97ef8), [`88572e8`](https://github.com/codama-idl/codama/commit/88572e8eaffe09b5b8c48c4e9aebfdeb8bc149e6)]:
    - @codama/errors@0.20.5
    - @codama/nodes@0.20.5
    - @codama/visitors-core@0.20.5

## 0.20.4

### Patch Changes

- Updated dependencies [[`668b550`](https://github.com/codama-idl/codama/commit/668b550aa2172c24ddb3b8751d91e67e94a93fa4)]:
    - @codama/nodes@0.20.4
    - @codama/errors@0.20.4
    - @codama/visitors-core@0.20.4

## 0.20.3

### Patch Changes

- Updated dependencies [[`d938e04`](https://github.com/codama-idl/codama/commit/d938e04b8cf5765c5bb2b68916b29e892fd5ad70), [`4bc5823`](https://github.com/codama-idl/codama/commit/4bc5823377824198bd5a6432d16333b2cb1d8b8c)]:
    - @codama/visitors-core@0.20.3
    - @codama/errors@0.20.3
    - @codama/nodes@0.20.3

## 0.20.2

### Patch Changes

- [`964776f`](https://github.com/codama-idl/codama/commit/964776fe73402c236d334032821013674c3b1a5e) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Fix invalid package dependencies

- Updated dependencies [[`964776f`](https://github.com/codama-idl/codama/commit/964776fe73402c236d334032821013674c3b1a5e)]:
    - @codama/errors@0.20.2
    - @codama/nodes@0.20.2
    - @codama/visitors-core@0.20.2

## 0.20.1

### Patch Changes

- Updated dependencies [[`0dec0c8`](https://github.com/codama-idl/codama/commit/0dec0c8fff5e80fafc964416058e4ddf1db2bda0)]:
    - @codama/errors@0.20.1
    - @codama/nodes@0.20.1
    - @codama/visitors-core@0.20.1
