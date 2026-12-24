# Codama ➤ Dynamic Client

[![npm][npm-image]][npm-url]
[![npm-downloads][npm-downloads-image]][npm-url]

[npm-downloads-image]: https://img.shields.io/npm/dm/@codama/dynamic-client.svg?style=flat
[npm-image]: https://img.shields.io/npm/v/@codama/dynamic-client.svg?style=flat&label=%40codama%2Fdynamic-client
[npm-url]: https://www.npmjs.com/package/@codama/dynamic-client

This package provides a runtime Solana program client to dynamically interact with Solana programs using Codama IDLs — with optional TypeScript type generation for full type safety. It contains PDA derivation, and an instruction builder powered by [@codama/dynamic-instructions](../dynamic-instructions/README.md).

## Installation

```sh
pnpm install @codama/dynamic-client
```

> [!NOTE]
> This package is **not** included in the main [`codama`](../library) package.

## Quick Start

### Untyped

```ts
import { createProgramClient } from '@codama/dynamic-client';
import idl from './my-program-idl.json';

const client = createProgramClient(idl);

const instruction = await client.methods
    .transferSol({ amount: 1_000_000_000 })
    .accounts({ source: senderAddress, destination: receiverAddress })
    .instruction();
```

### Typed with generated types

```ts
import { createProgramClient } from '@codama/dynamic-client';
import type { MyProgramClient } from './generated/my-program-types';
import idl from './my-program-idl.json';

const client = createProgramClient<MyProgramClient>(idl);
// client.methods, .accounts(), args are now fully typed
```

## API Reference

### `createProgramClient<T>(idl, options?)`

Creates a program client from a Codama IDL.

| Parameter           | Type               | Description                               |
| ------------------- | ------------------ | ----------------------------------------- |
| `idl`               | `object \| string` | Codama IDL object or JSON string          |
| `options.programId` | `AddressInput`     | Override the program address from the IDL |

Returns a `ProgramClient` (or `T` when a type parameter is provided).

### `ProgramClient`

```ts
type InstructionName = CamelCaseString;
type AccountName = CamelCaseString;

type ProgramClient = {
    methods: Record<InstructionName, (args?) => ProgramMethodBuilder>;
    pdas?: Record<AccountName, (seeds?) => Promise<ProgramDerivedAddress>>;
    programAddress: Address;
    instructions: Map<InstructionName, InstructionNode>;
    root: RootNode;
};
```

### `ProgramMethodBuilder` (fluent API)

```ts
client.methods
    .myInstruction(args) // provide instruction arguments
    .accounts(accounts) // provide account addresses
    .signers(['accountName']) // optionally mark ambiguous accounts as signers
    .resolvers({ customResolver: async (argumentsInput, accountsInput) => {} }) // optionally provide custom resolver according to resolverValueNode in IDL
    .instruction(); // Promise<Instruction>
```

### `AddressInput`

Accepts any of:

- `Address` (from `@solana/addresses`)
- Legacy `PublicKey` (any object with `.toBase58()`)
- Base58 string

## Accounts

Accounts with a `defaultValue` in the IDL (PDAs, program ids, constants) are resolved automatically and may be omitted from `.accounts()`.

### Automatic resolution rules

For the full table of automatic resolution rules, see [`@codama/dynamic-address-resolution`](../dynamic-address-resolution/README.md#automatic-resolution-rules).

### Optional accounts

Pass `null` for optional accounts to be resolved according to `optionalAccountStrategy` (either will be `omitted` or replaced on `programId`):

```ts
.accounts({
    authority,
    program: programAddress,
    programData: null,  // optional - resolved via optionalAccountStrategy
})
```

### Ambiguous signers

When an account has `isSigner: 'either'` in the IDL, use `.signers()` to explicitly mark it:

```ts
.accounts({ owner: ownerAddress })
.signers(['owner'])
```

### Custom resolvers

When an account or argument is `resolverValueNode` in the IDL, provide a custom resolver function `.resolvers({ [resolverName]: async fn })` to help with account/arguments resolution:

```ts
client.methods
    .create({ tokenStandard: 'NonFungible' })
    .accounts({ owner: ownerAddress })
    .resolvers({
        resolveIsNonFungible: async (argumentsInput, accountsInput) => {
            return argumentsInput.tokenStandard === 'NonFungible';
        },
    });
```

## PDA Derivation

### Standalone

```ts
const [address, bump] = await client.pdas.canonical({
    program: programAddress,
    seed: 'idl',
});
```

### Auto-derived in instructions

Accounts with `pdaValueNode` defaults are resolved automatically. Seeds are pulled from other accounts and arguments in the instruction:

```ts
// metadata PDA is auto-derived from program + seed
const ix = await client.methods
    .initialize({ seed: 'idl', data: myData /* ... */ })
    .accounts({ authority, program: programAddress, programData })
    .instruction();
```

Nested/dependent PDAs (where one PDA seed references another PDA) are resolved recursively.

## Arguments

Arguments with `defaultValueStrategy: 'omitted'` (e.g., discriminators) are auto-encoded and should not be provided. Other arguments with a default value, such as `idempotent` in `removeTokenMetadataKey`, may be left out to use their default value.

## Error Handling

All errors are instances of `CodamaError` from `@codama/errors`:

```ts
import { CodamaError, isCodamaError, CODAMA_ERROR__DYNAMIC_CLIENT__ACCOUNT_MISSING } from '@codama/dynamic-client';

try {
    const ix = await client.methods.transferSol({ amount: 100 }).accounts({}).instruction();
} catch (err) {
    if (isCodamaError(err, CODAMA_ERROR__DYNAMIC_CLIENT__ACCOUNT_MISSING)) {
        console.error(`Missing account: ${err.context.accountName}`);
    }
}
```

## CLI

The package includes a CLI for generating TypeScript types from Codama IDL files.

```sh
npx @codama/dynamic-client generate-client-types <codama-idl.json> <output-dir>
```

Example:

```sh
npx @codama/dynamic-client generate-client-types ./idl/codama.json ./generated
```

This reads the IDL file and writes a `*-types.ts` file to the output directory containing strongly-typed interfaces for all instructions, accounts, arguments, PDAs, and the program client.

### `generateClientTypes(idl)`

The same is available as a TypeScript function:

```ts
import { generateClientTypes } from '@codama/dynamic-client';
import type { RootNode } from 'codama';
import { readFileSync, writeFileSync } from 'node:fs';

const idl: RootNode = JSON.parse(readFileSync('./my-program-idl.json', 'utf-8'));
const typesSource = generateClientTypes(idl);
writeFileSync('./generated/my-program-idl-types.ts', typesSource);
```

## Utilities

```ts
import { toAddress, isPublicKeyLike } from '@codama/dynamic-client';

// Convert any AddressInput to Address
const addr = toAddress('11111111111111111111111111111111');
const addr2 = toAddress(new PublicKey('...'));

// Type guard for legacy PublicKey objects
if (isPublicKeyLike(value)) {
    const addr = toAddress(value);
}
```
