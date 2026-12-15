import { camelCase } from '@codama/fragments/casing';
import {
    booleanValueNode,
    BytesTypeNode,
    bytesTypeNode,
    bytesValueNode,
    fixedSizeTransformNode,
    floatValueNode,
    integerTypeNode,
    integerValueNode,
    isNode,
    PluginNode,
    pluginNode,
    publicKeyValueNode,
    sizePrefixTransformNode,
    StringTypeNode,
    stringTypeNode,
    stringValueNode,
    StructFieldTypeNode,
    TypeNode,
    ValueNode,
} from '@codama/nodes';

export function hex(bytes: number[] | Uint8Array): string {
    return Array.from(bytes).reduce((str, byte) => str + byte.toString(16).padStart(2, '0'), '');
}

/** Join the lines of Anchor docs into a single Markdown string, if any. */
export function docsFromAnchor(docs: string[] | undefined): string | undefined {
    return docs && docs.length > 0 ? docs.join('\n') : undefined;
}

/** A fixed-size byte array, e.g. for Anchor's 8-byte discriminators. */
export function fixedSizeBytesTypeNode(size: number): BytesTypeNode {
    return bytesTypeNode({ transforms: [fixedSizeTransformNode(size)] });
}

/** A Borsh string or byte array, prefixed by its `u32` size. */
export function borshSizePrefixedTypeNode(type: 'bytes' | 'string'): BytesTypeNode | StringTypeNode {
    const transforms = [sizePrefixTransformNode(integerTypeNode('u32'))];
    return type === 'string' ? stringTypeNode('utf8', { transforms }) : bytesTypeNode({ transforms });
}

/**
 * Remove the Borsh `u32` size prefix of a string or byte array, if any.
 *
 * Anchor uses unprefixed strings and byte arrays for PDA seeds even though
 * the corresponding arguments are Borsh size-prefixed.
 */
export function removeBorshSizePrefix(type: TypeNode): TypeNode {
    const isBorshSizePrefixed =
        (isNode(type, 'bytesTypeNode') || (isNode(type, 'stringTypeNode') && type.encoding === 'utf8')) &&
        type.transforms?.length === 1 &&
        isNode(type.transforms[0], 'sizePrefixTransformNode') &&
        type.transforms[0].prefix.format === 'u32';
    if (!isBorshSizePrefixed) return type;
    return isNode(type, 'stringTypeNode') ? stringTypeNode('utf8') : bytesTypeNode();
}

function isByteArray(value: unknown): value is number[] {
    return Array.isArray(value) && value.every(n => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 255);
}

/**
 * The canonical spelling of a decimal float string, e.g. `007.50` → `7.5`.
 *
 * Canonicalisation is purely textual so that no precision is lost: the
 * value is not rounded to the float it is parsed into.
 */
function canonicalFloat(valueString: string): string | undefined {
    const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(valueString);
    if (!match) return undefined;
    const [, sign, integer, fraction = ''] = match;
    const integerPart = integer.replace(/^0+(?=\d)/, '');
    const fractionPart = fraction.replace(/0+$/, '');
    return `${sign}${integerPart}${fractionPart ? `.${fractionPart}` : ''}`;
}

/**
 * Legacy Anchor IDLs keep the Rust source of number constants, e.g. `1_000_000` or `- 5`.
 * This removes the separators and spaces of such literals and leaves anything else as it is.
 */
function stripRustNumberFormatting(valueString: string): string {
    const isNumberLiteral = /^-?\s*\d[\d_]*(\.\d[\d_]*)?$/.test(valueString);
    return isNumberLiteral ? valueString.replace(/[\s_]/g, '') : valueString;
}

export function parseConstantValue(valueString: string, type: TypeNode): { type: TypeNode; value: ValueNode } {
    const stringFallback = { type: stringTypeNode('utf8'), value: stringValueNode(valueString) };

    if (isNode(type, 'bytesTypeNode')) {
        const parsed = tryParseJson(valueString);
        if (!isByteArray(parsed)) return stringFallback;
        return { type, value: bytesValueNode('base16', hex(new Uint8Array(parsed))) };
    }

    if (isNode(type, 'integerTypeNode')) {
        // Integers are kept as strings, so 64- and 128-bit values stay lossless.
        const integer = stripRustNumberFormatting(valueString);
        if (!/^-?\d+$/.test(integer)) return stringFallback;
        return { type, value: integerValueNode(BigInt(integer).toString()) };
    }

    if (isNode(type, 'floatTypeNode')) {
        const canonical = canonicalFloat(stripRustNumberFormatting(valueString));
        return canonical === undefined ? stringFallback : { type, value: floatValueNode(canonical) };
    }

    if (isNode(type, 'booleanTypeNode')) {
        if (valueString === 'true') return { type, value: booleanValueNode(true) };
        if (valueString === 'false') return { type, value: booleanValueNode(false) };
        return stringFallback;
    }

    if (isNode(type, 'publicKeyTypeNode')) {
        return { type, value: publicKeyValueNode(valueString) };
    }

    if (isNode(type, 'stringTypeNode')) {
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

/** Defined types of a program, keyed by identifier, used to follow `definedTypeLinkNode`s. */
export type DefinedTypeMap = ReadonlyMap<string, TypeNode>;

/** The result of resolving a field path within struct fields (see `resolveFieldPath`). */
export type FieldPathResolution =
    /** The path was found: `path` holds the matched field identifiers and `type` the type of the last field. */
    | { kind: 'found'; path: string[]; type: TypeNode }
    /** A segment of the path matches no field of the struct it goes through. */
    | { kind: 'missing'; segment: string }
    /** The path goes through a type that is not a struct (or cannot be followed), so it cannot be addressed. */
    | { kind: 'unreachable' };

/**
 * Resolve a field path (e.g. `["params", "seed"]`) within struct fields,
 * following links to the given defined types.
 *
 * Segments are matched against field identifiers using `matches`, which
 * defaults to exact equality. Legacy IDLs, for instance, camelCase field
 * names but keep the Rust casing in seed paths.
 */
export function resolveFieldPath(
    fields: StructFieldTypeNode[],
    path: string[],
    definedTypes: DefinedTypeMap,
    matches: (identifier: string, segment: string) => boolean = (identifier, segment) => identifier === segment,
): FieldPathResolution {
    const [segment, ...rest] = path;
    const field = fields.find(candidate => matches(candidate.identifier, segment));
    if (!field) return { kind: 'missing', segment };
    if (rest.length === 0) return { kind: 'found', path: [field.identifier], type: field.type };
    const struct = resolveDefinedTypeLinks(field.type, definedTypes);
    if (!struct || !isNode(struct, 'structTypeNode')) return { kind: 'unreachable' };
    const resolution = resolveFieldPath(struct.fields ?? [], rest, definedTypes, matches);
    return resolution.kind === 'found' ? { ...resolution, path: [field.identifier, ...resolution.path] } : resolution;
}

/** Whether two identifiers share a camelCase form, e.g. `seed_a` and `seedA`. */
export function haveSameCamelCase(left: string, right: string): boolean {
    return camelCase(left) === camelCase(right);
}

/** A type guard excluding `undefined`, e.g. to narrow arrays with `every`. */
export function isDefined<T>(value: T | undefined): value is T {
    return value !== undefined;
}

function resolveDefinedTypeLinks(type: TypeNode, definedTypes: DefinedTypeMap): TypeNode | undefined {
    const visited = new Set<string>();
    let resolved: TypeNode | undefined = type;
    while (resolved && isNode(resolved, 'definedTypeLinkNode')) {
        // Links to other programs cannot be followed, and cycles cannot be walked.
        if (resolved.program || visited.has(resolved.identifier)) return undefined;
        visited.add(resolved.identifier);
        resolved = definedTypes.get(resolved.identifier);
    }
    return resolved;
}

/**
 * The `anchor.relations` plugin of an instruction account, listing the
 * identifiers of the instruction accounts that must hold its address in
 * their data (i.e. Anchor's `has_one` constraints targeting it).
 */
export function anchorRelationsPluginNode(relations: string[]): PluginNode[] | undefined {
    return relations.length > 0 ? [pluginNode('anchor.relations', relations)] : undefined;
}
