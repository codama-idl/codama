import { address, getProgramDerivedAddress } from '@solana/addresses';
import {
    argumentValueNode,
    booleanTypeNode,
    booleanValueNode,
    bytesTypeNode,
    bytesValueNode,
    conditionalValueNode,
    definedTypeLinkNode,
    definedTypeNode,
    enumEmptyVariantTypeNode,
    enumTypeNode,
    enumValueNode,
    instructionAccountNode,
    instructionArgumentNode,
    instructionNode,
    noneValueNode,
    numberTypeNode,
    numberValueNode,
    optionTypeNode,
    pdaNode,
    pdaSeedValueNode,
    pdaValueNode,
    programNode,
    publicKeyValueNode,
    rootNode,
    sizePrefixTypeNode,
    variablePdaSeedNode,
} from 'codama';
import { describe, expect, test } from 'vitest';

import { encodeInstructionArguments } from '../src/arguments/encode-instruction-arguments';
import { createInstructionsBuilder } from '../src/instructions-builder';

const PROGRAM_KEY = '11111111111111111111111111111111';
const ADDR_TRUE = '22222222222222222222222222222222222222222222';
const ADDR_FALSE = '33333333333333333333333333333333333333333333';

describe('createInstructionsBuilder: arguments with default values', () => {
    test('should resolve accounts with the default value of arguments that are not provided', async () => {
        const ix = instructionNode({
            accounts: [
                instructionAccountNode({
                    defaultValue: pdaValueNode(
                        pdaNode({ name: 'config', seeds: [variablePdaSeedNode('index', numberTypeNode('u8'))] }),
                        [pdaSeedValueNode('index', argumentValueNode('index'))],
                    ),
                    isSigner: false,
                    isWritable: false,
                    name: 'config',
                }),
                instructionAccountNode({
                    defaultValue: conditionalValueNode({
                        condition: argumentValueNode('flag'),
                        ifFalse: publicKeyValueNode(ADDR_FALSE),
                        ifTrue: publicKeyValueNode(ADDR_TRUE),
                    }),
                    isSigner: false,
                    isWritable: false,
                    name: 'target',
                }),
            ],
            arguments: [
                instructionArgumentNode({
                    defaultValue: numberValueNode(3),
                    name: 'index',
                    type: numberTypeNode('u8'),
                }),
                instructionArgumentNode({
                    defaultValue: booleanValueNode(true),
                    name: 'flag',
                    type: booleanTypeNode(),
                }),
            ],
            name: 'configure',
        });
        const root = rootNode(programNode({ instructions: [ix], name: 'test', publicKey: PROGRAM_KEY }));

        const instruction = await createInstructionsBuilder(root, ix)({}, {});

        const [config] = await getProgramDerivedAddress({
            programAddress: address(PROGRAM_KEY),
            seeds: [new Uint8Array([3])],
        });
        expect(instruction.data).toEqual(new Uint8Array([3, 1]));
        expect(instruction.accounts?.map(account => account.address)).toEqual([config, ADDR_TRUE]);
    });

    test('should leave arguments defaulting to none missing when resolving accounts', async () => {
        const ix = instructionNode({
            accounts: [
                instructionAccountNode({
                    defaultValue: conditionalValueNode({
                        condition: argumentValueNode('maybeIndex'),
                        ifFalse: publicKeyValueNode(ADDR_FALSE),
                        ifTrue: publicKeyValueNode(ADDR_TRUE),
                        value: numberValueNode(1),
                    }),
                    isSigner: false,
                    isWritable: false,
                    name: 'target',
                }),
            ],
            arguments: [
                instructionArgumentNode({
                    defaultValue: noneValueNode(),
                    name: 'maybeIndex',
                    type: optionTypeNode(numberTypeNode('u8')),
                }),
            ],
            name: 'configure',
        });
        const root = rootNode(programNode({ instructions: [ix], name: 'test', publicKey: PROGRAM_KEY }));

        const instruction = await createInstructionsBuilder(root, ix)({}, {});

        expect(instruction.data).toEqual(new Uint8Array([0]));
        expect(instruction.accounts?.map(account => account.address)).toEqual([ADDR_FALSE]);
    });

    test('should encode default values as encodeInstructionArguments does', async () => {
        const ix = instructionNode({
            arguments: [
                instructionArgumentNode({
                    defaultValue: bytesValueNode('base16', 'ff00'),
                    name: 'data',
                    type: sizePrefixTypeNode(bytesTypeNode(), numberTypeNode('u8')),
                }),
                instructionArgumentNode({
                    defaultValue: enumValueNode('direction', 'down'),
                    name: 'direction',
                    type: definedTypeLinkNode('direction'),
                }),
            ],
            name: 'move',
        });
        const root = rootNode(
            programNode({
                definedTypes: [
                    definedTypeNode({
                        name: 'direction',
                        type: enumTypeNode([enumEmptyVariantTypeNode('up'), enumEmptyVariantTypeNode('down')]),
                    }),
                ],
                instructions: [ix],
                name: 'test',
                publicKey: PROGRAM_KEY,
            }),
        );

        const instruction = await createInstructionsBuilder(root, ix)({}, {});

        expect(instruction.data).toEqual(new Uint8Array([2, 0xff, 0x00, 1]));
        expect(instruction.data).toEqual(encodeInstructionArguments(root, ix, {}));
    });
});
