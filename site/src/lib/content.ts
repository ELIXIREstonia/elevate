import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { release, today, url, partners } from './site';

export type Activity = CollectionEntry<'events'> | CollectionEntry<'training'>;
export type Profile = CollectionEntry<'people'>;
export type Article = CollectionEntry<'news'>;

export function viewable(entry: { data: { status: string } }) {
  return !release || entry.data.status === 'approved';
}

export async function setting() {
  const info = await getEntry('settings','project');
  if (!info || !viewable(info)) throw new Error('Review project settings in content/site.yaml first.');
  return info.data;
}

export async function page(id: string) {
  const entry = await getEntry('pages',id);
  if (!entry || !viewable(entry)) throw new Error('Review content/pages/' + id + '.yaml first.');
  return entry.data;
}

export async function stories() {
  const entries = await getCollection('news',viewable);
  return entries.sort((a,b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id));
}

export async function activities(): Promise<Activity[]> {
  const [events, courses] = await Promise.all([getCollection('events',viewable), getCollection('training',viewable)]);
  return [...events,...courses].sort((a,b) => a.data.date.localeCompare(b.data.date) || a.id.localeCompare(b.id));
}

export function isPast(entry: Activity) {
  return (entry.data.end ?? entry.data.date) < today;
}

export async function profiles() {
  const entries = await getCollection('people',viewable);
  return entries.sort((a,b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

export function institution(person: Profile) {
  return person.data.organisation ?? (person.data.partner && partners[person.data.partner].name);
}

export function byline(entry: Article, people: Profile[]) {
  const author = entry.data.author;
  if (typeof author === 'string') return { name: author, person: undefined };
  const person = people.find(p => p.id === author.profile.id);
  if (!person) throw new Error('Review author ' + author.profile.id + ' in ' + entry.id);
  return { name: person.data.name, person };
}

export async function workPackages() {
  const entries = await getCollection('workPackages',viewable);
  return entries.sort((a,b) => a.data.number - b.data.number);
}

export async function results() {
  const entries = await getCollection('outputs',viewable);
  return entries.sort((a,b) => a.data.order - b.data.order || b.data.year - a.data.year);
}

export function detail(entry: Activity | Article) {
  return url(entry.collection + '/' + entry.id + '/');
}
