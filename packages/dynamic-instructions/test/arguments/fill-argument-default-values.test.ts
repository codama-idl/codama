import {
    argumentValueNode,
    booleanTypeNode,
    booleanValueNode,
    bytesTypeNode,
    bytesValueNode,
    definedTypeLinkNode,
    enumValueNode,
    instructionArgumentNode,
    noneValueNode,
    numberTypeNode,
    numberValueNode,
    optionTypeNode,
    publicKeyTypeNode,
    publicKeyValueNode,
    stringTypeNode,
    stringValueNode,
    structFieldValueNode,
    structValueNode,
} from 'codama';
import { describe, expect, test } from 'vitest';

import { fillArgumentDefaultValues } from '../../src/arguments/fill-argument-default-values';

const ADDRESS = '22222222222222222222222222222222222222222222';

describe('fillArgumentDefaultValues', () => {
    test('should fill the default value of arguments that are not provided', () => {
        const filled = fillArgumentDefaultValues([
            instructionArgumentNode({ defaultValue: booleanValueNode(true), name: 'flag', type: booleanTypeNode() }),
            instructionArgumentNode({
                defaultValue: bytesValueNode('base16', 'ff00'),
                name: 'data',
                type: bytesTypeNode(),
            }),
            instructionArgumentNode({
                defaultValue: enumValueNode('direction', 'up'),
                name: 'direction',
                type: definedTypeLinkNode('direction'),
            }),
            instructionArgumentNode({
                defaultValue: noneValueNode(),
                name: 'maybe',
                type: optionTypeNode(numberTypeNode('u8')),
            }),
            instructionArgumentNode({ defaultValue: numberValueNode(3), name: 'index', type: numberTypeNode('u8') }),
            instructionArgumentNode({
                defaultValue: publicKeyValueNode(ADDRESS),
                name: 'key',
                type: publicKeyTypeNode(),
            }),
            instructionArgumentNode({
                defaultValue: stringValueNode('hi'),
                name: 'label',
                type: stringTypeNode('utf8'),
            }),
        ]);

        expect(filled).toEqual({
            data: new Uint8Array([0xff, 0x00]),
            direction: 'up',
            flag: true,
            index: 3,
            key: ADDRESS,
            label: 'hi',
        });
    });

    test('should keep provided values over default values', () => {
        const filled = fillArgumentDefaultValues(
            [
                instructionArgumentNode({
                    defaultValue: numberValueNode(3),
                    name: 'index',
                    type: numberTypeNode('u8'),
                }),
                instructionArgumentNode({
                    defaultValue: numberValueNode(5),
                    name: 'maybe',
                    type: optionTypeNode(numberTypeNode('u8')),
                }),
            ],
            { index: 7, maybe: null },
        );

        expect(filled).toEqual({ index: 7, maybe: null });
    });

    test('should not fill omitted arguments nor default values that cannot be encoded', () => {
        const filled = fillArgumentDefaultValues([
            instructionArgumentNode({
                defaultValue: numberValueNode(1),
                defaultValueStrategy: 'omitted',
                name: 'discriminator',
                type: numberTypeNode('u8'),
            }),
            instructionArgumentNode({
                defaultValue: argumentValueNode('index'),
                name: 'other',
                type: numberTypeNode('u8'),
            }),
            instructionArgumentNode({
                defaultValue: enumValueNode(
                    'action',
                    'move',
                    structValueNode([structFieldValueNode('x', numberValueNode(9))]),
                ),
                name: 'action',
                type: definedTypeLinkNode('action'),
            }),
        ]);

        expect(filled).toEqual({});
    });
});
