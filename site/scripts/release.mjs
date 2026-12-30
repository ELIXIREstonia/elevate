// Prepare static files only. This command never uploads or publishes anything.
import { readFile, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';

const problems = [];
let origin;
try { origin = new URL(process.env.SITE_URL); } catch { /* Report all missing settings together. */ }
if (!origin || origin.protocol !== 'https:' || origin.username || origin.password ||
  origin.pathname !== '/' || origin.search || origin.hash) {
  problems.push('Set SITE_URL to the final HTTPS origin. Put any path prefix in SITE_BASE.');
}

const readYaml = async path => parse(await readFile(path, 'utf8'));
const { project } = await readYaml('content/site.yaml');
if (project.status !== 'approved') problems.push('Review the project settings in content/site.yaml.');
if (!project.email) problems.push('Confirm a contact mailbox.');
if (typeof project.grant !== 'string' || !/^\d+$/.test(project.grant) || /^0+$/.test(project.grant)) {
  problems.push('Enter the grant number from the signed agreement as a quoted string.');
}
for (const name of await readdir('content/pages')) {
  if (!name.endsWith('.yaml')) continue;
  const path = 'content/pages/' + name;
  if ((await readYaml(path)).status !== 'approved') problems.push('Review ' + path + '.');
}
for (const name of await readdir('content/work-packages')) {
  if (!name.endsWith('.md')) continue;
  const path = 'content/work-packages/' + name;
  const doc = await readFile(path,'utf8');
  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(doc);
  if (!header || parse(header[1]).status !== 'approved') problems.push('Review ' + path + '.');
}
if (problems.length) {
  console.error('Release build stopped. The local preview remains available.\n- '+problems.join('\n- '));
  process.exitCode = 1;
} else {
  const run = spawnSync(process.execPath,['node_modules/astro/bin/astro.mjs','build'],{
    stdio:'inherit', env:{...process.env,ELEVATE_RELEASE:'1'},
  });
  if (run.error) throw run.error;
  process.exitCode = run.status ?? 1;
}
