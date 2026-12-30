export const release = __RELEASE__;
export const today = __BUILD_DAY__;

// All local paths, including icons, JSON and form destinations, respect subpath hosting.
export function url(path = '') {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
}

export const navigation = [
  { path: '', label: 'Home' },
  { path: 'about/', label: 'About' },
  { path: 'people/', label: 'People' },
  { path: 'news-events/', label: 'News & Events' },
  { path: 'outputs/', label: 'Outputs' },
] as const;

export const partners = {
  EE: { country: 'Estonia', name: 'University of Tartu', image: 'tartu-stacked.png', reversed: 'tartu-stacked-white.svg', website: 'https://ut.ee/en' },
  FI: { country: 'Finland', name: 'CSC – IT Center for Science', image: 'csc.svg', reversed: 'csc-white.png', website: 'https://csc.fi/en/' },
  NL: { country: 'Netherlands', name: 'Health-RI', image: 'health-ri.svg', reversed: 'health-ri-white.svg', website: 'https://www.health-ri.nl/' },
} as const;
export type Partner = keyof typeof partners;
export const partnerCodes = Object.keys(partners) as Partner[];

export function prettyDate(date: string, short = false) {
  const value = new Date(date+'T12:00Z').toLocaleDateString('en-GB', {
    day: 'numeric', month: short ? 'short' : 'long', year: 'numeric', timeZone: 'UTC',
  });
  // Use three-letter month labels consistently in the compact calendar.
  return short ? value.replace(' Sept ', ' Sep ') : value;
}

export function dateRange(from: string, to?: string) {
  if (!to || from === to) return { days: String(+from.slice(-2)), month: prettyDate(from,true).split(' ').slice(1).join(' '), long: prettyDate(from) };
  const sameMonth = from.slice(0,7) === to.slice(0,7);
  const days = +from.slice(-2) + '–' + +to.slice(-2);
  if (!sameMonth) return { days: prettyDate(from,true), month: '– ' + prettyDate(to,true), long: prettyDate(from) + ' – ' + prettyDate(to) };
  return { days, month: prettyDate(from,true).split(' ').slice(1).join(' '), long: +from.slice(-2) + '–' + prettyDate(to) };
}
