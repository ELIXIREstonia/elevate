import { test, expect } from '@playwright/test';

test.beforeEach(async({page})=>{
  await page.goto('./');
});

test('navigation and keyboard search reach a work package', async ({page})=>{
  const menu = page.getByRole('button',{name:'Open navigation'});
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.getByRole('navigation',{name:'Main'})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await menu.click();
  }
  await page.getByRole('navigation',{name:'Main'}).getByRole('link',{name:'About'}).click();
  await expect(page).toHaveURL(/\/about\/$/);
  const wp = page.locator('#wp3');
  await wp.locator('summary').click();
  await expect(wp.getByText('Main tasks')).toBeVisible();
  await wp.locator('summary').click();
  await expect(wp.getByText('Main tasks')).toBeHidden();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const search = dialog.getByRole('searchbox');
  await search.fill('NO-MATCH-9876');
  await expect(dialog.getByRole('status')).toContainText('No matches');
  await search.fill('WP3');
  await search.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/about\/#wp3$/);
  await expect(wp.getByText('Main tasks')).toBeVisible();
});

test('search finds a hidden profile, including when a filter is active', async({page})=>{
  await page.goto('people/');
  const team=page.locator('#team-members article');
  test.skip((await team.count())<7 || !(await page.locator('#sofia-koski').count()), 'Requires preview directory');
  const all=await team.count();
  const visible=page.locator('#team-members article:visible');
  await expect(visible).toHaveCount(6);
  await page.getByRole('button',{name:'Show more team members'}).click();
  await expect(visible).toHaveCount(all);
  await page.getByRole('button',{name:'Show fewer team members'}).click();
  await expect(visible).toHaveCount(6);
  await page.getByRole('button',{name:'Estonia'}).click();
  await expect(page.locator('#team-members article:visible:not([data-country="EE"])')).toHaveCount(0);
  await expect(visible.first()).toBeVisible();
  const trigger=page.getByRole('button',{name:'Search the site'});
  await trigger.click();
  await page.getByRole('searchbox').fill('Sofia Koski');
  await page.getByRole('dialog').getByRole('link',{name:/Sofia Koski/}).click();
  await expect(page.locator('#sofia-koski')).toBeVisible();
  await expect(page.locator('#sofia-koski')).toBeInViewport();
  await page.locator('#sofia-koski').getByRole('link',{name:'WP2'}).click();
  await expect(page).toHaveURL(/about\/#wp2$/);
  await expect(page.locator('#wp2 .package-detail')).toBeVisible();
});

test('search closes on escape, contact link targets the local footer', async ({page})=>{
  const search=page.getByRole('button',{name:'Search the site'});
  await search.click();
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.goto('outputs/');
  const packages = page.getByRole('main').getByRole('link',{name:'View work packages'});
  if (await packages.count()) {
    await packages.click();
    await expect(page.locator('#work-packages')).toBeInViewport();
    await page.goto('outputs/');
  }
  const contact = page.getByRole('main').getByRole('link',{name:'Get in touch'});
  if (await contact.count()) await contact.click();
  else {
    await page.setViewportSize({width:1100,height:900});
    await page.locator('.contact-button').click();
  }
  await expect(page.locator('#contact')).toBeInViewport();
});

test('event archive, training, trainer and event navigation',async ({page})=>{
  await page.getByRole('link',{name:'See all events'}).click();
  await expect(page).toHaveURL(/events\/$/);
  test.skip(!(await page.locator('a[href*="introduction-to-rdm"]').count()), 'Requires sample course');
  const filter=page.getByRole('combobox');
  await filter.selectOption('Training');
  await expect(page.locator('.event-card:visible')).toHaveCount(1);
  await page.getByRole('link',{name:'Introduction to Research Data Management'}).click();
  await expect(page.locator('main h1')).toContainText('Introduction');
  await page.getByRole('link',{name:'Course details'}).click();
  await expect(page.locator('#course-details')).toBeInViewport();
  await expect(page.getByRole('link',{name:'Register now'})).toHaveCount(0);
  await page.getByRole('link',{name:'Aino Salmi'}).click();
  await expect(page.locator('#aino-salmi')).toBeInViewport();
  await page.goto('events/');
  await filter.selectOption('Conference');
  await page.getByRole('link',{name:/Fellowship of the Data/}).click();
  await expect(page.locator('main h1')).toContainText('Fellowship');
  await expect(page.locator('main')).toContainText('Workshop');
  const sessions=page.getByRole('link',{name:'Our sessions'});
  if(await sessions.count()){
    await sessions.click();
    await expect(page.locator('#participation')).toBeInViewport();
  }
});

test('news filters and related articles navigate correctly',async({page})=>{
  await page.getByRole('link',{name:'See all news'}).click();
  await expect(page).toHaveURL(/news\/$/);
  test.skip(!(await page.locator('a[href*="project-kick-off"]').count()), 'Requires sample story');
  await page.getByRole('combobox').selectOption('Project news');
  await expect(page.locator('.news-card:visible')).toHaveCount(2);
  await page.getByRole('link',{name:/officially kicks off/}).click();
  await expect(page.getByRole('heading',{name:'Related news'})).toBeVisible();
  const author = page.locator('.byline a');
  if (await author.count()) {
    const href = await author.getAttribute('href');
    await author.click();
    await expect(page.locator('#'+href!.split('#')[1])).toBeInViewport();
    await page.goBack();
  }
  const link=page.locator('.related h3 a').first();
  const title=await link.innerText();
  await link.click();
  await expect(page.locator('h1')).toHaveText(title);
});

test('content remains reachable without scripts',async({browser, baseURL})=>{
  const context = await browser.newContext({javaScriptEnabled:false,baseURL,viewport:{width:360,height:720}});
  const page = await context.newPage();
  await page.goto('people/');
  await expect(page.getByRole('navigation',{name:'Main'})).toBeVisible();
  await expect(page.locator('#team-members [hidden]')).toHaveCount(0);
  await expect(page.locator('.js-only:visible')).toHaveCount(0);
  await page.getByRole('link',{name:'About',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Work packages'})).toBeVisible();
  await context.close();
});
