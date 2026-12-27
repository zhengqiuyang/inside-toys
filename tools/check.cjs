#!/usr/bin/env node
'use strict';
const { spawnSync } = require('node:child_process');
const { readdirSync } = require('node:fs');
const { join, resolve } = require('node:path');

const cwd = resolve(__dirname, '..');
function node(...args) {
  const result = spawnSync(process.execPath, args, { cwd, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const skill = 'skills/inside-explainer';
for (const dir of ['.', 'play', 'tests', 'tools', skill + '/assets', skill + '/scripts']) {
  for (const file of readdirSync(join(cwd, dir)).sort()) {
    if (/\.c?js$/.test(file)) node('--check', join(dir, file));
  }
}
node('tools/sync-model.cjs', '--check');
node('tools/player.cjs', '--check');
const tests = readdirSync(join(cwd, 'tests'))
  .filter((name) => name.endsWith('.cjs') && name !== 'browser.cjs')
  .sort();
node('--test', ...tests.map((name) => join('tests', name)));
if (process.argv.includes('--browser')) node('--test', 'tests/browser.cjs');
