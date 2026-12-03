import {
    booleanValueNode,
    bytesValueNode,
    isNode,
    numberValueNode,
    publicKeyValueNode,
    stringTypeNode,
    stringValueNode,
    TypeNode,
    ValueNode,
} from '@codama/nodes';

export function hex(bytes: number[] | Uint8Array): string {
    return Array.from(bytes).reduce((str, byte) => str + byte.toString(16).padStart(2, '0'), '');
}

function isByteArray(value: unknown): value is number[] {
    return Array.isArray(value) && value.every(n => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 255);
}

export function parseConstantValue(valueString: string, type: TypeNode): { type: TypeNode; value: ValueNode } {
    if (isNode(type, 'bytesTypeNode')) {
        const parsed = tryParseJson(valueString);
        if (!isByteArray(parsed)) return { type: stringTypeNode('utf8'), value: stringValueNode(valueString) };
        return { type, value: bytesValueNode('base16', hex(new Uint8Array(parsed))) };
    }

    if (isNode(type, 'numberTypeNode')) {
        const isFloat = type.format === 'f32' || type.format === 'f64';
        const numberRegex = isFloat ? /^-?\d+(\.\d+)?$/ : /^-?\d+$/;
        if (numberRegex.test(valueString)) {
            return { type, value: numberValueNode(Number(valueString)) };
        }
        return { type: stringTypeNode('utf8'), value: stringValueNode(valueString) };
    }

    if (isNode(type, 'booleanTypeNode')) {
        if (valueString === 'true') return { type, value: booleanValueNode(true) };
        if (valueString === 'false') return { type, value: booleanValueNode(false) };
        return { type: stringTypeNode('utf8'), value: stringValueNode(valueString) };
    }

    if (isNode(type, 'publicKeyTypeNode')) {
        return { type, value: publicKeyValueNode(valueString) };
    }

    if (isNode(type, 'stringTypeNode') || (isNode(type, 'sizePrefixTypeNode') && isNode(type.type, 'stringTypeNode'))) {
        // Anchor keeps the quotes of string constants, e.g. `"seed"`, since it stores the
        // `Debug` output of the value, or its Rust source in legacy IDLs. Rust escapes that
        // are not valid JSON, e.g. `\u{1F600}` or `\0`, and raw strings keep their quotes.
        const parsed = tryParseJson(valueString);
        return { type, value: stringValueNode(typeof parsed === 'string' ? parsed : valueString) };
    }

    return { type, value: stringValueNode(valueString) };
}

/** The parsed JSON value of the given string, or `undefined` if it is not valid JSON. */
function tryParseJson(valueString: string): unknown {
    try {
        return JSON.parse(valueString);
    } catch {
        // Not JSON: callers fall back to the raw string.
        return undefined;
    }
}
