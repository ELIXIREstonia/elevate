import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const status = z.enum(['draft','example','approved']).default('draft');
const partner = z.enum(['EE','FI','NL']);
const date = z.iso.date();
const link = z.url({ protocol: /^https$/ });
const links = z.array(z.object({ label: text, url: link })).default([]);
const work = reference('workPackages');
const collection = (dir: string, pattern = '**/*.md') => glob({ base: './content/' + dir, pattern });

const settings = defineCollection({
  loader: file('content/site.yaml'),
  schema: z.object({
    status, tagline: text, description: text, period: text,
    email: z.email().optional(), grant: text.optional(),
    zenodo: link.optional(), github: link.optional(), linkedin: link.optional(), youtube: link.optional(),
  }),
});

const pages = defineCollection({
  loader: collection('pages', '*.yaml'),
  schema: z.object({
    status, label: text, title: text, intro: text,
    motto: z.array(text).default([]),
    themes: z.array(z.object({title:text, description:text})).length(3).optional(),
    partnership: text.optional(),
    committee: text.optional(), advisory: text.optional(),
    diagram: z.object({title:text, description:text}).optional(),
    callout: z.object({title:text, description:text}).optional(),
  }),
});

const workPackages = defineCollection({
  loader: collection('work-packages'),
  schema: z.object({
    status, title: text, number: z.number().int().positive(),
    leads: z.array(partner).min(1), months: text, tasks: z.array(text).min(1),
  }),
});

const people = defineCollection({
  loader: collection('people', '*.yaml'),
  schema: ({ image }) => z.object({
    status, name: text, role: text, partner: partner.optional(), organisation: text.optional(),
    group: z.enum(['team','steering','advisory']), order: z.number().int().default(100),
    photo: image().optional(), focus: text.optional(), packages: z.array(work).default([]),
    linkedin: link.optional(), orcid: link.optional(), github: link.optional(), email: z.email().optional(),
  }).refine(d => d.organisation || d.partner, { message: 'A profile needs a partner or an organisation.' }),
});

const news = defineCollection({
  loader: collection('news'),
  schema: ({ image }) => z.object({
    status, title: text, date, summary: text, category: text,
    author: z.union([text, z.object({ profile: reference('people') })]),
    image: image().optional(), hero: image().optional(), alt: text.optional(), tags: z.array(text).default([]),
    inset: image().optional(), caption: text.optional(),
    followUp: z.object({title:text, paragraphs:z.array(text).min(1), image:image().optional(), caption:text.optional()}).optional(),
    quote: z.object({ text, by: text }).optional(), links,
  }),
});

const activity = {
  status, title: text, date, end: date.optional(), summary: text, location: text,
  format: z.enum(['In person','Online','Hybrid']), organiser: text, alt: text.optional(),
  role: z.enum(['Organiser','Participant','Co-organiser']).default('Organiser'), links,
  registration: link.optional(), deadline: date.optional(),
};
const datesAreValid = (a: {date:string; end?:string; deadline?:string}) =>
  (!a.end || a.end >= a.date) && (!a.deadline || a.deadline <= (a.end || a.date));

const events = defineCollection({
  loader: collection('events'),
  schema: ({ image }) => z.object({
    ...activity, image: image().optional(), type: text, website: link.optional(),
    participation: text.optional(),
    contributions: z.array(z.object({ kind: text, title: text, when: text.optional() })).default([]),
  }).refine(datesAreValid, { message: 'Check the start, end and registration dates.' }),
});

const training = defineCollection({
  loader: collection('training'),
  schema: ({ image }) => z.object({
    ...activity, image: image().optional(), type: z.literal('Training').default('Training'),
    time: text, duration: text, audience: text, language: text, style: text,
    outcomes: z.array(text).min(1), trainers: z.array(reference('people')).default([]),
  }).refine(datesAreValid, { message: 'Check the start, end and registration dates.' }),
});

const outputs = defineCollection({
  loader: collection('outputs','*.yaml'),
  schema: z.object({
    status, title: text, summary: text, year: z.number().int(), category: text, package: work,
    order: z.number().int().default(100), links,
  }),
});

export const collections = { settings, pages, workPackages, people, news, events, training, outputs };
