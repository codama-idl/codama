# @codama/dynamic-instructions

## 2.0.0-rc.3

### Patch Changes

- Updated dependencies [[`32efce1`](https://github.com/codama-idl/codama/commit/32efce1853db2e4ac7fe670f325332b0e3c562c8)]:
  - codama@2.0.0-rc.2
  - @codama/dynamic-address-resolution@2.0.0-rc.3
  - @codama/errors@2.0.0-rc.2
  - @codama/dynamic-codecs@2.0.0-rc.2
  - @codama/dynamic-parsers@2.0.0-rc.2

## 2.0.0-rc.2

### Patch Changes

- [#1281](https://github.com/codama-idl/codama/pull/1281) [`0824565`](https://github.com/codama-idl/codama/commit/0824565280da1952d87d94b166b94d89fadb9542) Thanks [@mikhd](https://github.com/mikhd)! - Update READMEs. Document how to read account data. They now show when `fetchAccounts` is needed with `readsAccountData`, how `getBatchedFetchAccounts` shares its batches and its cache across resolutions, and how to resolve data default values before `encodeInstructionData`.

- [#1291](https://github.com/codama-idl/codama/pull/1291) [`ec35a78`](https://github.com/codama-idl/codama/commit/ec35a78e0310acc205bf1bcec4f7690d9787773d) Thanks [@Iamsohungrynow](https://github.com/Iamsohungrynow)! - Stop marking the program address as a signer when an optional signer account is left out under the `programId` strategy. `createAccountMetas` gave it the `READONLY_SIGNER` role, so the transaction asked for a signature from the program, e.g. mpl-core's `CreateV1` without an `authority`.
- Updated dependencies [[`0824565`](https://github.com/codama-idl/codama/commit/0824565280da1952d87d94b166b94d89fadb9542)]:
  - @codama/dynamic-address-resolution@2.0.0-rc.2
