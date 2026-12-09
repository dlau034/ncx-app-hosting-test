import { readFileSync, writeFileSync } from 'node:fs';

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version || '')) throw new Error('Usage: npm run version:set -- 1.1.0');
const pkg = JSON.parse(readFileSync('package.json'));
const lock = JSON.parse(readFileSync('package-lock.json'));
pkg.version = version;
lock.version = version;
lock.packages[''].version = version;
writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
writeFileSync('package-lock.json', JSON.stringify(lock, null, 2) + '\n');
const php = readFileSync('ncx-app-hosting-test.php', 'utf8').replace(/ \* Version: .*\n/, ` * Version: ${version}\n`).replace(/define\('NCX_AT_VERSION', '[^']+'\)/, `define('NCX_AT_VERSION', '${version}')`);
writeFileSync('ncx-app-hosting-test.php', php);
console.log(`Version set to ${version}. Run build, test and package before release.`);
