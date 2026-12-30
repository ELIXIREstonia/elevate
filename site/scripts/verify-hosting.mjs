// Exercise a path-prefixed host, date rollover and release isolation on a disposable copy.
import assert from 'node:assert/strict';
import { cp, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parse, stringify } from 'yaml';
import { checkPaths } from './check-paths.mjs';

const work = await mkdtemp(path.join(tmpdir(), 'elevate-check-'));
const prefix = '/research/elevate-dm/';
const origin = 'https://review.invalid';
const env = { ...process.env, SITE_URL:origin, SITE_BASE:prefix, BUILD_DAY:'2027-10-10', ASTRO_TELEMETRY_DISABLED:'1' };
delete env.ELEVATE_RELEASE;
const file = name=>path.join(work, name);
const read = name=>readFile(file(name),'utf8');

function run(args,expectFailure=false){
  const r = spawnSync(process.execPath,args,{cwd:work,env,encoding:'utf8'});
  if(r.error) throw r.error;
  if (expectFailure) {
    assert.notEqual(r.status,0,'An incomplete release should fail');
    assert.match(r.stderr,/Release build stopped/);
  } else assert.equal(r.status,0,r.stdout+'\n'+r.stderr);
}

try {
  for(const name of ['src','public','content','scripts','astro.config.mjs','package.json','tsconfig.json']) {
    await cp(name,file(name),{recursive:true});
  }
  await symlink(path.resolve('node_modules'),file('node_modules'),'dir');
  const release = ['scripts/release.mjs'];
  const settings = parse(await read('content/site.yaml'));
  settings.project.status='draft';
  await writeFile(file('content/site.yaml'),stringify(settings));
  run(release,true);

  // The fixtures below exist only in the temporary copy. They never reach the working tree.
  await writeFile(file('content/events/hosting-check.md'),`---
status: example
date: "2027-10-08"
end: "2027-10-09"
title: Test past activity
summary: Calendar rollover fixture
type: Meeting
organiser: Test team
location: Online
format: Online
---
Archive after the final day.\n`);
  await writeFile(file('content/events/hosting-check-live.md'),`---
status: approved
date: "2027-10-09"
end: "2027-10-11"
deadline: "2027-10-08"
title: Test ongoing activity
summary: Calendar rollover fixture
type: Meeting
organiser: Test team
location: Online
format: Online
registration: https://registration.invalid/
---
List until the end of the last day.\n`);
  await writeFile(file('content/people/hosting-check-author.yaml'),`status: approved
name: Review Author
role: Researcher
partner: EE
group: team
`);
  await writeFile(file('content/news/hosting-check.md'),`---
status: approved
date: "2027-10-10"
title: Test article by a project member
summary: Check the published byline
category: Project news
author:
  profile: hosting-check-author
---
Test article body.\n`);
  run(['node_modules/astro/bin/astro.mjs','build']);
  await checkPaths(file('dist'), prefix, true);
  assert.match(await read('dist/style-guide/index.html'), /data-sample/);
  assert.match(await read('dist/index.html'), /Show typography overlay/);
  const calendar = await read('dist/events/index.html');
  assert.match(calendar,/Test ongoing activity[\s\S]+Past events[\s\S]+Test past activity/);
  const event = await read('dist/events/hosting-check-live/index.html');
  assert.match(event,/Registration has closed/);
  assert.doesNotMatch(event,/registration\.invalid/);
  assert.match(await read('dist/index.html'),/noindex/);
  assert.match(await read('dist/robots.txt'),/Disallow: \//);
  console.log('Prefixed preview paths, search, archive rollover and registration expiry passed.');

  Object.assign(settings.project,{status:'approved',email:'team@review.invalid',grant:'999999999'});
  await writeFile(file('content/site.yaml'),stringify(settings));
  for (const dir of ['pages','work-packages']) {
    for(const name of await readdir(file('content/'+dir))) {
      if(!/\.(md|yaml)$/.test(name)) continue;
      const item='content/'+dir+'/'+name;
      await writeFile(file(item),(await read(item)).replace(/^status:.*$/m,'status: approved'));
    }
  }
  // A review build must still fail closed when the rest of the site is approved
  // but the signed funding details are not filled in.
  const unsigned = structuredClone(settings);
  delete unsigned.project.grant;
  await writeFile(file('content/site.yaml'),stringify(unsigned));
  run(release,true);
  await writeFile(file('content/site.yaml'),stringify(settings));
  run(release);
  await checkPaths(file('dist-release'), prefix);
  const names = await readdir(file('dist-release'),{recursive:true});
  assert.ok(names.includes('events/hosting-check-live/index.html'));
  assert.ok(!names.some(n=>n.startsWith('style-guide/')), 'The style guide is preview-only');
  for (const name of names.filter(n=>/\.(html|js)$/.test(n))) {
    assert.doesNotMatch(await read('dist-release/'+name), /style-guide\/|show-type|id="type-tools"|Show typography overlay|elevate:typography|#glyphs/, name);
  }
  assert.ok(!names.includes('events/hosting-check/index.html'));
  assert.ok(!names.some(n=>/sample-\d\d\./.test(n)),'Preview portraits must stay out of public assets');
  const index = await read('dist-release/search-index.json');
  assert.match(index,/Test ongoing activity/);
  const article = JSON.parse(index).find(entry => entry.href === prefix+'news/hosting-check/');
  assert.match(article.text,/Review Author/);
  const page = await read('dist-release/news/hosting-check/index.html');
  assert.ok(page.includes('href="'+prefix+'people/#hosting-check-author"'));
  assert.match(page,/Researcher · University of Tartu/);
  assert.doesNotMatch(index,/Test past activity|Jasper Meijer|Sofia Koski/);
  const home=await read('dist-release/index.html');
  assert.doesNotMatch(home,/noindex|Work in progress|Edit page|Editing guide|Test past activity|Grant agreement number pending/);
  assert.ok(home.includes('href="'+origin+prefix+'"'));
  assert.ok(home.includes('mailto:team@review.invalid'));
  assert.doesNotMatch(home,/link pending|review\.html|\.local\/|Proposed address for review/);
  assert.ok(!names.some(n=>/\.local\b|references|concept-\d+\.png|compare\.html/.test(n)));
  assert.match(await read('dist-release/robots.txt'),/Allow: \//);
  assert.match(await read('dist/index.html'),/Work in progress/);
  console.log('Release guard, separate output, canonical URL and exclusion of sample content passed.');
} finally {
  await rm(work,{force:true,recursive:true});
}
