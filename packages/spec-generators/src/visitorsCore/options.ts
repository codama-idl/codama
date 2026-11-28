import { type Path } from '@codama/fragments/javascript';
import { type Spec } from '@codama/spec';

import {
    resolveSharedRenderOptions,
    type SharedRenderOptions,
    type SymbolicModule,
    type SymbolicModuleMap,
    validateSharedRenderOptions,
} from '../shared';

export {
    CATEGORY_DIRECTORIES,
    GENERIC_PARAM_ORDER,
    getNodeTypeParameterAttributes,
    isNodeTypeParameterAttribute,
    NARROWABLE_DATA_ATTRIBUTES,
} from '../shared';

/**
 * Spec unions the visitors reference through their `@codama/nodes`
 * `*_KINDS` constant in `assertIsNode` /
 * `removeNullAndAssertIsNodeFilter` calls (e.g. `'typeNode'` →
 * `TYPE_NODE_KINDS`). Unions absent from this set are expanded inline
 * as a literal kind array.
 */
export const KINDS_CONSTANT_UNIONS: ReadonlySet<string> = new Set([
    'contextualValueNode',
    'countNode',
    'discriminatorNode',
    'instructionInputValueNode',
    'linkNode',
    'pdaSeedNode',
    'transformNode',
    'typeNode',
    'valueNode',
]);

/** User-facing options for the `@codama/visitors-core` generator. */
export interface RenderOptions extends SharedRenderOptions {
    /**
     * Spec unions referenced through their `@codama/nodes` `*_KINDS`
     * constant rather than expanded inline. Omitted means "use the
     * defaults" ({@link KINDS_CONSTANT_UNIONS}).
     */
    readonly kindsConstantUnions?: ReadonlySet<string>;
}

/** Options consumed by {@link generateVisitorsCore}, the disk-writing entry point. */
export interface GenerateOptions extends RenderOptions {
    readonly outputDir: Path;
}

/** {@link RenderOptions} with every defaultable field resolved. */
export type ResolvedRenderOptions = Required<RenderOptions>;

/**
 * Runtime context threaded through every fragment renderer. Carries
 * the resolved options plus the symbolic-module lookup table.
 *
 * Symbolic-module flavours emitted by this generator:
 *
 *   - `visitor:<name>` — a sibling visitor file under `generated/`.
 *   - `helper:<name>`  — a hand-written sibling above `generated/`
 *                        (`staticVisitor`, `visit`, `Visitor`).
 *
 * Imports from `@codama/nodes` (node constructors, kinds constants,
 * assertion helpers) do NOT use this resolver: renderers call
 * `use(<identifier>, '@codama/nodes')` directly and the fragment
 * pipeline passes the bare specifier through.
 */
export interface RenderScope extends ResolvedRenderOptions {
    readonly symbolicModules: SymbolicModuleMap;
}

export function resolveRenderOptions(options: RenderOptions): ResolvedRenderOptions {
    return {
        ...resolveSharedRenderOptions(options),
        kindsConstantUnions: options.kindsConstantUnions ?? KINDS_CONSTANT_UNIONS,
    };
}

/**
 * Cross-check the caller-supplied options against the spec at
 * generation time. Catches stale `kindsConstantUnions` entries.
 */
export function validateRenderOptions(spec: Spec, options: RenderOptions): void {
    validateSharedRenderOptions(spec, options);

    const validUnionNames = new Set(spec.categories.flatMap(c => c.unions).map(u => u.name));

    if (options.kindsConstantUnions) {
        for (const unionName of options.kindsConstantUnions) {
            if (!validUnionNames.has(unionName)) {
                throw new Error(`kindsConstantUnions references unknown union "${unionName}".`);
            }
        }
    }
}

/**
 * Hand-written sibling files at `@codama/visitors-core/src/`, one
 * directory above `generated/`. Each entry's leading `../` makes the
 * relative import resolve to `'../<file>'` from a top-level generated
 * file.
 */
const HELPER_PATHS: Readonly<Record<string, Path>> = Object.freeze({
    Visitor: '../visitor',
    staticVisitor: '../staticVisitor',
    visit: '../visitor',
});

export function buildRenderScope(options: RenderOptions): RenderScope {
    const resolved = resolveRenderOptions(options);
    const symbolicModules = new Map<SymbolicModule, Path>();

    // The visitor generator emits one file per visitor; the visitor
    // symbolic flavour resolves to its sibling file under `generated/`.
    symbolicModules.set('visitor:identityVisitor', 'identityVisitor');
    symbolicModules.set('visitor:mergeVisitor', 'mergeVisitor');
    symbolicModules.set('visitor:nodeTestPaths', 'nodeTestPaths');

    for (const [name, path] of Object.entries(HELPER_PATHS)) {
        symbolicModules.set(`helper:${name}`, path);
    }

    return Object.freeze({
        ...resolved,
        symbolicModules: Object.freeze(symbolicModules),
    });
}
