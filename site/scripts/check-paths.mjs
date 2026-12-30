import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

// Check the generated site on disk without making requests to any public host.
export async function checkPaths(directory, prefix, preview = false) {
  const files = new Set(await readdir(directory, { recursive: true }));
  for (const name of ['index.html', '404.html', 'search-index.json']) {
    assert.ok(files.has(name), 'Missing ' + name);
  }
  function checkTarget(from, value) {
    if (!value.startsWith('/')) return;
    assert.ok(value.startsWith(prefix), from + ' links outside ' + prefix + ' to ' + value);
    const part = decodeURIComponent(value.slice(prefix.length).split(/[?#]/)[0]);
    const target = !part || part.endsWith('/') ? part + 'index.html' : part;
    assert.ok(files.has(target), from + ' links to a missing file at ' + value);
  }
  for (const name of files) {
    if (!name.endsWith('.html')) continue;
    const html = await readFile(path.join(directory, name), 'utf8');
    for (const [,value] of html.matchAll(/(?:src|href|data-index)="([^"]+)"/g)) {
      checkTarget(name, value);
    }
    if (preview) {
      assert.match(html, /<strong>Work in progress<\/strong>/, name + ' needs a preview notice');
      assert.match(html, /name="robots" content="noindex/, name + ' needs a noindex directive');
      for (const [,file] of html.matchAll(/href="https:\/\/github\.com\/ELIXIREstonia\/elevate\/edit\/preview\/site\/([^"]+)"/g)) {
        await access(path.join(directory, '..', decodeURIComponent(file)));
      }
    }
  }
  const index = JSON.parse(await readFile(path.join(directory, 'search-index.json'), 'utf8'));
  for (const entry of index) {
    assert.ok(entry.href.startsWith(prefix), 'Search result outside ' + prefix + ' at ' + entry.href);
    checkTarget('search-index.json', entry.href);
  }
}
