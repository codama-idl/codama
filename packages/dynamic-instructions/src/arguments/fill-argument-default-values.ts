import { type ArgumentsInput, hasEncodableDefaultValue } from '@codama/dynamic-address-resolution';
import { CODAMA_ERROR__UNRECOGNIZED_BYTES_ENCODING, CodamaError } from '@codama/errors';
import { getBase16Encoder, getBase58Encoder, getBase64Encoder, getUtf8Encoder } from '@solana/codecs';
import { type BytesEncoding, type InstructionArgumentNode, isNode } from 'codama';

import { isOmittedArgument } from './shared';

/**
 * Fills in the default value of arguments that are not provided, so that accounts
 * are resolved with the same argument values as the ones encoded in the data.
 */
export function fillArgumentDefaultValues<TArgs extends ArgumentsInput = ArgumentsInput>(
    ixArgumentNodes: InstructionArgumentNode[],
    argumentsInput?: TArgs,
): TArgs {
    const filledArgumentsInput: Record<string, unknown> = { ...argumentsInput };
    for (const argumentNode of ixArgumentNodes) {
        if (filledArgumentsInput[argumentNode.name] !== undefined) continue;
        if (isOmittedArgument(argumentNode) || !hasEncodableDefaultValue(argumentNode)) continue;
        // Arguments defaulting to `none` stay missing, which accounts already treat as `none`.
        if (isNode(argumentNode.defaultValue, 'noneValueNode')) continue;
        filledArgumentsInput[argumentNode.name] = getDefaultValueInput(argumentNode.defaultValue);
    }
    return filledArgumentsInput as TArgs;
}

function getDefaultValueInput(node: InstructionArgumentNode['defaultValue']): unknown {
    if (isNode(node, 'booleanValueNode')) return node.boolean;
    if (isNode(node, 'bytesValueNode')) return Uint8Array.from(getBytesEncoder(node.encoding).encode(node.data));
    if (isNode(node, 'enumValueNode')) return node.variant;
    if (isNode(node, 'numberValueNode')) return node.number;
    if (isNode(node, 'publicKeyValueNode')) return node.publicKey;
    if (isNode(node, 'stringValueNode')) return node.string;
    return undefined;
}

function getBytesEncoder(encoding: BytesEncoding) {
    switch (encoding) {
        case 'base16':
            return getBase16Encoder();
        case 'base58':
            return getBase58Encoder();
        case 'base64':
            return getBase64Encoder();
        case 'utf8':
            return getUtf8Encoder();
        default:
            throw new CodamaError(CODAMA_ERROR__UNRECOGNIZED_BYTES_ENCODING, { encoding: encoding satisfies never });
    }
}
