#!/usr/bin/env node
/* Build once with Node, open the result with no network or package manager. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { validate } = require('../assets/spec.js');
const read = (f) => fs.readFileSync(path.join(__dirname, '../assets', f), 'utf8');
const escape = (s) =>
  s.replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

function load(file) {
  const info = fs.statSync(file);
  if (!info.isFile() || info.size > 524288) throw Error('Expected a JSON file of at most 512 KiB.');
  const raw = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  validate(raw);
  return raw;
}
function build(data) {
  validate(data);
  const code = [
    'three.min',
    'spec',
    'stage',
    'click',
    'motion',
    'tactile',
    'shell',
    'booklet',
    'ui',
  ].map((name) => read(name + '.js'));
  const licenses = [read('three-LICENSE.txt'), read('../LICENSE')].join('\n\n');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>拆开看 · Inside</title>
<style>${read('style.css')}</style>
</head>
<body>
<div id="app"></div>
<noscript>请开启 JavaScript。Enable JavaScript to use the viewer.</noscript>
<!--
${licenses.replace(/--/g, '- -')}
-->
<script>window.InsideData=${escape(JSON.stringify(data))};</script>
${code.map((js) => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>').join('\n')}
</body>
</html>\n`;
}
if (require.main === module) {
  try {
    const [input, out, ...extra] = process.argv.slice(2);
    if (!input || !out || extra.length || (!/\.html$/i.test(out) && out !== '--check')) {
      throw Error('Usage: node scripts/build.cjs model.inside.json output.html | --check');
    }
    const data = load(input);
    if (out === '--check') console.log('OK · ' + data.name + ' · ' + data.parts.length + ' parts');
    else {
      fs.writeFileSync(out, build(data), { flag: 'wx' });
      console.log('Saved ' + path.resolve(out));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { load, build };
