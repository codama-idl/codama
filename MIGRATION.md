# Migration guides

## From 1.x to 2.0

Codama 2.0 reads and writes IDLs that follow the [Codama spec v2](https://github.com/codama-idl/spec). Your existing 1.x IDLs keep working once upgraded with `@codama/upgrade`, which can even run on the fly, so for most projects the upgrade boils down to installing the new versions and tweaking a few visitors. If you have scripts or custom visitors that build or inspect nodes, you'll also want the API changes further down, the main one being that nodes now carry an `identifier` rather than a `name`.

And if you're after the full list of changes, you'll find it in the `CHANGELOG.md` of each package, e.g. [`codama`](./packages/library/CHANGELOG.md) or [`@codama/visitors`](./packages/visitors/CHANGELOG.md).

### Quick migration

Most projects get through the upgrade in four steps. The sections after this one go through every change in detail, should you need them.

**1. Install the new versions.** The `latest` tag on npm still points at 1.x, so ask for the `rc` tag explicitly, and make sure you run Node.js 22.12.0 or later. Renderers follow their own majors and publish their Codama 2.0 compatible versions under the same tag.

```sh
pnpm add -D codama@rc @codama/upgrade@rc @codama/renderers-js@rc @codama/renderers-rust@rc
```

When the CLI installs a Codama package for you, such as `@codama/nodes-from-anchor`, it uses its own pre-release tag, e.g. `@codama/nodes-from-anchor@rc` from a release candidate of the CLI.

**2. Upgrade your IDL.** Codama 2.0 rejects 1.x IDLs with a `CODAMA_ERROR__VERSION_MISMATCH` error, so the easiest path is to run `codama upgrade` once on your Codama IDL and commit the result. Anchor IDLs don't need this step, as `@codama/nodes-from-anchor` converts them to 2.0 directly.

```sh
pnpm codama upgrade program/idl.json                   # Upgrades the IDL in place.
pnpm codama upgrade program/idl.json idl-upgraded.json # Writes the upgraded IDL to another file.
```

If you'd rather keep your IDL as it is, e.g. because another tool still reads it as 1.x, upgrade it on the fly instead, as the first `before` visitor of your Codama configuration:

```json
{
    "idl": "program/idl.json",
    "before": ["@codama/upgrade"]
}
```

In scripts, upgrade the IDL before creating your Codama instance. `upgrade(rootNode)` does the same from a `RootNode`.

```ts
// 1.x
const codama = createFromJson(json);

// 2.0
import { upgradeFromJson } from '@codama/upgrade';
const codama = createFromRoot(upgradeFromJson(json));
```

Identifiers keep their v1 spelling, except for dashes, which become underscores (`token-2022` becomes `token_2022`). See the [`@codama/upgrade` README](./packages/upgrade/README.md) for how each v1 node is converted and for the few cases that throw.

**3. Update your visitors.** If your configuration or scripts customise the IDL with visitors, these are the changes you are most likely to hit:

- Nodes have an `identifier` instead of a `name`, so renames use `identifier`. Leftover update keys such as `name` or `arguments` now throw, so these are easy to spot.
- Identifiers keep the casing of the IDL and visitors match them exactly. This mostly affects Anchor IDLs, whose identifiers used to be camelCased: target `transfer_tokens`, not `transferTokens`. Watch out: a selector that matches nothing is still silently ignored, so after switching casing, check that your updates still apply, e.g. by looking at the diff of your regenerated client.
- Instruction arguments are now the instruction `data`, numbers are split into integers and floats, and integer values are strings.

```ts
// 1.x
updateInstructionsVisitor({
    transferTokens: { name: 'transfer', arguments: { amount: { defaultValue: numberValueNode(1) } } },
});

// 2.0
updateInstructionsVisitor({
    transfer_tokens: { identifier: 'transfer', data: { amount: { defaultValue: integerValueNode('1') } } },
});
```

**4. Regenerate your clients.** Run `pnpm codama run --all`, then check the migration guide of each renderer you use for changes in the generated code: [JavaScript](https://github.com/codama-idl/renderers-js/blob/main/MIGRATION.md#from-2x-to-30), [Rust](https://github.com/codama-idl/renderers-rust/blob/main/MIGRATION.md#from-3x-to-40), [Go](https://github.com/codama-idl/renderers-go/blob/main/MIGRATION.md#from-2x-to-30) and [demo](https://github.com/codama-idl/renderers-demo/blob/main/MIGRATION.md#from-1x-to-20).

If you write custom visitors or use the `@codama/dynamic-*` packages, the sections below are for you too.

### What changed in the IDL

Here are the main changes to the IDL itself at a glance. The [spec's migration guide](https://github.com/codama-idl/spec/blob/main/MIGRATION.md#from-1x-to-20) walks through each of them with examples.

- Nodes carry an `identifier` rather than a `name`, and identifiers keep their casing instead of being camelCased.
- Instructions describe their payload with one `data` type rather than a list of `arguments`, and `argumentValueNode` becomes `dataValueNode`. `resolverValueNode` and `extraArguments` are removed in favour of the `codama.resolver` and `codama.extraArgument` plugins.
- `numberTypeNode` and `numberValueNode` split into integer and float nodes, and `amountTypeNode` and `solAmountTypeNode` become `fixedPointTypeNode`.
- Wrapper type nodes such as `fixedSizeTypeNode` become `transforms` on the type they wrap.
- The three enum variant nodes become a single `enumVariantTypeNode`, `docs` become a single `string | TextNode`, and `programNode.origin` is removed.

### Nodes

Node constructors follow the new node shapes, and their trailing optional parameters now live in an `options` bag. Here's what a typical defined type looks like before and after.

```ts
// 1.x
definedTypeNode({
    name: 'config',
    docs: ['The config.', 'Second paragraph.'],
    type: structTypeNode([
        structFieldTypeNode({ name: 'fee', type: amountTypeNode(numberTypeNode('u64'), 6, 'USDC') }),
        structFieldTypeNode({ name: 'label', type: fixedSizeTypeNode(stringTypeNode('utf8'), 32) }),
    ]),
});

// 2.0
definedTypeNode({
    identifier: 'config',
    docs: 'The config.\n\nSecond paragraph.',
    type: structTypeNode([
        structFieldTypeNode({
            identifier: 'fee',
            type: fixedPointTypeNode(integerTypeNode('u64'), { scale: 6, unit: 'USDC' }),
        }),
        structFieldTypeNode({
            identifier: 'label',
            type: stringTypeNode('utf8', { transforms: [fixedSizeTransformNode(32)] }),
        }),
    ]),
});
```

| 1.x                                                         | 2.0                                                                   |
| ----------------------------------------------------------- | --------------------------------------------------------------------- |
| `instructionNode({ name, arguments: [...] })`               | `instructionNode({ identifier, data: structTypeNode([...]) })`        |
| `instructionArgumentNode({ name, type })`                   | `structFieldTypeNode({ identifier, type })`                           |
| `numberValueNode(1)`                                        | `integerValueNode('1')`, string-encoded to stay lossless              |
| `argumentValueNode('amount')`                               | `dataValueNode('amount')`, which also takes paths like `'config.fee'` |
| `accountFieldValueNode({ account: 'mint', path: 'owner' })` | `accountDataValueNode('mint', { path: 'owner' })`                     |
| `enumStructVariantTypeNode('move', struct)`                 | `enumVariantTypeNode('move', { data: struct })`                       |
| `pluginNode.name`                                           | `pluginNode.namespace`                                                |
| `*_NODES`, e.g. `TYPE_NODES`                                | `*_NODE_KINDS`, e.g. `TYPE_NODE_KINDS`                                |
| `ProgramVersion`                                            | `Version`                                                             |
| `Docs`, `DocsInput`, `parseDocs`                            | A plain `string \| TextNode`, read with `getTextNodeContent`          |
| `CamelCaseString` and the other casing brands               | `IdentifierString` for identifiers, `string` otherwise                |

The helpers of removed nodes are gone too, so here's what to use instead:

- `resolveNestedTypeNode`, `transformNestedTypeNode`, `isNestedTypeNode` and `assertIsNestedTypeNode`: read `typeNode.transforms`, or append to it with `addTypeNodeTransforms`.
- `isSignedInteger`, `isUnsignedInteger`, `isInteger` and `isDecimal`: check the node kind or its `format`.
- `getAllInstructionArguments`, `structTypeNodeFromInstructionArgumentNodes` and `structFieldTypeNodeFromInstructionArgumentNode`: arguments now live in `instructionNode.data`.

### Casing helpers

The casing helpers move from `@codama/nodes` to `@codama/fragments/casing`, though `codama` still re-exports them. They now return a plain `string` and split words the way the spec does, which means names derived from acronyms come out differently.

```ts
// 1.x
import { camelCase } from '@codama/nodes';
camelCase('HTTPServer'); // 'hTTPServer'
snakeCase('getURL'); // 'get_u_r_l'

// 2.0
import { camelCase } from '@codama/fragments/casing';
camelCase('HTTPServer'); // 'httpServer'
snakeCase('getURL'); // 'get_url'
```

### Visitors

Visitors now match identifiers exactly, without camelCasing them first. This applies to the keys and selectors of every visitor of `@codama/visitors` (update visitors, `addPdasVisitor`, `flattenStructVisitor`, `setStructDefaultValuesVisitor`, `setInstructionAccountDefaultValuesVisitor`, `unwrapDefinedTypesVisitor`…) and to node selectors such as `[instructionAccountNode]mint_authority`.

The update visitors rename with `identifier` and update instruction `data` by path. They also throw on unknown update keys (`CODAMA_ERROR__VISITORS__UNRECOGNIZED_UPDATE_KEYS`) and on accounts, fields or members that don't exist, e.g. `CODAMA_ERROR__VISITORS__INSTRUCTION_ACCOUNT_NOT_FOUND`. A selector that matches no node, however, is still silently ignored, so make sure your updates still apply after switching casing. On the bright side, renames now repoint every reference to the renamed node, including links, contextual values and paths.

```ts
// 1.x
updateInstructionsVisitor({
    send: {
        name: 'transfer',
        accounts: { owner: { name: 'authority' } },
        arguments: {
            amount: { defaultValue: numberValueNode(1) },
            bump: { defaultValue: accountBumpValueNode('vault') },
        },
    },
});

// 2.0
updateInstructionsVisitor({
    send: {
        identifier: 'transfer',
        accounts: { owner: { identifier: 'authority' } },
        data: {
            amount: { defaultValue: integerValueNode('1') },
            bump: { defaultValue: injectedValueNode({ key: 'bump' }) },
        },
        provides: { bump: accountBumpValueNode('vault') },
    },
});
```

Note that data defaults must now be value nodes. Contextual defaults such as `accountBumpValueNode` are therefore provided under a key and injected, as in the example above. The same goes for `setStructDefaultValuesVisitor`.

| 1.x                                                                          | 2.0                                              |
| ---------------------------------------------------------------------------- | ------------------------------------------------ |
| `flattenInstructionDataArgumentsVisitor()`                                   | `flattenInstructionDataVisitor()`                |
| `unwrapInstructionArgsDefinedTypesVisitor()`                                 | `unwrapInstructionDataDefinedTypesVisitor()`     |
| `createSubInstructionsFromEnumArgsVisitor(map)`                              | `createSubInstructionsFromEnumDataVisitor(map)`  |
| `flattenInstructionArguments(...)`                                           | `flattenStruct` on the instruction's `data`      |
| `InstructionArgumentUpdates`                                                 | `InstructionDataUpdates`                         |
| `setNumberWrappersVisitor` `{ kind: 'Amount', decimals: 6, unit }`           | `{ kind: 'FixedPoint', scale: 6, unit }`         |
| `setInstructionDiscriminatorsVisitor` `{ name, type: numberTypeNode('u8') }` | `{ identifier, type: integerTypeNode('u8') }`    |
| `DefinedTypeHistogram` `directlyAsInstructionArgs`, `inInstructionArgs`      | `directlyAsInstructionData`, `inInstructionData` |

A few other behaviour changes are worth checking in your scripts:

- `createSubInstructionsFromEnumDataVisitor` names sub-instructions `${instruction}_${variant}` without changing their casing.
- `flattenInstructionDataVisitor` only changes inline structs and skips instructions whose `data` links to a defined type: run `unwrapInstructionDataDefinedTypesVisitor` first.
- `setAccountDiscriminatorFromFieldVisitor` throws `CODAMA_ERROR__UNEXPECTED_NODE_KIND` on accounts whose `data` links to a defined type: run `unwrapDefinedTypesVisitor` on that type first.
- `flattenStruct`, `flattenStructVisitor` and `addPdasVisitor` throw when two resulting identifiers share a camelCase form.

### Custom visitors and node paths

If you write your own visitors, `@codama/visitors-core` changes a few APIs you may rely on.

```ts
// 1.x
visit(instruction, getResolvedInstructionInputsVisitor({ includeDataArgumentValueNodes: true }));
resolvedInputs.map(input => input.name);

// 2.0
visit(instruction, getResolvedInstructionInputsVisitor(linkables, { includeDataValueNodes: true, stack }));
resolvedInputs.map(input => (isNode(input.node, 'instructionAccountNode') ? input.node.identifier : input.path));
```

- Resolved inputs wrap their node under `node`, and `ResolvedInstructionArgument` becomes `ResolvedInstructionDataField`, addressed by its `path` (e.g. `config.bump`). `getInstructionDependencies` is removed.
- `nodePathToString` and `nodePathToStringArray` are removed: use `getNodePathString` from `@codama/errors`, or `NodeStack#toString` for the current path of a stack.
- `NodePath<A | B>` is now one path ending at `A | B`, so parameters typed `NodePath<A> | NodePath<B>` should become `NodePath<A | B>`.
- `recordLinkablesOnFirstVisitVisitor` clears its `LinkableDictionary` before each top-level visit, so record extra linkables inside the visitor instead.
- `LINKABLE_NODES`, `getDependencies`, `assertNodePathHasProgram` and `NODE_TEST_PATHS` are no longer exported. Use `findProgramNodeFromPath` to check that a path has a program.
- Visitors walk the children of every node in the declaration order of the spec, e.g. the `item` of an `arrayTypeNode` before its `count`, which changes the order in which interceptors and selectors see nodes.

### Errors and validation

Error contexts now carry the `path` of the node they are about, a `NodePath`, instead of the node, its kind or its name. Messages render that path too, e.g. `Missing account [programNode]token.[instructionNode]transfer.[instructionAccountNode]mint.`, so double-check any code that matches on message texts.

```ts
// 1.x
if (isCodamaError(e, CODAMA_ERROR__DYNAMIC_CLIENT__ACCOUNT_MISSING)) {
    const { accountName, instructionName } = e.context;
}

// 2.0
if (isCodamaError(e, CODAMA_ERROR__DYNAMIC_CLIENT__ACCOUNT_MISSING)) {
    const account = e.context.path.at(-1); // instructionAccountNode
    const instruction = e.context.path.at(-2); // instructionNode
}
```

You'll find every context that changed in the [`@codama/errors` changelog](./packages/errors/CHANGELOG.md). Codes about arguments are renamed but keep their number:

| 1.x                                                           | 2.0                                                             |
| ------------------------------------------------------------- | --------------------------------------------------------------- |
| `CODAMA_ERROR__VISITORS__INSTRUCTION_ENUM_ARGUMENT_NOT_FOUND` | `CODAMA_ERROR__VISITORS__INSTRUCTION_ENUM_DATA_FIELD_NOT_FOUND` |
| `CODAMA_ERROR__DYNAMIC_CLIENT__ARGUMENT_MISSING`              | `CODAMA_ERROR__DYNAMIC_CLIENT__DATA_MISSING`                    |
| `CODAMA_ERROR__DYNAMIC_CLIENT__INVALID_ARGUMENT_INPUT`        | `CODAMA_ERROR__DYNAMIC_CLIENT__INVALID_ACCOUNT_INPUT`           |
| `CODAMA_ERROR__DYNAMIC_CLIENT__UNEXPECTED_ARGUMENT_TYPE`      | `CODAMA_ERROR__DYNAMIC_CLIENT__UNEXPECTED_VALUE_TYPE`           |
| `CODAMA_ERROR__DYNAMIC_CLIENT__FAILED_TO_ENCODE_ARGUMENT`     | `CODAMA_ERROR__DYNAMIC_CLIENT__FAILED_TO_ENCODE_DATA`           |

`CODAMA_ERROR__UNEXPECTED_NESTED_NODE_KIND`, `CODAMA_ERROR__ANCHOR__TYPE_PATH_MISSING`, `CODAMA_ERROR__ANCHOR__PROGRAM_ID_KIND_UNIMPLEMENTED` and `CODAMA_ERROR__DYNAMIC_CLIENT__DEFAULT_VALUE_MISSING` are removed, and `safeCaptureStackTrace` is no longer exported.

Similarly, validation items lose their `node` in favour of their `path`, and keep the `CodamaError` they stem from as `cause`:

```ts
// 1.x
const node = item.node;
validationItem('warn', 'Program has no version.', program, stack);

// 2.0
const node = getLastNodeFromPath(item.path);
validationItem('warn', 'Program has no version.', stack);
```

Validators also catch more problems than before, such as identifier collisions (including identifiers that only differ by casing), links pointing to missing nodes, and contextual values or paths that don't resolve. So don't be surprised if an IDL that validated in 1.x reports a few errors once upgraded, as these issues were most likely there all along.

### Anchor IDLs

`@codama/nodes-from-anchor` now produces v2 IDLs. The biggest change you'll notice is that identifiers keep the casing of the Anchor IDL instead of being camelCased, so scripts that target Anchor-generated nodes by identifier need updating:

```ts
// 1.x
updateInstructionsVisitor({ transferTokens: { ... } });

// 2.0, for an Anchor IDL with a `transfer_tokens` instruction
updateInstructionsVisitor({ transfer_tokens: { ... } });
```

- Instruction arguments become the fields of the instruction's `data`, and PDA seeds refer to them through `dataValueNode`s.
- Numbers become `integerTypeNode`s or `floatTypeNode`s, and integer constants become string-encoded `integerValueNode`s, so 64-bit and 128-bit constants are no longer rounded.
- String constants lose the quotes Anchor keeps around them, e.g. `anchor` rather than `"anchor"`.
- Programs no longer carry an `origin`.
- Only the root and program converters are exported: `rootNodeFromAnchor`, `rootNodeFromAnchorV00`, `rootNodeFromAnchorV01`, `programNodeFromAnchorV00` and `programNodeFromAnchorV01`. Per-node converters such as `accountNodeFromAnchorV01` are internal, and `extractPdasFromProgram` is replaced by `extractPdasVisitor`.

```ts
// 1.x
const account = accountNodeFromAnchorV01(idl.accounts[0], idl.types, generics);

// 2.0
const account = rootNodeFromAnchor(idl).program.accounts?.[0];
```

Legacy (v00) IDLs also get corrected instruction discriminators for names containing acronyms, e.g. `setHTTPConfig` hashes `global:set_http_config`.

### CLI

Good news: the `codama` CLI keeps its commands and configuration. It gains `codama upgrade` (see [Quick migration](#quick-migration)), awaits asynchronous visitors in `codama run`, and accepts a single visitor as `before`. Note that it doesn't upgrade IDLs on its own, so either add `"@codama/upgrade"` to `before` or upgrade the IDL file once.

### Renderers and fragments

If you maintain a renderer, `@codama/renderers-core` now only exports `writeRenderMapVisitor` and `writeIdlVisitor`, and everything else comes from `@codama/fragments`.

```ts
// 1.x
import { addToRenderMap, createRenderMap, deleteDirectory, writeRenderMapVisitor } from '@codama/renderers-core';

// 2.0
import { addToRenderMap, createRenderMap, deleteDirectory } from '@codama/fragments';
import { writeRenderMapVisitor } from '@codama/renderers-core';
```

A few things also change within `@codama/fragments`:

- The Rust `ImportMap` holds several local names per path, like the JavaScript one: it is a `ReadonlyMap<ImportPath, ReadonlyMap<UsedIdentifier, ImportInfo>>` and `ImportInfo` is `{ importedPath, usedIdentifier }` instead of `{ importedPath, alias? }`. Adding an alias keeps the plain import, so `importMapToString` renders both.
- The JavaScript `importMapToString` sorts import members by the name they are used under, so generated imports may be reordered.
- `preferIncoming` is no longer exported from `@codama/fragments/javascript`: use `mergeImportMaps` or `addToImportMap`.

### Dynamic packages

`createProgramClient` and the codegen of `@codama/dynamic-client` throw `VERSION_MISMATCH` for 1.x IDLs, so pass your IDL through `upgrade` from `@codama/upgrade` first. Across the board, the `@codama/dynamic-*` packages now take instruction `data` rather than arguments, address nodes by path, and drop resolvers, since v2 IDLs have no `resolverValueNode`. Inputs carrying a `codama.resolver` plugin must therefore be provided by you.

```ts
// 1.x
const client = createProgramClient(v1Idl);
client.methods.transfer({ amount, multiSigners: [a, b] }).accounts({ source, owner });

// 2.0
const client = createProgramClient(upgradeFromJson(v1Idl)); // Or upgrade(v1Root) for a parsed RootNode.
client.methods.transfer({ amount }).accounts({ source, owner, multiSigners: [a, b] });
```

| Package                              | 1.x                                                                                        | 2.0                                                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `@codama/dynamic-client`             | `.resolvers()`, `ArgumentsInput`                                                           | Removed, `DataInput`                                                                                                   |
| `@codama/dynamic-client`             | `generateClientTypes` from `@codama/dynamic-client`                                        | From `@codama/dynamic-client/codegen`                                                                                  |
| `@codama/dynamic-instructions`       | `createInstructionsBuilder(root, ixNode)` then `build(args, accounts, signers, resolvers)` | `createInstructionsBuilder([root, root.program, ixNode], { fetchAccounts })` then `build({ accounts, data, signers })` |
| `@codama/dynamic-instructions`       | `encodeInstructionArguments(root, ixNode, args)`                                           | `encodeInstructionData(path, data, options?)`                                                                          |
| `@codama/dynamic-instructions`       | `createAccountMeta(root, ixNode, args, accounts, signers, resolvers)`                      | `createAccountMetas({ path, accounts, data, fetchAccounts, linkables, signers })`                                      |
| `@codama/dynamic-instructions`       | `getInstructionDisplay(root, ix, { fetchAccount })`                                        | `getInstructionDisplay(root, ix, { fetchAccounts })`                                                                   |
| `@codama/dynamic-address-resolution` | `resolveInstructionAccountAddress({ root, ixNode, ixAccountNode, argumentsInput, … })`     | `resolveInstructionAccountAddress({ path, accountsInput, dataInput })`                                                 |
| `@codama/dynamic-address-resolution` | `resolveStandalonePda(root, pdaNode, seeds)`                                               | `resolveStandalonePda({ path, seedsInput, programId })`                                                                |
| `@codama/dynamic-address-resolution` | `toAddressOrThrow(value, 'mint')`                                                          | `toAddressOrThrow(value, [root, program, instruction, mint])`                                                          |
| `@codama/dynamic-address-resolution` | `codamaTypeToTS(type, definedTypes)`, `getResolutionRefs(ix, definedTypes)`                | `codamaTypeToTS(path)`, `getResolutionRefs(path)` from `/codegen`                                                      |
| `@codama/dynamic-codecs`             | `getNodeCodec`, `getNodeCodecVisitor`                                                      | `getNodeValueCodec`, `getNodeValueCodecVisitor`                                                                        |
| `@codama/dynamic-parsers`            | `parsed.data`, `parsed.accounts[0].name`                                                   | `parsed.value`, `parsed.accounts[0].identifier`                                                                        |

Watch out for `getNodeCodec` and `getNodeCodecVisitor`: they still exist but now return codecs of `DecodedNode` trees, so existing calls still compile but return `{ value, path, … }` objects. Decoded values also change format:

```ts
// 1.x
{ __kind: 'Move', __discriminator: 2, x: 10, y: 20 }

// 2.0: bigint integers, raw identifiers, variant data under `data`
{ __kind: 'move', __discriminator: 2, data: { x: 10n, y: 20n } }
```

- Encoding is strict: values that do not match their type throw `CODAMA_ERROR__DYNAMIC_CLIENT__UNEXPECTED_VALUE_TYPE` instead of encoding other bytes.
- Remaining accounts are provided as `Address[]` under their identifier in the accounts input.
- Default values that read account data, e.g. a mint's `decimals`, need a `fetchAccounts` option. `readsAccountData` tells whether an instruction needs it.
- Generated types rename `${Name}Args` to `${Name}InstructionDataArgs` and `${Pda}PdaSeeds` to `${Pda}Seeds`, and no longer emit `${Name}Resolvers`.
- Parsed instructions leave absent optional accounts out of `accounts`, and return accounts they cannot tell apart in a new `unidentifiedAccounts` list.

### Notable additions

Last but not least, here are some of the new things you can use in 2.0.

- `codama upgrade` and `@codama/upgrade` (`upgrade`, `upgradeFromJson`, `upgradeToLatestVisitor`, `upgradeV1ToV2`).
- `addProgramsVisitor` appends programs to a root node's additional programs.
- `ProvidedScope`, `resolveTypePath`, `getInstructionDataFields` and `getLinkablesFromNode` in `@codama/visitors-core` to resolve injected values, path expressions, instruction data fields and linkable nodes.
- `getNodePathString` in `@codama/errors` renders node paths the way error messages do.
- `identifierString`, `parseInterpolatedIntent`, `getTextNodeContent` and `addTypeNodeTransforms` in `@codama/nodes`.
- `formatDecodedNode` and `getNodeCodec` in `@codama/dynamic-codecs` decode bytes into annotated trees and format them for display.
