import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Deliberately stage only installable files. This never removes the source tree.
const destination = resolve('.release');
if (destination !== resolve(process.cwd(), '.release')) throw new Error('Invalid output directory');
rmSync(destination, { recursive: true, force: true });
mkdirSync(destination);
for (const path of ['ncx-app-hosting-test.php', 'dist', 'LICENSE', 'THIRD-PARTY-NOTICES.txt']) cpSync(path, resolve(destination, path), { recursive: true });
const pkg = JSON.parse(readFileSync('package.json'));
writeFileSync(resolve(destination, 'README.md'), `# App Hosting Test ${pkg.version}\n\nInstallable WordPress plugin. Shortcode: [ncx_app_test].\nAuthenticated demo; bundled assets are public-safe dummy content.\nSource and administrator guide are on the main branch.\n`);
console.log(`Installable plugin staged in .release/ (${pkg.version}).`);
