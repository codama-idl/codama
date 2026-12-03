import pico from 'picocolors';
import prompts from 'prompts';

import { ChildCommand, createChildCommand, formatChildCommand, spawnChildCommand } from './childCommands';
import { logError, logInfo, logSuccess, logWarning } from './logs';
import { getPackageJsonDependencies } from './packageJson';
import { getPackageManager } from './packageManager';
import { PROMPT_OPTIONS } from './prompts';

export async function getPackageManagerInstallCommand(
    packages: string[],
    options: string[] = [],
): Promise<ChildCommand> {
    const packageManager = await getPackageManager();
    const specifiers = packages.map(packageName => getInstallSpecifier(packageName));
    const args = [packageManager === 'yarn' ? 'add' : 'install', ...specifiers, ...options];
    return createChildCommand(packageManager, args);
}

export type InstallDependenciesOptions = {
    /** Whether to install without asking for confirmation, e.g. when the user asked for default options. */
    skipPrompt?: boolean;
};

export async function installMissingDependencies(
    message: string,
    requiredDependencies: string[],
    options: InstallDependenciesOptions = {},
): Promise<boolean> {
    if (requiredDependencies.length === 0) return true;

    const installedDependencies = await getPackageJsonDependencies({ includeDev: true });
    const missingDependencies = requiredDependencies.filter(dep => !installedDependencies.includes(dep));
    if (missingDependencies.length === 0) return true;

    return await installDependencies(message, missingDependencies, options);
}

export async function installDependencies(
    message: string,
    dependencies: string[],
    options: InstallDependenciesOptions = {},
): Promise<boolean> {
    if (dependencies.length === 0) return true;
    const installCommand = await getPackageManagerInstallCommand(dependencies);
    const formattedInstallCommand = pico.yellow(formatChildCommand(installCommand));

    if (process.env.CI) {
        logWarning(message);
        logWarning(`Skipping installation in CI environment. Please install manually:`);
        logWarning(formattedInstallCommand);
        return false;
    }

    logWarning(message);
    logWarning(`Install command: ${formattedInstallCommand}`);

    if (!options.skipPrompt && !(await confirmInstallation())) {
        logWarning('Skipping installation.');
        return false;
    }

    try {
        logInfo(`Installing`, dependencies);
        await spawnChildCommand(installCommand, { quiet: true });
        logSuccess(`Dependencies installed successfully.`);
        return true;
    } catch {
        logError(`Failed to install dependencies. Please try manually:`);
        logError(formattedInstallCommand);
        return false;
    }
}

async function confirmInstallation(): Promise<boolean> {
    const dependencyResult: { installDependencies: boolean } = await prompts(
        { initial: true, message: 'Install dependencies?', name: 'installDependencies', type: 'confirm' },
        PROMPT_OPTIONS,
    );
    return dependencyResult.installDependencies;
}

/**
 * The pre-release tag of a version, e.g. `rc` for `2.0.0-rc.1`, or `undefined` for a stable version.
 */
export function getPrereleaseTag(version: string): string | undefined {
    return /^\d+\.\d+\.\d+-([a-z]+)/i.exec(version)?.[1];
}

/**
 * The specifier to install a package with. Codama packages get the pre-release tag of the CLI,
 * e.g. `@codama/upgrade@rc` from `@codama/cli@2.0.0-rc.1`, since a pre-release of the CLI belongs
 * to the next major of Codama, whose packages publish under that tag while `latest` still points
 * at the previous major. Other packages, and every package for a stable CLI, are installed as named.
 */
export function getInstallSpecifier(packageName: string, cliVersion: string = __VERSION__): string {
    const tag = getPrereleaseTag(cliVersion);
    if (!tag || !isCodamaPackage(packageName)) return packageName;
    return `${packageName}@${tag}`;
}

function isCodamaPackage(packageName: string): boolean {
    return packageName === 'codama' || packageName.startsWith('@codama/');
}
