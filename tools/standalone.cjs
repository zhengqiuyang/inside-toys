#!/usr/bin/env node
/* Bundle the full exhibition. For a single user-authored model see the skill's build.cjs. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file));
const text = (file) => read(file).toString('utf8');
const file64 = (file) => read(file).toString('base64');
const tag = (js) => '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>';
const archive = {
  'print/pen-a4.pdf': 'application/pdf',
  'print/pen-reader.pdf': 'application/pdf',
  'print/pen.onesheet.json': 'application/json',
  'examples/clothespin.inside.json': 'application/json',
  'skills/inside-explainer/assets/example.inside.json': 'application/json',
};
for (const key of ['pen', 'gears', 'iris', 'switch', 'rocker'])
  archive['images/' + key + '.webp'] = 'image/webp';
for (const key of Object.keys(require('../play/tray.js')))
  archive['images/play-' + key + '.webp'] = 'image/webp';
const notices = [
  'LICENSE',
  'vendor/three-LICENSE.txt',
  'fonts/OFL-sc.txt',
  'fonts/OFL-space.txt',
  'fonts/LensAtlas-LICENSE.txt',
  'print/ofl-newsreader.txt',
  'print/ofl-sc.txt',
  'print/README.md',
  'SOURCES.md',
];
function build() {
  // Stay offline. Keep the big print files as base64 until the booklet is opened.
  const table = Object.entries(archive).map(([key, type]) => [key, [type, file64(key)]]);
  const payload = tag(`(function(){
    const files=Object.fromEntries(${JSON.stringify(table)});
    const urls=new Map();
    window.InsideAsset=path=>{
      if(urls.has(path))return urls.get(path);
      const [type,b64]=files[path];
      const raw=atob(b64),bytes=new Uint8Array(raw.length);
      for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
      const url=URL.createObjectURL(new Blob([bytes],{type}));
      urls.set(path,url);return url;
    };
  })();`);
  const scripts = [payload];
  const template = text('index.html')
    .replace(/\?v=\d+(?=")/g, '')
    .replace(
      /<meta http-equiv="Content-Security-Policy"[^>]+>/,
      `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`
    )
    .replace('href="mark.svg"', () => 'href="data:image/svg+xml;base64,' + file64('mark.svg') + '"')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => {
      const css = text(file).replace(
        /url\("(fonts\/[^"]+\.woff2)"\)/g,
        (_, font) => 'url("data:font/woff2;base64,' + file64(font) + '")'
      );
      return '<style>\n' + css + '\n</style>';
    })
    .replace(/ *<script defer src="([^"]+)"><\/script>\r?\n/g, (_, src) => {
      if (src === 'play/load.js') {
        for (const extra of [
          'vendor/three.min.js',
          'skills/inside-explainer/assets/stage.js',
          'play/models.js',
          'play/english.js',
          'play/player.js',
        ])
          scripts.push(tag(text(extra)));
      }
      scripts.push(tag(text(src)));
      return '';
    });
  const licenses = notices
    .map((file) => file + '\n' + text(file))
    .join('\n\n')
    .replace(/--/g, '- -');
  return template.replace(
    '</body>',
    () => scripts.join('\n') + '\n<!--\n' + licenses + '\n-->\n</body>'
  );
}
if (require.main === module) {
  const file = process.argv[2];
  if (!file || !file.toLowerCase().endsWith('.html'))
    throw Error('Usage: node tools/standalone.cjs NEW_FILE.html');
  fs.writeFileSync(file, build(), { flag: 'wx' });
  console.log('Saved', path.resolve(file));
}
module.exports = { build };
