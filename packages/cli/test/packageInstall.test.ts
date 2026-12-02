import prompts from 'prompts';
import { afterEach, beforeEach, describe, expect, it, test, vi } from 'vitest';

import { spawnChildCommand } from '../src/utils/childCommands';
import { getInstallSpecifier, getPrereleaseTag, installDependencies } from '../src/utils/packageInstall';
import { getPackageManager } from '../src/utils/packageManager';

vi.mock('prompts', () => ({ default: vi.fn() }));
vi.mock('../src/utils/childCommands', async importOriginal => ({
    ...(await importOriginal<typeof import('../src/utils/childCommands')>()),
    spawnChildCommand: vi.fn(),
}));
vi.mock('../src/utils/packageManager', () => ({ getPackageManager: vi.fn() }));

beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('CI', '');
    vi.mocked(getPackageManager).mockResolvedValue('pnpm');
    vi.mocked(spawnChildCommand).mockResolvedValue({} as never);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
});

test('it asks for confirmation before installing dependencies', async () => {
    vi.mocked(prompts).mockResolvedValue({ installDependencies: true });

    await expect(installDependencies('Message', ['my-renderer'])).resolves.toBe(true);

    expect(prompts).toHaveBeenCalledOnce();
    expect(spawnChildCommand).toHaveBeenCalledOnce();
});

test('it installs dependencies without asking for confirmation when told to skip the prompt', async () => {
    await expect(installDependencies('Message', ['my-renderer'], { skipPrompt: true })).resolves.toBe(true);

    expect(prompts).not.toHaveBeenCalled();
    expect(spawnChildCommand).toHaveBeenCalledExactlyOnceWith(
        { args: ['install', 'my-renderer'], command: 'pnpm' },
        { quiet: true },
    );
});

test('it does not install dependencies in CI, even when told to skip the prompt', async () => {
    vi.stubEnv('CI', 'true');

    await expect(installDependencies('Message', ['my-renderer'], { skipPrompt: true })).resolves.toBe(false);

    expect(spawnChildCommand).not.toHaveBeenCalled();
});

describe('getPrereleaseTag', () => {
    it('returns the pre-release tag of a pre-release version', () => {
        expect(getPrereleaseTag('2.0.0-rc.1')).toBe('rc');
        expect(getPrereleaseTag('3.0.0-beta.0')).toBe('beta');
    });

    it('returns nothing for a stable version', () => {
        expect(getPrereleaseTag('2.0.0')).toBeUndefined();
        expect(getPrereleaseTag('2.3.4')).toBeUndefined();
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
