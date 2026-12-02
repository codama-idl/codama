/**
 * The dist-tag Codama packages are installed with, i.e. the pre-release tag of the CLI itself,
 * e.g. `rc` for `2.0.0-rc.1`, or `undefined` for a stable version.
 *
 * A pre-release of the CLI belongs to the next major of Codama, whose packages are published
 * under that same tag until the major is promoted, whereas `latest` still points at the previous
 * major. Deriving the tag from the CLI version means no change is needed when promoting a major.
 */
export function getCodamaPackageTag(cliVersion: string = __VERSION__): string | undefined {
    return /^\d+\.\d+\.\d+-([a-z]+)/i.exec(cliVersion)?.[1];
}

/**
 * The specifier to install a package with: Codama packages get the pre-release tag of the CLI,
 * e.g. `@codama/upgrade@rc`, whereas other packages are installed as they are named.
 */
export function getInstallSpecifier(packageName: string, cliVersion: string = __VERSION__): string {
    const tag = getCodamaPackageTag(cliVersion);
    if (!tag || !isCodamaPackage(packageName)) return packageName;
    return `${packageName}@${tag}`;
}

function isCodamaPackage(packageName: string): boolean {
    return packageName === 'codama' || packageName.startsWith('@codama/');
}
