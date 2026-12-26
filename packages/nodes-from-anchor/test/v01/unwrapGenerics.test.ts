import { CODAMA_ERROR__ANCHOR__GENERIC_TYPE_MISSING, CodamaError } from '@codama/errors';
import {
    arrayTypeNode,
    fixedCountNode,
    integerTypeNode,
    optionTypeNode,
    prefixedCountNode,
    structFieldTypeNode,
    structTypeNode,
} from '@codama/nodes';
import { expect, test } from 'vitest';

import { IdlV01Field, IdlV01GenericArg, IdlV01TypeDef, IdlV01TypeDefGeneric } from '../../src/v01/idl';
import { extractGenerics, unwrapGenericTypeFromAnchorV01 } from '../../src/v01/unwrapGenerics';

const typeParam = (name: string): IdlV01TypeDefGeneric => ({ kind: 'type', name });
const constParam = (name: string): IdlV01TypeDefGeneric => ({ kind: 'const', name, type: 'usize' });

function genericStruct(name: string, generics: IdlV01TypeDefGeneric[], fields: IdlV01Field[]): IdlV01TypeDef {
    return { generics, name, type: { fields, kind: 'struct' } };
}

function unwrap(name: string, args: IdlV01GenericArg[], types: IdlV01TypeDef[]) {
    const [, generics] = extractGenerics(types);
    return unwrapGenericTypeFromAnchorV01({ defined: { generics: args, name } }, generics);
}

test('it unwraps nested generic types whose parameters share the same name', () => {
    // Given `Outer<T> { inner: Inner<T> }` and `Inner<T> { value: T }`.
    const types = [
        genericStruct(
            'Outer',
            [typeParam('T')],
            [
                {
                    name: 'inner',
                    type: { defined: { generics: [{ kind: 'type', type: { generic: 'T' } }], name: 'Inner' } },
                },
            ],
        ),
        genericStruct('Inner', [typeParam('T')], [{ name: 'value', type: { generic: 'T' } }]),
    ];

    // When we unwrap `Outer<u32>`.
    const node = unwrap('Outer', [{ kind: 'type', type: 'u32' }], types);

    // Then the argument goes through both types.
    expect(node).toEqual(
        structTypeNode([
            structFieldTypeNode({
                identifier: 'inner',
                type: structTypeNode([structFieldTypeNode({ identifier: 'value', type: integerTypeNode('u32') })]),
            }),
        ]),
    );
});

test('it resolves generic arguments in the scope of the surrounding type', () => {
    // Given `Outer<T> { inner: Inner<T, u8> }` and `Inner<K, T> { first: K, second: T }`,
    // such that `T` refers to a different parameter in each type.
    const types = [
        genericStruct(
            'Outer',
            [typeParam('T')],
            [
                {
                    name: 'inner',
                    type: {
                        defined: {
                            generics: [
                                { kind: 'type', type: { generic: 'T' } },
                                { kind: 'type', type: 'u8' },
                            ],
                            name: 'Inner',
                        },
                    },
                },
            ],
        ),
        genericStruct(
            'Inner',
            [typeParam('K'), typeParam('T')],
            [
                { name: 'first', type: { generic: 'K' } },
                { name: 'second', type: { generic: 'T' } },
            ],
        ),
    ];

    // When we unwrap `Outer<u64>`.
    const node = unwrap('Outer', [{ kind: 'type', type: 'u64' }], types);

    // Then `first` uses the `T` of `Outer` rather than the `T` of `Inner`.
    expect(node).toEqual(
        structTypeNode([
            structFieldTypeNode({
                identifier: 'inner',
                type: structTypeNode([
                    structFieldTypeNode({ identifier: 'first', type: integerTypeNode('u64') }),
                    structFieldTypeNode({ identifier: 'second', type: integerTypeNode('u8') }),
                ]),
            }),
        ]),
    );
});

test('it resolves generic parameters nested within generic arguments', () => {
    // Given `Outer<T, N>` using `Inner<T>` with arguments wrapping its own `T` and `N`.
    const inner = (type: IdlV01Field['type']): IdlV01Field['type'] => ({
        defined: { generics: [{ kind: 'type', type }], name: 'Inner' },
    });
    const types = [
        genericStruct(
            'Outer',
            [typeParam('T'), constParam('N')],
            [
                { name: 'option', type: inner({ option: { generic: 'T' } }) },
                { name: 'coption', type: inner({ coption: { generic: 'T' } }) },
                { name: 'vec', type: inner({ vec: { generic: 'T' } }) },
                { name: 'array', type: inner({ array: [{ generic: 'T' }, { generic: 'N' }] }) },
                { name: 'defined', type: inner(inner({ generic: 'T' })) },
            ],
        ),
        genericStruct('Inner', [typeParam('T')], [{ name: 'value', type: { generic: 'T' } }]),
    ];

    // When we unwrap `Outer<u32, 10>`.
    const node = unwrap(
        'Outer',
        [
            { kind: 'type', type: 'u32' },
            { kind: 'const', value: '10' },
        ],
        types,
    );

    // Then every nested parameter is resolved.
    const u32 = integerTypeNode('u32');
    const value = (type: Parameters<typeof structFieldTypeNode>[0]['type']) =>
        structTypeNode([structFieldTypeNode({ identifier: 'value', type })]);
    expect(node).toEqual(
        structTypeNode([
            structFieldTypeNode({
                identifier: 'option',
                type: value(optionTypeNode(u32, { fixed: false, prefix: integerTypeNode('u8') })),
            }),
            structFieldTypeNode({
                identifier: 'coption',
                type: value(optionTypeNode(u32, { fixed: true, prefix: u32 })),
            }),
            structFieldTypeNode({ identifier: 'vec', type: value(arrayTypeNode(u32, prefixedCountNode(u32))) }),
            structFieldTypeNode({ identifier: 'array', type: value(arrayTypeNode(u32, fixedCountNode(10))) }),
            structFieldTypeNode({ identifier: 'defined', type: value(value(u32)) }),
        ]),
    );
});

test.each<[string, IdlV01GenericArg]>([
    // Anchor stores `Inner<N>` as a generic type argument but `Inner<SIZE>` as a const argument.
    ['N', { kind: 'type', type: { generic: 'N' } }],
    ['SIZE', { kind: 'const', value: 'SIZE' }],
])('it resolves the const parameter %s passed through to another generic type', (name, arg) => {
    // Given `Outer<const N> { inner: Inner<N> }` and `Inner<const N> { bytes: [u8; N] }`.
    const types = [
        genericStruct(
            'Outer',
            [constParam(name)],
            [{ name: 'inner', type: { defined: { generics: [arg], name: 'Inner' } } }],
        ),
        genericStruct('Inner', [constParam(name)], [{ name: 'bytes', type: { array: ['u8', { generic: name }] } }]),
    ];

    // When we unwrap `Outer<10>`.
    const node = unwrap('Outer', [{ kind: 'const', value: '10' }], types);

    // Then the array has 10 items.
    expect(node).toEqual(
        structTypeNode([
            structFieldTypeNode({
                identifier: 'inner',
                type: structTypeNode([
                    structFieldTypeNode({
                        identifier: 'bytes',
                        type: arrayTypeNode(integerTypeNode('u8'), fixedCountNode(10)),
                    }),
                ]),
            }),
        ]),
    );
});

test('it throws when a generic argument refers to an unknown parameter', () => {
    const types = [genericStruct('Inner', [typeParam('T')], [{ name: 'value', type: { generic: 'T' } }])];
    expect(() => unwrap('Inner', [{ kind: 'type', type: { generic: 'T' } }], types)).toThrow(
        new CodamaError(CODAMA_ERROR__ANCHOR__GENERIC_TYPE_MISSING, { name: 'T' }),
    );
});
