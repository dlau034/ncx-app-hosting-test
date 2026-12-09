import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';

test('compiled release is self-contained and versions agree', () => {
  const pkg = JSON.parse(readFileSync('package.json'));
  const php = readFileSync('ncx-app-hosting-test.php', 'utf8');
  const js = readFileSync('dist/app.js', 'utf8');
  assert.match(php, new RegExp(`Version: ${pkg.version.replaceAll('.', '\\.')}`));
  assert.ok(php.includes(`define('NCX_AT_VERSION', '${pkg.version}')`));
  assert.ok(js.includes(pkg.version));
  assert.ok(!/\bimport\s*\(/.test(js), 'No runtime chunks or dynamic imports');
  assert.ok(!/sourceMappingURL/.test(js), 'No source maps');
  assert.ok(!js.includes('process.env'), 'No Node.js environment required in the browser');
  runInNewContext(js, { document: { readyState: 'complete', querySelectorAll: () => [] }, console }, { timeout: 5000 });
  assert.deepEqual(readdirSync('dist').sort(), ['app.css', 'app.js']);
  assert.ok(readFileSync('dist/app.css', 'utf8').length > 1000);
});

test('deployment staging contains only runtime files and legal notices', () => {
  execFileSync(process.execPath, ['scripts/package.mjs']);
  assert.deepEqual(readdirSync('.release').sort(), ['LICENSE', 'README.md', 'THIRD-PARTY-NOTICES.txt', 'dist', 'ncx-app-hosting-test.php']);
  assert.deepEqual(readdirSync('.release/dist').sort(), ['app.css', 'app.js']);
});

const hasPhp = spawnSync('php', ['--version']).status === 0;
test('PHP wrapper: guest access, conditional loading, multiple instances and cache keys', { skip: !hasPhp && 'PHP is not installed locally; CI runs this check' }, () => {
  execFileSync('php', ['-l', 'ncx-app-hosting-test.php']);
  assert.match(execFileSync('php', ['tests/wordpress-stubs.php'], { encoding: 'utf8' }), /Wrapper checks passed/);
});
