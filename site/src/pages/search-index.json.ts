import type { APIRoute } from 'astro';
import { page, activities, profiles, institution, byline, stories, workPackages, results, detail } from '../lib/content';
import { navigation, url, prettyDate, partners } from '../lib/site';
import type { SearchItem } from '../lib/search';

export const GET: APIRoute = async () => {
  const links: SearchItem[] = [];
  for (const {path,label} of navigation) {
    const data = await page(path.split('/')[0] || 'home');
    links.push({ title: label, href: url(path), kind:'Page', text: data.title + ' ' + data.intro });
  }
  for(const entry of await activities()) {
    const d = entry.data;
    links.push({ title:d.title, href:detail(entry), kind:d.type,
      text:[d.summary, d.location, prettyDate(d.date), d.organiser, entry.body,
        entry.collection === 'training' ? entry.data.outcomes.join(' ') : entry.data.contributions.map(x=>x.title).join(' ')].join(' ') });
  }
  const people = await profiles();
  for(const entry of await stories()) {
    const d = entry.data;
    links.push({title:d.title, href:detail(entry), kind:'News', text:[d.summary,d.category,d.tags.join(' '),byline(entry,people).name,entry.body,d.followUp?.title,d.followUp?.paragraphs.join(' '),d.quote?.text].join(' ')});
  }
  for(const person of people) {
    const d = person.data;
    links.push({title:d.name, href:url('people/#'+person.id), kind:'People',
      text:[d.role, institution(person), d.partner && partners[d.partner].country, d.focus, d.packages.map(p=>p.id).join(' ')].join(' ')});
  }
  for(const wp of await workPackages()) {
    links.push({title:'WP'+wp.data.number+' · '+wp.data.title, href:url('about/#'+wp.id), kind:'Work package', text:[wp.body,...wp.data.tasks].join(' ')});
  }
  for(const output of await results()) {
    links.push({title:output.data.title, href:url('outputs/#'+output.id), kind:output.data.category, text:output.data.summary+' '+output.data.package.id});
  }
  links.push({title:'Get in touch', href:url('#contact'),kind:'Contact',text:'Contact information email'});
  return new Response(JSON.stringify(links), { headers:{'Content-Type':'application/json; charset=utf-8'} });
};
