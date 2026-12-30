import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';

const routes = fs.readdirSync('dist', { recursive:true, encoding:'utf-8' })
  .filter(p=>p.endsWith('index.html') || p==='404.html').map(p=>p==='404.html' ? p : p.slice(0,-10)||'./');
const layouts = routes;

test('all pages have working local links, anchor targets and images, and load without third-party requests',async({page,baseURL})=>{
  test.setTimeout(180000);
  const errors: string[] = [];
  const ids = new Map<string,string[]>();
  const links: string[] = [];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',resp=>{if(resp.status()>=400) errors.push(resp.status()+' '+resp.url())});
  await page.route('**/*',route=>{
    const location=route.request().url();
    if(location.startsWith(baseURL!) || location.startsWith('data:')) return route.continue();
    errors.push('Third party resource or escaped base path '+location);
    return route.abort();
  });
  for (const route of routes) {
    const response=await page.goto(route);
    expect(response?.status(),route).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/noindex/);
    const data=await page.evaluate(async()=>{
      const images=Array.from(document.images);
      for(const img of images) img.loading='eager';
      await Promise.all(images.map(i=>i.decode().catch(()=>{})));
      return {ids:Array.from(document.querySelectorAll('[id]')).map(el=>el.id),
        hrefs:Array.from(document.links).map(el=>el.href),bad:images.filter(i=>i.naturalWidth===0).map(i=>i.src)};
    });
    expect(data.bad,route).toEqual([]);
    expect(data.ids.length,route+' duplicate id').toBe(new Set(data.ids).size);
    ids.set(page.url(),data.ids);
    links.push(...data.hrefs);
  }
  const index=await (await page.request.get('search-index.json')).json();
  for(const entry of index) links.push(new URL(entry.href,baseURL).href);
  for (const link of new Set(links)) {
    const target=new URL(link);
    if(target.origin!==new URL(baseURL!).origin) {
      expect(['https:','mailto:'],link).toContain(target.protocol);
      continue;
    }
    const hash=decodeURIComponent(target.hash.slice(1));
    target.hash='';
    expect(target.href,link).toMatch(new RegExp('^'+baseURL));
    expect(ids.has(target.href),link).toBe(true);
    if (hash) expect(ids.get(target.href),link).toContain(hash);
  }
  expect(errors).toEqual([]);
  expect(fs.existsSync(path.join('dist','404.html'))).toBe(true);
});

test('header and footer layout and typography match on every page', async ({page})=>{
  const measure = async (route:string) => {
    await page.goto(route);
    return page.evaluate(async () => {
      const logos = Array.from(document.querySelectorAll<HTMLImageElement>('.footer img'));
      for (const logo of logos) logo.loading = 'eager';
      await Promise.all(logos.map(logo => logo.decode()));
      await document.fonts.ready;
      const selectors = [
        '.site-header', '.site-header .brand svg', '.site-header .brand strong', '.site-header .brand small',
        '.site-nav a', '.search-trigger', '.contact-button',
        '.footer', '.footer .brand strong', '.footer h2', '.footer-about p', '.footer .mail', '.footer-base',
      ];
      return Object.fromEntries(selectors.map(selector => {
        const element = document.querySelector(selector);
        if (!element) return [selector, null];
        const {x, width, height} = element.getBoundingClientRect();
        const {fontFamily, fontSize, fontWeight, lineHeight} = getComputedStyle(element);
        // Fractional page positions can introduce floating-point noise in DOMRect heights.
        return [selector, {x, width, height: height.toFixed(2), fontFamily, fontSize, fontWeight, lineHeight}];
      }));
    });
  };
  const home = await measure('./');
  for (const route of routes) {
    if (route !== './') expect(await measure(route), route).toEqual(home);
  }
});

test('responsive layouts have no horizontal overflow', async ({page},testInfo)=>{
  test.setTimeout(220000);
  const errors: string[] = [];
  const sizes=testInfo.project.name==='chromium' ? [320,360,375,390,430,640,700,760,768,856,900,901,975,976,980,1024,1100,1131,1280,1440,1920] :
    testInfo.project.name==='webkit' ? [320,390,810] : [360,960,1280];
  for (const route of layouts){
    await page.goto(route);
    await page.evaluate(()=>document.fonts.ready);
    for(const width of sizes){
      await page.setViewportSize({width,height:900});
      const problems=await page.evaluate(()=>{
        const doc=document.documentElement;
        const overflow=Array.from(document.querySelectorAll<HTMLElement>('main *, .site-header *, footer *'))
          .filter(el=>el.offsetWidth > 0 && !el.classList.contains('sr-only') && el.getBoundingClientRect().right>doc.clientWidth+2)
          .filter(el=>!el.closest('svg') && !el.closest('dialog') && !el.closest('.outputs-band'))
          .map(el=>el.tagName+'.'+el.className).slice(0,5);
        if(doc.scrollWidth>doc.clientWidth) overflow.push('page '+doc.scrollWidth+'px');
        return overflow;
      });
      if(problems.length) errors.push(route+' '+width+' '+problems.join(', '));
    }
  }
  expect(errors).toEqual([]);
});

test('automated accessibility checks across page layouts and search',async({page})=>{
  test.setTimeout(300000);
  const errors: unknown[]=[];
  async function audit(route:string) {
    const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    for(const v of report.violations) errors.push([route,v.id,v.nodes.map(n=>[n.target,n.failureSummary])]);
  }
  for(const route of layouts) {
    await page.goto(route);
    await audit(route);
  }
  await page.setViewportSize({width:375,height:740});
  await page.goto('./');
  await audit('home mobile');
  await page.locator('#show-type').click();
  await audit('typography inspector');
  await page.locator('#close-type').click();
  await page.locator('.menu-button').click();
  await audit('open menu');
  await page.locator('.search-trigger').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await audit('search');
  expect(errors).toEqual([]);
});
