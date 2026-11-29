import { describe, expect, it } from 'vitest';

import { buildRenderScope, type RenderOptions } from '../../src/visitorsCore/options';

const options: RenderOptions = { targetSpecMajor: 2 };

describe('buildRenderScope', () => {
    it('routes visitor:identityVisitor to its sibling file under generated/', () => {
        const scope = buildRenderScope(options);
        expect(scope.symbolicModules.get('visitor:identityVisitor')).toBe('identityVisitor');
    });

    it('routes visitor:mergeVisitor to its sibling file under generated/', () => {
        const scope = buildRenderScope(options);
        expect(scope.symbolicModules.get('visitor:mergeVisitor')).toBe('mergeVisitor');
    });

    it('routes visitor:nodeTestPaths to its sibling file under generated/', () => {
        const scope = buildRenderScope(options);
        expect(scope.symbolicModules.get('visitor:nodeTestPaths')).toBe('nodeTestPaths');
    });

    it('points helper symbols at the hand-written siblings above generated/', () => {
        const scope = buildRenderScope(options);
        expect(scope.symbolicModules.get('helper:staticVisitor')).toBe('../staticVisitor');
        expect(scope.symbolicModules.get('helper:visit')).toBe('../visitor');
        expect(scope.symbolicModules.get('helper:Visitor')).toBe('../visitor');
    });

    it('defaults the kinds-constant union table when omitted from options', () => {
        const scope = buildRenderScope(options);
        expect(scope.kindsConstantUnions.has('typeNode')).toBe(true);
    });

    it('honours caller-supplied kindsConstantUnions overrides', () => {
        const custom = new Set(['customNode']);
        const scope = buildRenderScope({ ...options, kindsConstantUnions: custom });
        expect(scope.kindsConstantUnions).toBe(custom);
    });

    it('emits a frozen scope', () => {
        const scope = buildRenderScope(options);
        expect(Object.isFrozen(scope)).toBe(true);
        expect(Object.isFrozen(scope.symbolicModules)).toBe(true);
    });
});
