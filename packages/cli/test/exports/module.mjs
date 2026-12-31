import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { codama } from '../../dist/index.node.mjs';

// Exercise Node's ESM loader with a path that would be misread as a URL fragment.
const directory = await mkdtemp(path.join(tmpdir(), 'codama #'));
try {
    for (const file of ['mock-config.json', 'mock-idl.json']) {
        await copyFile(path.join('test', 'exports', file), path.join(directory, file));
    }
    await codama(['run', '-c', path.join(directory, 'mock-config.json')]);
} finally {
    await rm(directory, { recursive: true });
}
