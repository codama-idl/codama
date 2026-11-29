import { type AttributeSpec, isChildAttribute, type NodeSpec, type TypeExpr } from '@codama/spec';

/**
 * Visitor-side classification of an attribute type. Drives both the
 * identity-visitor walk (visit + assert + rebuild) and the merge-visitor
 * collect (spread visited children into the merge list).
 *
 *   - `data`        — not a child reference; pass through unchanged.
 *   - `node`        — `node('<kind>')`. Walk once, assert `<kind>`.
 *   - `union`       — `union('<Name>')`. Walk once, assert against the
 *                     resolved kind-list.
 *   - `anyNode`     — `anyNode()`. Walk once, assert against the full
 *                     registered-node kind-list.
 *   - `text`        — `string | textNode` (`text`/`docs`). Visit only
 *                     when the value is a `textNode`; a bare string
 *                     passes through unchanged.
 *   - `arrayNode`   — `array(node('<kind>'))`. Walk each, filter.
 *   - `arrayUnion`  — `array(union('<Name>'))`. Walk each, filter
 *                     against the resolved kind-list.
 *
 * Anything else (nested arrays of arrays, tuples-of-nodes) is not
 * expected in the spec; extending the visitor for such shapes would
 * need a new variant here.
 */
export type ChildShape =
    | { readonly kind: 'anyNode' }
    | { readonly kind: 'arrayNode'; readonly nodeKind: string }
    | { readonly kind: 'arrayUnion'; readonly unionName: string }
    | { readonly kind: 'data' }
    | { readonly kind: 'node'; readonly nodeKind: string }
    | { readonly kind: 'text' }
    | { readonly kind: 'union'; readonly unionName: string };

/** Classify a {@link TypeExpr} into the matching {@link ChildShape}. */
export function getChildShape(typeExpr: TypeExpr): ChildShape {
    switch (typeExpr.kind) {
        case 'anyNode':
            return { kind: 'anyNode' };
        case 'node':
            return { kind: 'node', nodeKind: typeExpr.name };
        case 'union':
            return { kind: 'union', unionName: typeExpr.name };
        case 'docs':
        case 'text':
            return { kind: 'text' };
        case 'array': {
            const inner = typeExpr.of;
            if (inner.kind === 'node') return { kind: 'arrayNode', nodeKind: inner.name };
            if (inner.kind === 'union') return { kind: 'arrayUnion', unionName: inner.name };
            return { kind: 'data' };
        }
        default:
            return { kind: 'data' };
    }
}

/**
 * Return the node's child attributes in the order both visitors walk
 * them: spec-declaration order, like the Rust visitors. The walk order
 * is observable from outside, through `getDebugStringVisitor` for the
 * merge visitor and through `recordNodeStackVisitor` + selector
 * matching for the identity visitor.
 */
export function getWalkOrder(node: NodeSpec): readonly AttributeSpec[] {
    return node.attributes.filter(attr => isChildAttribute(attr.type));
}
