import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const archive = '.sdk/panel.tar.gz';
mkdirSync('.sdk', { recursive: true });
if (process.argv[2]) {
    writeFileSync(archive, readFileSync(process.argv[2]));
} else {
    const response = await fetch('https://github.com/pterodactyl/panel/releases/download/v2.0.0/panel.tar.gz');
    if (!response.ok) throw new Error('SDK download failed: ' + response.status);
    writeFileSync(archive, new Uint8Array(await response.arrayBuffer()));
}
const digest = createHash('sha256').update(readFileSync(archive)).digest('hex');
if (digest !== '54f265d39621602fd1135ce0498e173b4546102ec255b875102d6455c956c175') {
    throw new Error('Unexpected Pterodactyl 2.0.0 archive checksum');
}
execFileSync('tar', ['-xzf', archive, '-C', '.sdk', './packages/sdk'], { stdio: 'inherit' });
