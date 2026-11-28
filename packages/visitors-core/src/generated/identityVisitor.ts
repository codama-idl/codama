import {
    accountBumpValueNode,
    accountDataValueNode,
    accountLinkNode,
    accountNode,
    accountValueNode,
    amountNumberDisplayNode,
    arrayTypeNode,
    arrayValueNode,
    assertIsNode,
    booleanTypeNode,
    booleanValueNode,
    bytesTypeNode,
    bytesValueNode,
    conditionalValueNode,
    constantDiscriminatorNode,
    constantNode,
    constantPdaSeedNode,
    constantValueNode,
    COUNT_NODE_KINDS,
    dataValueNode,
    dateTimeTypeNode,
    definedTypeLinkNode,
    definedTypeNode,
    DISCRIMINATOR_NODE_KINDS,
    durationTypeNode,
    enumTypeNode,
    enumValueNode,
    enumVariantDisplayNode,
    enumVariantTypeNode,
    errorNode,
    eventNode,
    fieldDiscriminatorNode,
    fixedCountNode,
    fixedPointTypeNode,
    fixedSizeTransformNode,
    floatTypeNode,
    floatValueNode,
    hiddenPrefixTransformNode,
    hiddenSuffixTransformNode,
    identityValueNode,
    injectedValueNode,
    INSTRUCTION_INPUT_VALUE_NODE_KINDS,
    instructionAccountDisplayNode,
    instructionAccountLinkNode,
    instructionAccountNode,
    instructionByteDeltaNode,
    instructionDisplayNode,
    instructionLinkNode,
    instructionNode,
    instructionRemainingAccountsNode,
    instructionStatusNode,
    integerTypeNode,
    integerValueNode,
    mapEntryValueNode,
    mapTypeNode,
    mapValueNode,
    type Node,
    type NodeKind,
    noneValueNode,
    optionTypeNode,
    payerValueNode,
    PDA_SEED_NODE_KINDS,
    pdaLinkNode,
    pdaNode,
    pdaSeedValueNode,
    pdaValueNode,
    pluginNode,
    postOffsetTransformNode,
    prefixedCountNode,
    preOffsetTransformNode,
    programIdValueNode,
    programLinkNode,
    programNode,
    providedNode,
    publicKeyTypeNode,
    publicKeyValueNode,
    REGISTERED_NODE_KINDS,
    remainderCountNode,
    remainderOptionTypeNode,
    removeNullAndAssertIsNodeFilter,
    rootNode,
    sentinelCountNode,
    sentinelTransformNode,
    setTypeNode,
    setValueNode,
    sizeDiscriminatorNode,
    sizePrefixTransformNode,
    someValueNode,
    stringDisplayNode,
    stringTypeNode,
    stringValueNode,
    structFieldDisplayNode,
    structFieldTypeNode,
    structFieldValueNode,
    structTypeNode,
    structValueNode,
    textNode,
    TRANSFORM_NODE_KINDS,
    tupleTypeNode,
    tupleValueNode,
    TYPE_NODE_KINDS,
    unitNumberDisplayNode,
    VALUE_NODE_KINDS,
    valueLabelDisplayNode,
    variablePdaSeedNode,
    zeroableOptionTypeNode,
} from '@codama/nodes';

import { staticVisitor } from '../staticVisitor';
import { visit as baseVisit, type Visitor } from '../visitor';

/**
 * Identity visitor: rebuilds the tree node-by-node so callers can
 * intercept individual nodes via override hooks while leaving the
 * rest untouched. Returns `null` to drop a node (and its parents
 * that required it).
 */
export function identityVisitor<TNodeKind extends NodeKind = NodeKind>(
    options: { keys?: TNodeKind[] } = {},
): Visitor<Node | null, TNodeKind> {
    const keys: NodeKind[] = options.keys ?? (REGISTERED_NODE_KINDS as TNodeKind[]);
    const visitor = staticVisitor(node => Object.freeze({ ...node }), { keys }) as Visitor<Node | null>;
    const visit =
        (v: Visitor<Node | null>) =>
        (node: Node): Node | null =>
            keys.includes(node.kind) ? baseVisit(node, v) : Object.freeze({ ...node });

    if (keys.includes('arrayTypeNode')) {
        visitor.visitArrayType = function visitArrayType(node) {
            const item = visit(this)(node.item);
            if (item === null) return null;
            assertIsNode(item, TYPE_NODE_KINDS);
            const count = visit(this)(node.count);
            if (count === null) return null;
            assertIsNode(count, COUNT_NODE_KINDS);
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return arrayTypeNode(item, count, { ...node, transforms, plugins });
        };
    }

    if (keys.includes('booleanTypeNode')) {
        visitor.visitBooleanType = function visitBooleanType(node) {
            const size = visit(this)(node.size);
            if (size === null) return null;
            assertIsNode(size, 'integerTypeNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return booleanTypeNode({ ...node, size, transforms, plugins });
        };
    }

    if (keys.includes('bytesTypeNode')) {
        visitor.visitBytesType = function visitBytesType(node) {
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return bytesTypeNode({ ...node, transforms, plugins });
        };
    }

    if (keys.includes('dateTimeTypeNode')) {
        visitor.visitDateTimeType = function visitDateTimeType(node) {
            const number = visit(this)(node.number);
            if (number === null) return null;
            assertIsNode(number, 'integerTypeNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return dateTimeTypeNode(number, { ...node, transforms, plugins });
        };
    }

    if (keys.includes('durationTypeNode')) {
        visitor.visitDurationType = function visitDurationType(node) {
            const number = visit(this)(node.number);
            if (number === null) return null;
            assertIsNode(number, 'integerTypeNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return durationTypeNode(number, { ...node, transforms, plugins });
        };
    }

    if (keys.includes('enumTypeNode')) {
        visitor.visitEnumType = function visitEnumType(node) {
            const variants = (node.variants ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('enumVariantTypeNode'));
            const size = visit(this)(node.size);
            if (size === null) return null;
            assertIsNode(size, 'integerTypeNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return enumTypeNode(variants, { ...node, size, transforms, plugins });
        };
    }

    if (keys.includes('enumVariantTypeNode')) {
        visitor.visitEnumVariantType = function visitEnumVariantType(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const data = node.data ? (visit(this)(node.data) ?? undefined) : undefined;
            if (data) assertIsNode(data, TYPE_NODE_KINDS);
            const display = node.display ? (visit(this)(node.display) ?? undefined) : undefined;
            if (display) assertIsNode(display, 'enumVariantDisplayNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return enumVariantTypeNode(node.identifier, { ...node, docs, data, display, plugins });
        };
    }

    if (keys.includes('fixedPointTypeNode')) {
        visitor.visitFixedPointType = function visitFixedPointType(node) {
            const number = visit(this)(node.number);
            if (number === null) return null;
            assertIsNode(number, 'integerTypeNode');
            const display = node.display ? (visit(this)(node.display) ?? undefined) : undefined;
            if (display) assertIsNode(display, 'unitNumberDisplayNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return fixedPointTypeNode(number, { ...node, display, transforms, plugins });
        };
    }

    if (keys.includes('floatTypeNode')) {
        visitor.visitFloatType = function visitFloatType(node) {
            const display = node.display ? (visit(this)(node.display) ?? undefined) : undefined;
            if (display) assertIsNode(display, 'unitNumberDisplayNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return floatTypeNode(node.format, { ...node, display, transforms, plugins });
        };
    }

    if (keys.includes('integerTypeNode')) {
        visitor.visitIntegerType = function visitIntegerType(node) {
            const display = node.display ? (visit(this)(node.display) ?? undefined) : undefined;
            if (display) assertIsNode(display, ['amountNumberDisplayNode', 'unitNumberDisplayNode']);
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return integerTypeNode(node.format, { ...node, display, transforms, plugins });
        };
    }

    if (keys.includes('mapTypeNode')) {
        visitor.visitMapType = function visitMapType(node) {
            const key = visit(this)(node.key);
            if (key === null) return null;
            assertIsNode(key, TYPE_NODE_KINDS);
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, TYPE_NODE_KINDS);
            const count = visit(this)(node.count);
            if (count === null) return null;
            assertIsNode(count, COUNT_NODE_KINDS);
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return mapTypeNode(key, value, count, { ...node, transforms, plugins });
        };
    }

    if (keys.includes('optionTypeNode')) {
        visitor.visitOptionType = function visitOptionType(node) {
            const item = visit(this)(node.item);
            if (item === null) return null;
            assertIsNode(item, TYPE_NODE_KINDS);
            const prefix = visit(this)(node.prefix);
            if (prefix === null) return null;
            assertIsNode(prefix, 'integerTypeNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return optionTypeNode(item, { ...node, prefix, transforms, plugins });
        };
    }

    if (keys.includes('publicKeyTypeNode')) {
        visitor.visitPublicKeyType = function visitPublicKeyType(node) {
            const accountLink = node.accountLink ? (visit(this)(node.accountLink) ?? undefined) : undefined;
            if (accountLink) assertIsNode(accountLink, 'accountLinkNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return publicKeyTypeNode({ ...node, accountLink, transforms, plugins });
        };
    }

    if (keys.includes('remainderOptionTypeNode')) {
        visitor.visitRemainderOptionType = function visitRemainderOptionType(node) {
            const item = visit(this)(node.item);
            if (item === null) return null;
            assertIsNode(item, TYPE_NODE_KINDS);
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return remainderOptionTypeNode(item, { ...node, transforms, plugins });
        };
    }

    if (keys.includes('setTypeNode')) {
        visitor.visitSetType = function visitSetType(node) {
            const item = visit(this)(node.item);
            if (item === null) return null;
            assertIsNode(item, TYPE_NODE_KINDS);
            const count = visit(this)(node.count);
            if (count === null) return null;
            assertIsNode(count, COUNT_NODE_KINDS);
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return setTypeNode(item, count, { ...node, transforms, plugins });
        };
    }

    if (keys.includes('stringTypeNode')) {
        visitor.visitStringType = function visitStringType(node) {
            const display = node.display ? (visit(this)(node.display) ?? undefined) : undefined;
            if (display) assertIsNode(display, 'stringDisplayNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return stringTypeNode(node.encoding, { ...node, display, transforms, plugins });
        };
    }

    if (keys.includes('structFieldTypeNode')) {
        visitor.visitStructFieldType = function visitStructFieldType(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const type = visit(this)(node.type);
            if (type === null) return null;
            assertIsNode(type, TYPE_NODE_KINDS);
            const defaultValue = node.defaultValue ? (visit(this)(node.defaultValue) ?? undefined) : undefined;
            if (defaultValue) assertIsNode(defaultValue, VALUE_NODE_KINDS);
            const display = node.display ? (visit(this)(node.display) ?? undefined) : undefined;
            if (display) assertIsNode(display, 'structFieldDisplayNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return structFieldTypeNode({ ...node, docs, type, defaultValue, display, plugins });
        };
    }

    if (keys.includes('structTypeNode')) {
        visitor.visitStructType = function visitStructType(node) {
            const fields = (node.fields ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('structFieldTypeNode'));
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return structTypeNode(fields, { ...node, transforms, plugins });
        };
    }

    if (keys.includes('tupleTypeNode')) {
        visitor.visitTupleType = function visitTupleType(node) {
            const items = (node.items ?? []).map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TYPE_NODE_KINDS));
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return tupleTypeNode(items, { ...node, transforms, plugins });
        };
    }

    if (keys.includes('zeroableOptionTypeNode')) {
        visitor.visitZeroableOptionType = function visitZeroableOptionType(node) {
            const item = visit(this)(node.item);
            if (item === null) return null;
            assertIsNode(item, TYPE_NODE_KINDS);
            const zeroValue = node.zeroValue ? (visit(this)(node.zeroValue) ?? undefined) : undefined;
            if (zeroValue) assertIsNode(zeroValue, 'constantValueNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return zeroableOptionTypeNode(item, { ...node, zeroValue, transforms, plugins });
        };
    }

    if (keys.includes('fixedSizeTransformNode')) {
        visitor.visitFixedSizeTransform = function visitFixedSizeTransform(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return fixedSizeTransformNode(node.size, { ...node, plugins });
        };
    }

    if (keys.includes('hiddenPrefixTransformNode')) {
        visitor.visitHiddenPrefixTransform = function visitHiddenPrefixTransform(node) {
            const prefix = (node.prefix ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('constantValueNode'));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return hiddenPrefixTransformNode(prefix, { ...node, plugins });
        };
    }

    if (keys.includes('hiddenSuffixTransformNode')) {
        visitor.visitHiddenSuffixTransform = function visitHiddenSuffixTransform(node) {
            const suffix = (node.suffix ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('constantValueNode'));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return hiddenSuffixTransformNode(suffix, { ...node, plugins });
        };
    }

    if (keys.includes('postOffsetTransformNode')) {
        visitor.visitPostOffsetTransform = function visitPostOffsetTransform(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return postOffsetTransformNode(node.offset, { ...node, plugins });
        };
    }

    if (keys.includes('preOffsetTransformNode')) {
        visitor.visitPreOffsetTransform = function visitPreOffsetTransform(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return preOffsetTransformNode(node.offset, { ...node, plugins });
        };
    }

    if (keys.includes('sentinelTransformNode')) {
        visitor.visitSentinelTransform = function visitSentinelTransform(node) {
            const sentinel = visit(this)(node.sentinel);
            if (sentinel === null) return null;
            assertIsNode(sentinel, 'constantValueNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return sentinelTransformNode(sentinel, { ...node, plugins });
        };
    }

    if (keys.includes('sizePrefixTransformNode')) {
        visitor.visitSizePrefixTransform = function visitSizePrefixTransform(node) {
            const prefix = visit(this)(node.prefix);
            if (prefix === null) return null;
            assertIsNode(prefix, 'integerTypeNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return sizePrefixTransformNode(prefix, { ...node, plugins });
        };
    }

    if (keys.includes('arrayValueNode')) {
        visitor.visitArrayValue = function visitArrayValue(node) {
            const items = (node.items ?? []).map(visit(this)).filter(removeNullAndAssertIsNodeFilter(VALUE_NODE_KINDS));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return arrayValueNode(items, { ...node, plugins });
        };
    }

    if (keys.includes('booleanValueNode')) {
        visitor.visitBooleanValue = function visitBooleanValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return booleanValueNode(node.boolean, { ...node, plugins });
        };
    }

    if (keys.includes('bytesValueNode')) {
        visitor.visitBytesValue = function visitBytesValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return bytesValueNode(node.encoding, node.data, { ...node, plugins });
        };
    }

    if (keys.includes('constantValueNode')) {
        visitor.visitConstantValue = function visitConstantValue(node) {
            const type = visit(this)(node.type);
            if (type === null) return null;
            assertIsNode(type, TYPE_NODE_KINDS);
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, VALUE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return constantValueNode(type, value, { ...node, plugins });
        };
    }

    if (keys.includes('enumValueNode')) {
        visitor.visitEnumValue = function visitEnumValue(node) {
            const enumLink = visit(this)(node.enum);
            if (enumLink === null) return null;
            assertIsNode(enumLink, 'definedTypeLinkNode');
            const value = node.value ? (visit(this)(node.value) ?? undefined) : undefined;
            if (value) assertIsNode(value, VALUE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return enumValueNode(enumLink, node.variant, { ...node, value, plugins });
        };
    }

    if (keys.includes('floatValueNode')) {
        visitor.visitFloatValue = function visitFloatValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return floatValueNode(node.value, { ...node, plugins });
        };
    }

    if (keys.includes('injectedValueNode')) {
        visitor.visitInjectedValue = function visitInjectedValue(node) {
            const fallback = node.fallback ? (visit(this)(node.fallback) ?? undefined) : undefined;
            if (fallback) assertIsNode(fallback, VALUE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return injectedValueNode({ ...node, fallback, plugins });
        };
    }

    if (keys.includes('integerValueNode')) {
        visitor.visitIntegerValue = function visitIntegerValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return integerValueNode(node.value, { ...node, plugins });
        };
    }

    if (keys.includes('mapEntryValueNode')) {
        visitor.visitMapEntryValue = function visitMapEntryValue(node) {
            const key = visit(this)(node.key);
            if (key === null) return null;
            assertIsNode(key, VALUE_NODE_KINDS);
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, VALUE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return mapEntryValueNode(key, value, { ...node, plugins });
        };
    }

    if (keys.includes('mapValueNode')) {
        visitor.visitMapValue = function visitMapValue(node) {
            const entries = (node.entries ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('mapEntryValueNode'));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return mapValueNode(entries, { ...node, plugins });
        };
    }

    if (keys.includes('noneValueNode')) {
        visitor.visitNoneValue = function visitNoneValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return noneValueNode({ ...node, plugins });
        };
    }

    if (keys.includes('publicKeyValueNode')) {
        visitor.visitPublicKeyValue = function visitPublicKeyValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return publicKeyValueNode(node.publicKey, { ...node, plugins });
        };
    }

    if (keys.includes('setValueNode')) {
        visitor.visitSetValue = function visitSetValue(node) {
            const items = (node.items ?? []).map(visit(this)).filter(removeNullAndAssertIsNodeFilter(VALUE_NODE_KINDS));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return setValueNode(items, { ...node, plugins });
        };
    }

    if (keys.includes('someValueNode')) {
        visitor.visitSomeValue = function visitSomeValue(node) {
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, VALUE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return someValueNode(value, { ...node, plugins });
        };
    }

    if (keys.includes('stringValueNode')) {
        visitor.visitStringValue = function visitStringValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return stringValueNode(node.string, { ...node, plugins });
        };
    }

    if (keys.includes('structFieldValueNode')) {
        visitor.visitStructFieldValue = function visitStructFieldValue(node) {
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, VALUE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return structFieldValueNode(node.identifier, value, { ...node, plugins });
        };
    }

    if (keys.includes('structValueNode')) {
        visitor.visitStructValue = function visitStructValue(node) {
            const fields = (node.fields ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('structFieldValueNode'));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return structValueNode(fields, { ...node, plugins });
        };
    }

    if (keys.includes('tupleValueNode')) {
        visitor.visitTupleValue = function visitTupleValue(node) {
            const items = (node.items ?? []).map(visit(this)).filter(removeNullAndAssertIsNodeFilter(VALUE_NODE_KINDS));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return tupleValueNode(items, { ...node, plugins });
        };
    }

    if (keys.includes('accountLinkNode')) {
        visitor.visitAccountLink = function visitAccountLink(node) {
            const program = node.program ? (visit(this)(node.program) ?? undefined) : undefined;
            if (program) assertIsNode(program, 'programLinkNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return accountLinkNode(node.identifier, { ...node, program, plugins });
        };
    }

    if (keys.includes('definedTypeLinkNode')) {
        visitor.visitDefinedTypeLink = function visitDefinedTypeLink(node) {
            const program = node.program ? (visit(this)(node.program) ?? undefined) : undefined;
            if (program) assertIsNode(program, 'programLinkNode');
            const transforms = node.transforms
                ? node.transforms.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(TRANSFORM_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return definedTypeLinkNode(node.identifier, { ...node, program, transforms, plugins });
        };
    }

    if (keys.includes('instructionAccountLinkNode')) {
        visitor.visitInstructionAccountLink = function visitInstructionAccountLink(node) {
            const instruction = node.instruction ? (visit(this)(node.instruction) ?? undefined) : undefined;
            if (instruction) assertIsNode(instruction, 'instructionLinkNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return instructionAccountLinkNode(node.identifier, { ...node, instruction, plugins });
        };
    }

    if (keys.includes('instructionLinkNode')) {
        visitor.visitInstructionLink = function visitInstructionLink(node) {
            const program = node.program ? (visit(this)(node.program) ?? undefined) : undefined;
            if (program) assertIsNode(program, 'programLinkNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return instructionLinkNode(node.identifier, { ...node, program, plugins });
        };
    }

    if (keys.includes('pdaLinkNode')) {
        visitor.visitPdaLink = function visitPdaLink(node) {
            const program = node.program ? (visit(this)(node.program) ?? undefined) : undefined;
            if (program) assertIsNode(program, 'programLinkNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return pdaLinkNode(node.identifier, { ...node, program, plugins });
        };
    }

    if (keys.includes('programLinkNode')) {
        visitor.visitProgramLink = function visitProgramLink(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return programLinkNode(node.identifier, { ...node, plugins });
        };
    }

    if (keys.includes('constantPdaSeedNode')) {
        visitor.visitConstantPdaSeed = function visitConstantPdaSeed(node) {
            const type = visit(this)(node.type);
            if (type === null) return null;
            assertIsNode(type, TYPE_NODE_KINDS);
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, ['programIdValueNode', ...VALUE_NODE_KINDS]);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return constantPdaSeedNode(type, value, { ...node, plugins });
        };
    }

    if (keys.includes('variablePdaSeedNode')) {
        visitor.visitVariablePdaSeed = function visitVariablePdaSeed(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const type = visit(this)(node.type);
            if (type === null) return null;
            assertIsNode(type, TYPE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return variablePdaSeedNode(node.identifier, type, { ...node, docs, plugins });
        };
    }

    if (keys.includes('fixedCountNode')) {
        visitor.visitFixedCount = function visitFixedCount(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return fixedCountNode(node.value, { ...node, plugins });
        };
    }

    if (keys.includes('prefixedCountNode')) {
        visitor.visitPrefixedCount = function visitPrefixedCount(node) {
            const prefix = visit(this)(node.prefix);
            if (prefix === null) return null;
            assertIsNode(prefix, 'integerTypeNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return prefixedCountNode(prefix, { ...node, plugins });
        };
    }

    if (keys.includes('remainderCountNode')) {
        visitor.visitRemainderCount = function visitRemainderCount(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return remainderCountNode({ ...node, plugins });
        };
    }

    if (keys.includes('sentinelCountNode')) {
        visitor.visitSentinelCount = function visitSentinelCount(node) {
            const sentinel = visit(this)(node.sentinel);
            if (sentinel === null) return null;
            assertIsNode(sentinel, 'constantValueNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return sentinelCountNode(sentinel, { ...node, plugins });
        };
    }

    if (keys.includes('constantDiscriminatorNode')) {
        visitor.visitConstantDiscriminator = function visitConstantDiscriminator(node) {
            const constant = visit(this)(node.constant);
            if (constant === null) return null;
            assertIsNode(constant, 'constantValueNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return constantDiscriminatorNode(constant, { ...node, plugins });
        };
    }

    if (keys.includes('fieldDiscriminatorNode')) {
        visitor.visitFieldDiscriminator = function visitFieldDiscriminator(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return fieldDiscriminatorNode(node.path, { ...node, plugins });
        };
    }

    if (keys.includes('sizeDiscriminatorNode')) {
        visitor.visitSizeDiscriminator = function visitSizeDiscriminator(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return sizeDiscriminatorNode(node.size, { ...node, plugins });
        };
    }

    if (keys.includes('amountNumberDisplayNode')) {
        visitor.visitAmountNumberDisplay = function visitAmountNumberDisplay(node) {
            const decimals = visit(this)(node.decimals);
            if (decimals === null) return null;
            assertIsNode(decimals, ['integerValueNode', 'injectedValueNode']);
            const unit = node.unit ? (visit(this)(node.unit) ?? undefined) : undefined;
            if (unit) assertIsNode(unit, ['stringValueNode', 'publicKeyValueNode', 'injectedValueNode']);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return amountNumberDisplayNode({ ...node, decimals, unit, plugins });
        };
    }

    if (keys.includes('enumVariantDisplayNode')) {
        visitor.visitEnumVariantDisplay = function visitEnumVariantDisplay(node) {
            let label = node.label;
            if (label !== undefined && typeof label !== 'string') {
                const visited = visit(this)(label) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                label = visited;
            }
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return enumVariantDisplayNode({ ...node, label, plugins });
        };
    }

    if (keys.includes('instructionAccountDisplayNode')) {
        visitor.visitInstructionAccountDisplay = function visitInstructionAccountDisplay(node) {
            let label = node.label;
            if (label !== undefined && typeof label !== 'string') {
                const visited = visit(this)(label) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                label = visited;
            }
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return instructionAccountDisplayNode({ ...node, label, plugins });
        };
    }

    if (keys.includes('instructionDisplayNode')) {
        visitor.visitInstructionDisplay = function visitInstructionDisplay(node) {
            let intent = node.intent;
            if (intent !== undefined && typeof intent !== 'string') {
                const visited = visit(this)(intent) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                intent = visited;
            }
            let interpolatedIntent = node.interpolatedIntent;
            if (interpolatedIntent !== undefined && typeof interpolatedIntent !== 'string') {
                const visited = visit(this)(interpolatedIntent) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                interpolatedIntent = visited;
            }
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return instructionDisplayNode({ ...node, intent, interpolatedIntent, plugins });
        };
    }

    if (keys.includes('stringDisplayNode')) {
        visitor.visitStringDisplay = function visitStringDisplay(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return stringDisplayNode({ ...node, plugins });
        };
    }

    if (keys.includes('structFieldDisplayNode')) {
        visitor.visitStructFieldDisplay = function visitStructFieldDisplay(node) {
            let label = node.label;
            if (label !== undefined && typeof label !== 'string') {
                const visited = visit(this)(label) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                label = visited;
            }
            let flattenPrefix = node.flattenPrefix;
            if (flattenPrefix !== undefined && typeof flattenPrefix !== 'string') {
                const visited = visit(this)(flattenPrefix) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                flattenPrefix = visited;
            }
            const valueLabels = node.valueLabels
                ? node.valueLabels.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('valueLabelDisplayNode'))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return structFieldDisplayNode({ ...node, label, flattenPrefix, valueLabels, plugins });
        };
    }

    if (keys.includes('unitNumberDisplayNode')) {
        visitor.visitUnitNumberDisplay = function visitUnitNumberDisplay(node) {
            const unit = visit(this)(node.unit);
            if (unit === null) return null;
            assertIsNode(unit, ['stringValueNode', 'publicKeyValueNode', 'injectedValueNode']);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return unitNumberDisplayNode({ ...node, unit, plugins });
        };
    }

    if (keys.includes('valueLabelDisplayNode')) {
        visitor.visitValueLabelDisplay = function visitValueLabelDisplay(node) {
            let label = node.label;
            if (typeof label !== 'string') {
                const visited = visit(this)(label);
                if (visited === null) return null;
                assertIsNode(visited, 'textNode');
                label = visited;
            }
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, VALUE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return valueLabelDisplayNode({ ...node, label, value, plugins });
        };
    }

    if (keys.includes('accountBumpValueNode')) {
        visitor.visitAccountBumpValue = function visitAccountBumpValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return accountBumpValueNode(node.identifier, { ...node, plugins });
        };
    }

    if (keys.includes('accountDataValueNode')) {
        visitor.visitAccountDataValue = function visitAccountDataValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return accountDataValueNode(node.account, { ...node, plugins });
        };
    }

    if (keys.includes('accountValueNode')) {
        visitor.visitAccountValue = function visitAccountValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return accountValueNode(node.identifier, { ...node, plugins });
        };
    }

    if (keys.includes('dataValueNode')) {
        visitor.visitDataValue = function visitDataValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return dataValueNode(node.path, { ...node, plugins });
        };
    }

    if (keys.includes('conditionalValueNode')) {
        visitor.visitConditionalValue = function visitConditionalValue(node) {
            const condition = visit(this)(node.condition);
            if (condition === null) return null;
            assertIsNode(condition, ['accountValueNode', 'dataValueNode']);
            const value = node.value ? (visit(this)(node.value) ?? undefined) : undefined;
            if (value) assertIsNode(value, VALUE_NODE_KINDS);
            const ifTrue = node.ifTrue ? (visit(this)(node.ifTrue) ?? undefined) : undefined;
            if (ifTrue) assertIsNode(ifTrue, INSTRUCTION_INPUT_VALUE_NODE_KINDS);
            const ifFalse = node.ifFalse ? (visit(this)(node.ifFalse) ?? undefined) : undefined;
            if (ifFalse) assertIsNode(ifFalse, INSTRUCTION_INPUT_VALUE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return conditionalValueNode({ ...node, condition, value, ifTrue, ifFalse, plugins });
        };
    }

    if (keys.includes('identityValueNode')) {
        visitor.visitIdentityValue = function visitIdentityValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return identityValueNode({ ...node, plugins });
        };
    }

    if (keys.includes('payerValueNode')) {
        visitor.visitPayerValue = function visitPayerValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return payerValueNode({ ...node, plugins });
        };
    }

    if (keys.includes('pdaSeedValueNode')) {
        visitor.visitPdaSeedValue = function visitPdaSeedValue(node) {
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, ['accountValueNode', 'dataValueNode', ...VALUE_NODE_KINDS]);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return pdaSeedValueNode(node.identifier, value, { ...node, plugins });
        };
    }

    if (keys.includes('pdaValueNode')) {
        visitor.visitPdaValue = function visitPdaValue(node) {
            const pda = visit(this)(node.pda);
            if (pda === null) return null;
            assertIsNode(pda, ['pdaLinkNode', 'pdaNode']);
            const seeds = (node.seeds ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('pdaSeedValueNode'));
            const programId = node.programId ? (visit(this)(node.programId) ?? undefined) : undefined;
            if (programId) assertIsNode(programId, ['accountValueNode', 'dataValueNode']);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return pdaValueNode(pda, { ...node, seeds, programId, plugins });
        };
    }

    if (keys.includes('programIdValueNode')) {
        visitor.visitProgramIdValue = function visitProgramIdValue(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return programIdValueNode({ ...node, plugins });
        };
    }

    if (keys.includes('accountNode')) {
        visitor.visitAccount = function visitAccount(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const data = visit(this)(node.data);
            if (data === null) return null;
            assertIsNode(data, TYPE_NODE_KINDS);
            const pda = node.pda ? (visit(this)(node.pda) ?? undefined) : undefined;
            if (pda) assertIsNode(pda, 'pdaLinkNode');
            const discriminators = node.discriminators
                ? node.discriminators.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(DISCRIMINATOR_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return accountNode({ ...node, docs, data, pda, discriminators, plugins });
        };
    }

    if (keys.includes('constantNode')) {
        visitor.visitConstant = function visitConstant(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const type = visit(this)(node.type);
            if (type === null) return null;
            assertIsNode(type, TYPE_NODE_KINDS);
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, VALUE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return constantNode(node.identifier, type, value, { ...node, docs, plugins });
        };
    }

    if (keys.includes('definedTypeNode')) {
        visitor.visitDefinedType = function visitDefinedType(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const type = visit(this)(node.type);
            if (type === null) return null;
            assertIsNode(type, TYPE_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return definedTypeNode({ ...node, docs, type, plugins });
        };
    }

    if (keys.includes('errorNode')) {
        visitor.visitError = function visitError(node) {
            let message = node.message;
            if (typeof message !== 'string') {
                const visited = visit(this)(message);
                if (visited === null) return null;
                assertIsNode(visited, 'textNode');
                message = visited;
            }
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return errorNode({ ...node, message, docs, plugins });
        };
    }

    if (keys.includes('eventNode')) {
        visitor.visitEvent = function visitEvent(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const data = visit(this)(node.data);
            if (data === null) return null;
            assertIsNode(data, TYPE_NODE_KINDS);
            const discriminators = node.discriminators
                ? node.discriminators.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(DISCRIMINATOR_NODE_KINDS))
                : undefined;
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return eventNode({ ...node, docs, data, discriminators, plugins });
        };
    }

    if (keys.includes('instructionAccountNode')) {
        visitor.visitInstructionAccount = function visitInstructionAccount(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const defaultValue = node.defaultValue ? (visit(this)(node.defaultValue) ?? undefined) : undefined;
            if (defaultValue) assertIsNode(defaultValue, INSTRUCTION_INPUT_VALUE_NODE_KINDS);
            const accountLink = node.accountLink ? (visit(this)(node.accountLink) ?? undefined) : undefined;
            if (accountLink) assertIsNode(accountLink, 'accountLinkNode');
            const display = node.display ? (visit(this)(node.display) ?? undefined) : undefined;
            if (display) assertIsNode(display, 'instructionAccountDisplayNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return instructionAccountNode({ ...node, docs, defaultValue, accountLink, display, plugins });
        };
    }

    if (keys.includes('instructionByteDeltaNode')) {
        visitor.visitInstructionByteDelta = function visitInstructionByteDelta(node) {
            const value = visit(this)(node.value);
            if (value === null) return null;
            assertIsNode(value, ['accountLinkNode', 'dataValueNode', 'integerValueNode']);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return instructionByteDeltaNode(value, { ...node, plugins });
        };
    }

    if (keys.includes('instructionNode')) {
        visitor.visitInstruction = function visitInstruction(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const accounts = (node.accounts ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('instructionAccountNode'));
            const data = node.data ? (visit(this)(node.data) ?? undefined) : undefined;
            if (data) assertIsNode(data, TYPE_NODE_KINDS);
            const returnData = node.returnData ? (visit(this)(node.returnData) ?? undefined) : undefined;
            if (returnData) assertIsNode(returnData, TYPE_NODE_KINDS);
            const remainingAccounts = node.remainingAccounts
                ? node.remainingAccounts
                      .map(visit(this))
                      .filter(removeNullAndAssertIsNodeFilter('instructionRemainingAccountsNode'))
                : undefined;
            const byteDeltas = node.byteDeltas
                ? node.byteDeltas.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('instructionByteDeltaNode'))
                : undefined;
            const discriminators = node.discriminators
                ? node.discriminators.map(visit(this)).filter(removeNullAndAssertIsNodeFilter(DISCRIMINATOR_NODE_KINDS))
                : undefined;
            const status = node.status ? (visit(this)(node.status) ?? undefined) : undefined;
            if (status) assertIsNode(status, 'instructionStatusNode');
            const subInstructions = node.subInstructions
                ? node.subInstructions.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('instructionNode'))
                : undefined;
            const provides = node.provides
                ? node.provides.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('providedNode'))
                : undefined;
            const display = node.display ? (visit(this)(node.display) ?? undefined) : undefined;
            if (display) assertIsNode(display, 'instructionDisplayNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return instructionNode({
                ...node,
                docs,
                accounts,
                data,
                returnData,
                remainingAccounts,
                byteDeltas,
                discriminators,
                status,
                subInstructions,
                provides,
                display,
                plugins,
            });
        };
    }

    if (keys.includes('instructionRemainingAccountsNode')) {
        visitor.visitInstructionRemainingAccounts = function visitInstructionRemainingAccounts(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const display = node.display ? (visit(this)(node.display) ?? undefined) : undefined;
            if (display) assertIsNode(display, 'instructionAccountDisplayNode');
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return instructionRemainingAccountsNode(node.identifier, { ...node, docs, display, plugins });
        };
    }

    if (keys.includes('instructionStatusNode')) {
        visitor.visitInstructionStatus = function visitInstructionStatus(node) {
            let message = node.message;
            if (message !== undefined && typeof message !== 'string') {
                const visited = visit(this)(message) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                message = visited;
            }
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return instructionStatusNode(node.lifecycle, { ...node, message, plugins });
        };
    }

    if (keys.includes('pdaNode')) {
        visitor.visitPda = function visitPda(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const seeds = (node.seeds ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter(PDA_SEED_NODE_KINDS));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return pdaNode({ ...node, docs, seeds, plugins });
        };
    }

    if (keys.includes('pluginNode')) {
        visitor.visitPlugin = function visitPlugin(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return pluginNode(node.namespace, node.payload, { ...node, plugins });
        };
    }

    if (keys.includes('programNode')) {
        visitor.visitProgram = function visitProgram(node) {
            let docs = node.docs;
            if (docs !== undefined && typeof docs !== 'string') {
                const visited = visit(this)(docs) ?? undefined;
                if (visited !== undefined) assertIsNode(visited, 'textNode');
                docs = visited;
            }
            const accounts = (node.accounts ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('accountNode'));
            const instructions = (node.instructions ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('instructionNode'));
            const definedTypes = (node.definedTypes ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('definedTypeNode'));
            const pdas = (node.pdas ?? []).map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pdaNode'));
            const events = (node.events ?? []).map(visit(this)).filter(removeNullAndAssertIsNodeFilter('eventNode'));
            const errors = (node.errors ?? []).map(visit(this)).filter(removeNullAndAssertIsNodeFilter('errorNode'));
            const constants = (node.constants ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('constantNode'));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return programNode({
                ...node,
                docs,
                accounts,
                instructions,
                definedTypes,
                pdas,
                events,
                errors,
                constants,
                plugins,
            });
        };
    }

    if (keys.includes('providedNode')) {
        visitor.visitProvided = function visitProvided(node) {
            const value = visit(this)(node.node);
            if (value === null) return null;
            assertIsNode(value, REGISTERED_NODE_KINDS);
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return providedNode(node.identifier, value, { ...node, plugins });
        };
    }

    if (keys.includes('rootNode')) {
        visitor.visitRoot = function visitRoot(node) {
            const program = visit(this)(node.program);
            if (program === null) return null;
            assertIsNode(program, 'programNode');
            const additionalPrograms = (node.additionalPrograms ?? [])
                .map(visit(this))
                .filter(removeNullAndAssertIsNodeFilter('programNode'));
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return rootNode(program, { ...node, additionalPrograms, plugins });
        };
    }

    if (keys.includes('textNode')) {
        visitor.visitText = function visitText(node) {
            const plugins = node.plugins
                ? node.plugins.map(visit(this)).filter(removeNullAndAssertIsNodeFilter('pluginNode'))
                : undefined;
            return textNode({ ...node, plugins });
        };
    }

    return visitor as Visitor<Node, TNodeKind>;
}
