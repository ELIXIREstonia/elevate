import { defineConfig } from 'astro/config';

const base = process.env.SITE_BASE || '/';
if (!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(base)) {
  throw new Error('Use a path like / or /elevate-dm/ for SITE_BASE.');
}

export default defineConfig({
  output: 'static',
  outDir: process.env.ELEVATE_RELEASE === '1' ? './dist-release' : './dist',
  site: process.env.SITE_URL || undefined,
  base,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { format: 'directory' },
  vite: {
    define: {
      __RELEASE__: JSON.stringify(process.env.ELEVATE_RELEASE === '1'),
      __BUILD_DAY__: JSON.stringify(process.env.BUILD_DAY || new Intl.DateTimeFormat(
        'sv-SE', { timeZone: 'Europe/Tallinn' }
      ).format(new Date())),
    },
  },
});
