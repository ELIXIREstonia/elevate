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
        loaded('770 46px "Montserrat Variable"'),
        loaded('450 20px "Inter Variable"'),
        loaded('italic 450 16px "Inter Variable"'),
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
    const faces = await document.fonts.load('800 37px "Figtree Variable"', 'Research');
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
