import { checkPaths } from './check-paths.mjs';

const prefix = process.env.SITE_BASE || '/';
await checkPaths('dist', prefix, true);
console.log('Preview notice, editor links, search and site paths checked at ' + prefix);
