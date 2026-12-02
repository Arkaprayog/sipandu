import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

test('pins CodeQL init and analyze to the same immutable action revision', async () => {
  const workflow = await readFile(new URL('../../.github/workflows/codeql.yml', import.meta.url), 'utf8');
  const actions = Array.from(workflow.matchAll(/uses:\s*github\/codeql-action\/(init|analyze)@([a-f0-9]{40})\s+#\s*v([0-9]+\.[0-9]+\.[0-9]+)/g));

  assert.deepEqual(actions.map((match) => match[1]).sort(), ['analyze', 'init']);
  assert.equal(new Set(actions.map((match) => match[2])).size, 1);
  assert.equal(new Set(actions.map((match) => match[3])).size, 1);
});

test('groups CodeQL GitHub Action updates into one Dependabot pull request', async () => {
  const dependabot = await readFile(new URL('../../.github/dependabot.yml', import.meta.url), 'utf8');

  assert.match(
    dependabot,
    /groups:\s*\n\s+codeql-actions:\s*\n\s+patterns:\s*\n\s+- ["']github\/codeql-action\/\*["']/,
  );
});
