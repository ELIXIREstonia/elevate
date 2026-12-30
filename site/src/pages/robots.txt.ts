import type { APIRoute } from 'astro';
import { release } from '../lib/site';

export const GET: APIRoute = () => new Response(
  'User-agent: *\n'+ (release ? 'Allow: /\n' : 'Disallow: /\n'),
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
