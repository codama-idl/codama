import { CODAMA_ERROR__ANCHOR__GENERIC_TYPE_MISSING, CodamaError } from '@codama/errors';
import { TypeNode } from '@codama/nodes';

import {
    IdlV01GenericArg,
    IdlV01GenericArgConst,
    IdlV01GenericArgType,
    IdlV01Type,
    IdlV01TypeDef,
    IdlV01TypeDefGenericConst,
    IdlV01TypeDefGenericType,
    IdlV01TypeDefined,
} from './idl';
import { typeNodeFromAnchorV01 } from './typeNodes';

export type GenericsV01 = {
    constArgs: Record<string, IdlV01GenericArgConst & IdlV01TypeDefGenericConst>;
    typeArgs: Record<string, IdlV01GenericArgType & IdlV01TypeDefGenericType>;
    types: Record<string, IdlV01TypeDef & Required<Pick<IdlV01TypeDef, 'generics'>>>;
};

export function extractGenerics(types: IdlV01TypeDef[]): [IdlV01TypeDef[], GenericsV01] {
    const [nonGenericTypes, genericTypes] = types.reduce(
        (acc, type) => {
            acc['generics' in type ? 1 : 0].push(type);
            return acc;
        },
        [[], []] as [IdlV01TypeDef[], IdlV01TypeDef[]],
    );

    const generics = {
        constArgs: {},
        typeArgs: {},
        types: Object.fromEntries(genericTypes.map(type => [type.name, type])),
    } as GenericsV01;

    return [nonGenericTypes, generics];
}

export function unwrapGenericTypeFromAnchorV01(type: IdlV01TypeDefined, generics: GenericsV01): TypeNode {
    const genericType = generics.types[type.defined.name];
    if (!genericType) {
        throw new CodamaError(CODAMA_ERROR__ANCHOR__GENERIC_TYPE_MISSING, { name: type.defined.name });
    }

    const constArgs: GenericsV01['constArgs'] = {};
    const typeArgs: GenericsV01['typeArgs'] = {};

    const genericDefinitions = genericType.generics ?? [];
    const genericArgs = type.defined.generics ?? [];
    genericDefinitions.forEach((genericDefinition, index) => {
        const genericArg = genericArgs[index] && resolveGenericArg(genericArgs[index], generics);
        if (genericDefinition.kind === 'const') {
            constArgs[genericDefinition.name] = genericArg as IdlV01GenericArgConst & IdlV01TypeDefGenericConst;
        } else {
            typeArgs[genericDefinition.name] = genericArg as IdlV01GenericArgType & IdlV01TypeDefGenericType;
        }
    });

    return typeNodeFromAnchorV01(genericType.type, { ...generics, constArgs, typeArgs });
}

/**
 * Resolve a generic argument within the scope it is written in, by replacing the
 * parameters of the surrounding generic type with the arguments given for them.
 *
 * When a const parameter is passed through to another type, Anchor stores its name
 * as a const argument or, for single-letter names, as a generic type argument.
 */
function resolveGenericArg(arg: IdlV01GenericArg, generics: GenericsV01): IdlV01GenericArg {
    if (arg.kind === 'const') return generics.constArgs[arg.value] ?? arg;
    if (typeof arg.type === 'object' && 'generic' in arg.type && generics.constArgs[arg.type.generic]) {
        return generics.constArgs[arg.type.generic];
    }
    return { kind: 'type', type: resolveGenericType(arg.type, generics) };
}

function resolveGenericType(type: IdlV01Type, generics: GenericsV01): IdlV01Type {
    if (typeof type !== 'object') return type;
    if ('generic' in type) {
        const typeArg = generics.typeArgs[type.generic];
        if (!typeArg) {
            throw new CodamaError(CODAMA_ERROR__ANCHOR__GENERIC_TYPE_MISSING, { name: type.generic });
        }
        return typeArg.type;
    }
    if ('option' in type) return { option: resolveGenericType(type.option, generics) };
    if ('coption' in type) return { coption: resolveGenericType(type.coption, generics) };
    if ('vec' in type) return { vec: resolveGenericType(type.vec, generics) };
    if ('array' in type) {
        const [item, size] = type.array;
        const resolvedSize = typeof size === 'number' ? size : parseInt(generics.constArgs[size.generic].value);
        return { array: [resolveGenericType(item, generics), resolvedSize] };
    }
    if ('defined' in type && type.defined.generics) {
        const args = type.defined.generics.map(arg => resolveGenericArg(arg, generics));
        return { defined: { ...type.defined, generics: args } };
    }
    return type;
}
