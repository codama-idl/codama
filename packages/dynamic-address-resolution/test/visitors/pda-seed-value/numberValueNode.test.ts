import { CodamaError } from '@codama/errors';
import { numberTypeNode, numberValueNode } from 'codama';
import { describe, expect, test } from 'vitest';

import { makeVisitor } from './pda-seed-value-test-utils';

describe('pda-seed-value: visitNumberValue', () => {
    test('should encode 0 as single byte without a number seed type', async () => {
        const result = await makeVisitor().visitNumberValue(numberValueNode(0));
        expect(result).toEqual(new Uint8Array([0]));
    });

    test('should encode 255 as single byte without a number seed type', async () => {
        const result = await makeVisitor().visitNumberValue(numberValueNode(255));
        expect(result).toEqual(new Uint8Array([255]));
    });

    test('should throw for value > 255 without a number seed type', async () => {
        await expect(makeVisitor().visitNumberValue(numberValueNode(256))).rejects.toThrow(/out of range/);
    });

    test('should throw for negative value without a number seed type', async () => {
        await expect(makeVisitor().visitNumberValue(numberValueNode(-1))).rejects.toThrow(CodamaError);
    });

    test('should throw for non-integer value without a number seed type', async () => {
        await expect(makeVisitor().visitNumberValue(numberValueNode(1.5))).rejects.toThrow(/out of range/);
    });

    test('should throw for large value without a number seed type', async () => {
        await expect(makeVisitor().visitNumberValue(numberValueNode(70000))).rejects.toThrow(/out of range/);
    });

    test('should encode with the declared type of the seed', async () => {
        const result = await makeVisitor({ seedTypeNode: numberTypeNode('u16') }).visitNumberValue(numberValueNode(1));
        expect(result).toEqual(new Uint8Array([1, 0]));
    });

    test('should encode negative values of a signed seed type', async () => {
        const result = await makeVisitor({ seedTypeNode: numberTypeNode('i8') }).visitNumberValue(numberValueNode(-1));
        expect(result).toEqual(new Uint8Array([0xff]));
    });

    test('should throw for a value out of the range of the seed type', async () => {
        await expect(
            makeVisitor({ seedTypeNode: numberTypeNode('u8') }).visitNumberValue(numberValueNode(256)),
        ).rejects.toThrow(/range/);
    });
});
