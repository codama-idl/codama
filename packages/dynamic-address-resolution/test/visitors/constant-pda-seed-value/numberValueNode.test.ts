import { numberTypeNode, numberValueNode } from 'codama';
import { describe, expect, test } from 'vitest';

import { makeConstantVisitor } from './constant-pda-seed-value-test-utils';

describe('constant-pda-seed-value: visitNumberValue', () => {
    test('should encode valid u8 without a number seed type', async () => {
        const result = await makeConstantVisitor().visitNumberValue(numberValueNode(1));
        expect(result).toEqual(new Uint8Array([1]));
    });

    test('should throw for value out of u8 range without a number seed type', async () => {
        await expect(makeConstantVisitor().visitNumberValue(numberValueNode(256))).rejects.toThrow(/out of range/);
    });

    test('should encode with the declared type of the seed', async () => {
        const u64 = makeConstantVisitor({ seedTypeNode: numberTypeNode('u64') });
        expect(await u64.visitNumberValue(numberValueNode(1))).toEqual(new Uint8Array([1, 0, 0, 0, 0, 0, 0, 0]));
        const u32 = makeConstantVisitor({ seedTypeNode: numberTypeNode('u32') });
        expect(await u32.visitNumberValue(numberValueNode(70000))).toEqual(new Uint8Array([0x70, 0x11, 0x01, 0x00]));
    });
});
