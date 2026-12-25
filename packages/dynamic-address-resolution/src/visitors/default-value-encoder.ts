import type { ReadonlyUint8Array } from '@solana/codecs';
import { isNode, pascalCase } from 'codama';
import type { InstructionArgumentNode, Visitor } from 'codama';
import type {
    BooleanValueNode,
    BytesValueNode,
    EnumValueNode,
    NumberValueNode,
    PublicKeyValueNode,
    StringValueNode,
} from 'codama';

export const DEFAULT_VALUE_ENCODER_SUPPORTED_NODE_KINDS = [
    'booleanValueNode',
    'bytesValueNode',
    'enumValueNode',
    'noneValueNode',
    'numberValueNode',
    'publicKeyValueNode',
    'stringValueNode',
] as const;

type DefaultValueEncoderSupportedNodeKind = (typeof DEFAULT_VALUE_ENCODER_SUPPORTED_NODE_KINDS)[number];

/**
 * Whether the default value of the argument can be encoded in its place when it is not provided,
 * e.g. `booleanValueNode(false)` for the `idempotent` argument of `removeTokenMetadataKey`.
 * Enum variants carrying data are excluded since only their discriminator would be encoded.
 */
export function hasEncodableDefaultValue(argument: InstructionArgumentNode): boolean {
    if (isNode(argument.defaultValue, 'enumValueNode')) return !argument.defaultValue.value;
    return isNode(argument.defaultValue, [...DEFAULT_VALUE_ENCODER_SUPPORTED_NODE_KINDS]);
}

/**
 * Visitor for encoding default (omitted) values for instruction arguments.
 *
 * Today, Anchor/Codama primarily uses omitted defaults for discriminators
 * (`bytesValueNode`), but this visitor is intentionally extensible as we
 * expand node coverage over time.
 */
export function createDefaultValueEncoderVisitor(codec: {
    encode: (value: unknown) => ReadonlyUint8Array;
}): Visitor<ReadonlyUint8Array, DefaultValueEncoderSupportedNodeKind> {
    return {
        visitBooleanValue: (node: BooleanValueNode) => codec.encode(node.boolean),
        visitBytesValue: (node: BytesValueNode) => codec.encode([node.encoding, node.data]),
        visitEnumValue: (node: EnumValueNode) => codec.encode({ __kind: pascalCase(node.variant) }),
        visitNoneValue: () => codec.encode(null),
        visitNumberValue: (node: NumberValueNode) => codec.encode(node.number),
        visitPublicKeyValue: (node: PublicKeyValueNode) => codec.encode(node.publicKey),
        visitStringValue: (node: StringValueNode) => codec.encode(node.string),
    };
}
