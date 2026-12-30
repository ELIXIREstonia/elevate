// Regenerate the static European partner map with npm run map. No map tiles or runtime libraries.
import { readFile, writeFile } from 'node:fs/promises';
import { geoCentroid, geoMercatorRaw, geoProjection, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

const atlas = JSON.parse(await readFile('node_modules/world-atlas/countries-50m.json', 'utf8'));
// Miller cylindrical projection with a slightly wider scale along the parallels.
const projection = geoProjection((lambda,phi) => [lambda * 1.2, geoMercatorRaw(lambda,phi * .8)[1] / .8])
  .center([5.4,52.15]).scale(365).translate([154,222])
  .clipExtent([[0,0],[460,424]]).precision(0.35);
const path = geoPath(projection).digits(1);
const pins = [
  { id: '246', country: 'Finland', position: [24.0,61.6], lineEnd: 88 },
  { id: '233', country: 'Estonia', position: [25.75,58.65], lineEnd: 173 },
  { id: '528', country: 'Netherlands', position: [5.4,52.15], lineEnd: 262 },
];

const shapes = [];
const focus = [];
for (const country of feature(atlas, atlas.objects.countries).features) {
  // Keep the frame on Europe and the Mediterranean. Syria (760) falls across the lower edge.
  const [longitude,latitude] = geoCentroid(country);
  if (latitude < 34.5 || country.id === '760' || longitude > 47 || longitude < -25) continue;
  const d = path(country);
  if (!d) continue;
  const isPartner = pins.some(pin => pin.id === country.id);
  (isPartner ? focus : shapes).push('<path d="' + d + '"/>');
}
if (focus.length !== pins.length) throw Error('A partner shape is missing.');
const [finland,,netherlands] = pins.map(pin => projection(pin.position).map(Math.round));
const bridge = 'M' + netherlands.join(' ') + ' Q' + (netherlands[0]+34) + ' ' + (finland[1]-34) + ' ' + finland.join(' ');
const connectors = pins.map(({position,lineEnd,country}) => {
  const [x,y] = projection(position).map(Math.round);
  console.log(country,x,y);
  const c = country === 'Netherlands' ? y-62 : country==='Finland' ? y-32 : y-3;
  return '<path d="M' + x + ' ' + y + ' C' + (x+64) + ' ' + c + ' 357 ' + lineEnd + ' 411 ' + lineEnd + '"/>' +
    '<circle cx="' + x + '" cy="' + y + '" r="4.3" fill="white" stroke-width="2.8"/>';
}).join('\n');

const graphic = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 424" fill="none">
<!-- Natural Earth, via world-atlas. See map-licence.txt. -->
<defs>
 <radialGradient id="sky" cx="65%" cy="49%" r="62%"><stop stop-color="#fbfdff"/><stop offset=".53" stop-color="#eff7ff"/><stop offset="1" stop-color="#e5f2fd"/></radialGradient>
 <linearGradient id="land" gradientUnits="userSpaceOnUse" x1="0" y1="330" x2="420" y2="60"><stop stop-color="#b7d0e7"/><stop offset="1" stop-color="#e2eef9"/></linearGradient>
 <linearGradient id="ember" x1="0" x2=".95" y1="1" y2="0"><stop stop-color="#fe5c00"/><stop offset="1" stop-color="#ff9211"/></linearGradient>
 <linearGradient id="fade"><stop stop-color="white" offset=".8"/><stop stop-color="white" stop-opacity="0" offset="1"/></linearGradient>
 <mask id="east"><rect width="460" height="424" fill="url(#fade)"/></mask>
 <path id="shape" d="M3 261C12 145 121 43 257 12C402-20 558 23 600 145C643 269 529 371 374 408C217 446 -6 410 3 261Z"/>
 <clipPath id="window"><use href="#shape" transform="scale(.915 1)"/></clipPath>
</defs>
<use href="#shape" fill="url(#sky)" transform="scale(.915 1)"/>
<g clip-path="url(#window)" stroke="#f5fbff" stroke-width=".72" stroke-linejoin="round">
 <g fill="url(#land)" mask="url(#east)">${shapes.join('\n')}</g>
 <g fill="url(#ember)" stroke="url(#ember)" stroke-width="1.1">${focus.join('\n')}</g>
</g>
<g stroke="#ff780e" stroke-width="1.55" stroke-linecap="round"><path d="${bridge}"/>${connectors}</g>
</svg>`;
await writeFile('public/graphics/europe.svg', graphic);
await writeFile('public/graphics/map-licence.txt', 'Natural Earth public domain map data. https://www.naturalearthdata.com/\n\nworld-atlas\n'+await readFile('node_modules/world-atlas/LICENSE','utf8'));
