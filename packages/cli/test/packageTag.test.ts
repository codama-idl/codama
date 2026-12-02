import { describe, expect, it } from 'vitest';

import { getCodamaPackageTag, getInstallSpecifier } from '../src/utils/packageTag';

describe('getCodamaPackageTag', () => {
    it('returns the pre-release tag of a pre-release CLI', () => {
        expect(getCodamaPackageTag('2.0.0-rc.1')).toBe('rc');
        expect(getCodamaPackageTag('3.0.0-beta.0')).toBe('beta');
    });

    it('returns nothing for a stable CLI', () => {
        expect(getCodamaPackageTag('2.0.0')).toBeUndefined();
        expect(getCodamaPackageTag('2.3.4')).toBeUndefined();
    });
});

describe('getInstallSpecifier', () => {
    it('installs Codama packages at the pre-release tag of a pre-release CLI', () => {
        expect(getInstallSpecifier('@codama/upgrade', '2.0.0-rc.1')).toBe('@codama/upgrade@rc');
        expect(getInstallSpecifier('@codama/renderers-js', '2.0.0-rc.1')).toBe('@codama/renderers-js@rc');
        expect(getInstallSpecifier('codama', '2.0.0-rc.1')).toBe('codama@rc');
    });

    it('installs Codama packages at their latest version for a stable CLI', () => {
        expect(getInstallSpecifier('@codama/upgrade', '2.0.0')).toBe('@codama/upgrade');
    });

    it('installs other packages as they are named, whatever the CLI version', () => {
        expect(getInstallSpecifier('my-custom-renderer', '2.0.0-rc.1')).toBe('my-custom-renderer');
        expect(getInstallSpecifier('@acme/codama-visitor', '2.0.0-rc.1')).toBe('@acme/codama-visitor');
        expect(getInstallSpecifier('@codamax/renderer', '2.0.0-rc.1')).toBe('@codamax/renderer');
    });
});
