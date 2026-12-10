# @codama/dynamic-instructions

## 1.0.1

### Patch Changes

- [#1301](https://github.com/codama-idl/codama/pull/1301) [`574bfdb`](https://github.com/codama-idl/codama/commit/574bfdb124a766c9f39b3f37dc2e03f771ce9a79) Thanks [@lorisleiva](https://github.com/lorisleiva)! - Stop marking the program address as a signer when an optional signer account is left out under the `programId` strategy. `createAccountMeta` gave it the `READONLY_SIGNER` role, so the transaction asked for a signature from the program, e.g. mpl-core's `CreateV1` without an `authority`.
- Updated dependencies [[`1656303`](https://github.com/codama-idl/codama/commit/1656303e2d291f6b2fc7e79cfeefd4fe1e057543)]:
  - codama@1.11.1
  - @codama/dynamic-address-resolution@1.0.1
  - @codama/errors@1.11.1
  - @codama/dynamic-codecs@1.3.1
  - @codama/dynamic-parsers@1.4.3
