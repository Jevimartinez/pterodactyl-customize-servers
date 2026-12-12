import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { zipSync } from 'fflate';

const manifest = JSON.parse(readFileSync('extension.json'));
if (manifest.version !== JSON.parse(readFileSync('package.json')).version) throw new Error('Version mismatch');
const paths = ['LICENSE', 'extension.json', 'routes/client.php', 'src/PreferencesController.php', 'src/Provider.php',
    ...readdirSync('database/migrations').filter(x => x.endsWith('.php')).map(x => 'database/migrations/' + x),
    ...readdirSync('dist', { recursive: true }).map(x => 'dist/' + x.replaceAll('\\', '/')).filter(x => /\.(css|js)$/.test(x))];
if (!paths.includes(manifest.ui.entry)) throw new Error('Missing client bundle');
const archive = zipSync(Object.fromEntries(paths.sort().map(p => [p, readFileSync(p)])),
    { level: 9, mtime: new Date(2000, 0, 1) });
const digest = createHash('sha256').update(archive).digest('hex');
const name = manifest.id + '-' + manifest.version + '.pteroext';
mkdirSync('release', { recursive: true });
writeFileSync('release/' + name, archive);
writeFileSync('release/' + name + '.sha256', digest + '  ' + name + '\n');
console.log(paths, name, digest);
