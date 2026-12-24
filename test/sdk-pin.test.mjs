import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = file => readFile(new URL('../' + file, import.meta.url), 'utf8');
const core = JSON.parse(await read('packages/core/package.json'));
const { packages } = JSON.parse(await read('package-lock.json'));
const version = core.dependencies.quais;

test('the core SDK pin matches both the workspace and resolved lock entries', () => {
  assert.equal(packages['node_modules/quais'].version, version);
  assert.equal(packages['packages/core'].dependencies.quais, version);
});

test('the README and beta notice identify the SDK used by this build', async () => {
  for (const file of ['README.md', 'site/index.html']) {
    const line = (await read(file)).split('\n').find(text => /quais.*pinned/.test(text));
    const documented = line?.match(/\b\d+\.\d+\.\d+(?:-[\w-]+(?:\.[\w-]+)*)?\b/)?.[0];
    assert.equal(documented, version, file + ' must describe the pinned quais version ' + version);
  }
});
