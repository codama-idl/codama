import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { createProgram } from '../src';
import { canRead, writeFile } from '../src/utils/fs';
import { installMissingDependencies } from '../src/utils/packageInstall';

vi.mock('../src/utils/fs', async importOriginal => ({
    ...(await importOriginal<typeof import('../src/utils/fs')>()),
    canRead: vi.fn(),
    writeFile: vi.fn(),
}));
vi.mock('../src/utils/packageInstall', () => ({ installMissingDependencies: vi.fn() }));

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(canRead).mockResolvedValue(false);
    vi.mocked(installMissingDependencies).mockResolvedValue(true);
    vi.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => {
    vi.restoreAllMocks();
});

const init = (...args: string[]) =>
    createProgram({ exitOverride: true, suppressOutput: true }).parseAsync(['init', ...args], { from: 'user' });

test('it installs dependencies without prompting when using default options', async () => {
    await init('--default');

    expect(installMissingDependencies).toHaveBeenCalledExactlyOnceWith(
        expect.any(String),
        ['@codama/renderers-js', '@codama/renderers-rust'],
        { skipPrompt: true },
    );
    expect(writeFile).toHaveBeenCalledOnce();
});
