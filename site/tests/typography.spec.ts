import { test, expect } from '@playwright/test';

test('local display, body and italic faces load and the homepage headline fits', async ({page}) => {
  await page.setViewportSize({width:1100, height:900});
  await page.goto('./');
  const typography = await page.evaluate(async () => {
    await document.fonts.ready;
    const headline = document.querySelector('h1')!;
    const lead = document.querySelector('.home-hero .lead')!;
    const headingStyle = getComputedStyle(headline);
    const loaded = async (font: string) => {
      const faces = await document.fonts.load(font, 'Elevate');
      return faces.length > 0 && faces.every(face => face.status === 'loaded');
    };
    return {
      heading: headingStyle.fontFamily,
      body: getComputedStyle(lead).fontFamily,
      lines: Math.round(headline.getBoundingClientRect().height / parseFloat(headingStyle.lineHeight)),
      fonts: await Promise.all([
        loaded('750 44px "Montserrat Variable"'),
        loaded('400 20px "Inter Variable"'),
        loaded('italic 500 16px "Inter Variable"'),
      ]),
    };
  });
  expect(typography.heading).toMatch(/^["']?Montserrat Variable/);
  expect(typography.body).toMatch(/^["']?Inter Variable/);
  expect(typography.lines).toBeLessThanOrEqual(3);
  expect(typography.fonts).toEqual([true,true,true]);
  await page.goto('about/');
  const headline = page.locator('h1');
  await expect(headline).toHaveCSS('font-family',/Figtree Variable/);
  const loaded = await headline.evaluate(async () => {
    const faces = await document.fonts.load('800 39px "Figtree Variable"', 'Research');
    return faces.some(face => face.status === 'loaded');
  });
  expect(loaded).toBe(true);
});

test('map and diagram labels stay separate and fit their panels', async ({page}) => {
  const issues: string[] = [];
  for (const route of ['./','outputs/']) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320,375,390,750,751,761,975,976,1050,1100,1200,1440,1920]) {
      await page.setViewportSize({width,height:900});
      const errors = await page.evaluate(() => {
        const labels = Array.from(document.querySelectorAll('.map-label, .network li'));
        const violations: string[] = [];
        const title = document.querySelector('.outputs h1');
        if (title && title.textContent?.includes('\n')) {
          const lines = Math.round(title.getBoundingClientRect().height/parseFloat(getComputedStyle(title).lineHeight));
          if (lines!==title.textContent.trim().split('\n').length) violations.push('check Outputs headline breaks');
        }
        for (const [i, label] of labels.entries()) {
          const box = label.getBoundingClientRect();
          for (const next of labels.slice(i+1)) {
            const other = next.getBoundingClientRect();
            const x = Math.min(box.right,other.right) - Math.max(box.left,other.left);
            const y = Math.min(box.bottom,other.bottom) - Math.max(box.top,other.top);
            if (x>1 && y>1) violations.push(label.className+' overlaps '+next.className);
          }
          for (const text of label.querySelectorAll('h3, p, span:last-child')) {
            const range = document.createRange();
            range.selectNodeContents(text);
            const ink = range.getBoundingClientRect();
            if (ink.top<box.top-2 || ink.bottom>box.bottom+2 || ink.left<box.left-2 || ink.right>box.right+2) {
              violations.push(label.className+' clips '+text.textContent);
            }
          }
        }
        return violations;
      });
      issues.push(...errors.map(issue => route+' at '+width+'px '+issue));
    }
  }
  expect(issues).toEqual([]);
});

test('the preview grid follows the layout without moving content', async ({page}) => {
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  const title = page.locator('h1');
  const before = await title.boundingBox();
  const panel = page.getByRole('region', {name:'Typography inspector'});
  const show = page.getByRole('button', {name:'Show typography overlay'});
  await expect(panel).toBeHidden();
  await show.click();
  await expect(panel).toBeVisible();
  expect(await title.boundingBox()).toEqual(before);
  await expect(panel.locator('#type-font')).toHaveText('Montserrat · 750');
  for (const [width, count, gap] of [[320,4,16],[760,4,16],[761,8,20],[1000,8,20],[1001,12,24],[1366,12,24]]) {
    await page.setViewportSize({width,height:800});
    await expect(panel.locator('#grid-info')).toContainText(count+' columns · '+gap+' px gap');
    const geometry = await page.evaluate(() => {
      const bounds = document.querySelector('.site-header')!.getBoundingClientRect();
      const columns = [...document.querySelectorAll('#type-guides i')].map(e=>e.getBoundingClientRect()).filter(r=>r.height>0);
      return {
        count: columns.length, gap: columns[1].left - columns[0].right,
        start: columns[0].left - bounds.left, end: columns.at(-1)!.right - bounds.right,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(geometry.count).toBe(count);
    expect(geometry.start).toBeCloseTo(0,1);
    // Firefox rounds each fractional track separately across the 12 columns.
    expect(Math.abs(geometry.end)).toBeLessThan(.25);
    expect(geometry.gap).toBeCloseTo(gap,1);
    expect(geometry.overflow).toBe(0);
  }
  await panel.getByRole('button',{name:'Baseline'}).click();
  await expect(page.locator('#type-guides')).toHaveCSS('background-image','none');
  await page.getByRole('navigation',{name:'Main'}).getByRole('link',{name:'About'}).click();
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('button',{name:'Baseline'})).toHaveAttribute('aria-pressed','false');
  await title.hover();
  await expect(panel.locator('#type-font')).toContainText('Figtree');
  await panel.getByRole('button',{name:'Columns'}).click();
  await expect(page.locator('#type-guides .wrap')).toBeHidden();
  await panel.getByRole('button',{name:'Move inspector to top'}).click();
  expect((await panel.boundingBox())!.y).toBeLessThan(32);
  await panel.getByRole('button',{name:'Collapse typography inspector'}).click();
  await expect(panel.locator('#measurements')).toBeHidden();
  await panel.getByRole('button',{name:'Expand typography inspector'}).click();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page.locator('[data-type-target]')).toHaveCount(0);
  await page.reload();
  await expect(show).toBeVisible();
  await expect(panel).toBeHidden();
});

test('the inspector reads real text and leaves navigation usable', async ({page},testInfo) => {
  await page.goto('./');
  await page.locator('#show-type').click();
  const intro = page.locator('.home-hero .lead');
  if (testInfo.project.use.hasTouch) await intro.tap();
  else await intro.hover();
  await expect(page.locator('#type-role')).toHaveText('P');
  await expect(page.locator('#type-font')).toHaveText('Inter · 400');
  await expect(page.locator('#type-ink')).toHaveText('#152B50');
  const contact = page.locator('.site-header').getByRole('link',{name:'Get in touch'});
  if (await page.locator('.menu-button').isVisible()) {
    await page.locator('.menu-button').click();
    await expect(page.locator('#type-tools')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('#type-tools')).toBeVisible();
    await page.locator('.menu-button').click();
  }
  await contact.focus();
  await expect(page.locator('#type-role')).toHaveText('A');
  await contact.click();
  await expect(page.locator('#contact')).toBeInViewport();
  await page.getByRole('button',{name:'Close typography overlay'}).click();
  await expect(page.locator('#type-tools')).toBeHidden();
});

test('live specimens match actual page titles and update with the viewport', async ({page}) => {
  await page.goto('./');
  await page.getByRole('link',{name:'Style guide'}).click();
  await expect(page).toHaveURL(/\/style-guide\/$/);
  const glyphs = page.locator('#glyphs');
  for (const face of ['Montserrat','Inter','Figtree']) {
    const button = page.getByRole('button',{name:face,exact:true});
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed','true');
    await expect(glyphs).toHaveCSS('font-family',new RegExp('^["\']?'+face));
  }
  for (const width of [390,1280]) {
    await page.setViewportSize({width,height:880});
    await expect(page.locator('#screen-width')).toContainText(width+' px');
    const sizes = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-sample]')].map(sample => {
      const style = getComputedStyle(sample);
      const px = (value:string) => Math.round(parseFloat(value)*10)/10;
      return {
        observed: sample.closest('.type-row')!.querySelector('.values')!.textContent,
        expected: px(style.fontSize)+' / '+px(style.lineHeight)+' px',
      };
    }));
    expect(sizes.length).toBeGreaterThan(8);
    for (const {observed,expected} of sizes) expect(observed).toEqual(expected);
  }
  const metrics = (selector:string) => page.locator(selector).evaluate(el => {
    const {fontFamily,fontSize,fontWeight,letterSpacing,lineHeight} = getComputedStyle(el);
    return {fontFamily,fontSize,fontWeight,letterSpacing,lineHeight};
  });
  const title = await metrics('[data-sample].type-title');
  const lead = await metrics('[data-sample].lead');
  for (const route of ['about/','people/','news-events/','outputs/']) {
    await page.goto(route);
    expect(await metrics('main h1'), route).toEqual(title);
    expect(await metrics('.page-hero .lead'), route).toEqual(lead);
  }
});
