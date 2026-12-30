import type { BeursBody, CheckpointBody, GokBody } from '../shared/index.ts';
import { Board } from './board';

export { Board };
export interface Env {
  BOARD: DurableObjectNamespace<Board>;
}
const MAX_BODY = 100_000;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);

  // Simple (text/plain) POSTs skip preflights, so check the Origin ourselves: only our own site (no Origin = not a browser).
  const origin = request.headers.get('Origin');
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== url.host)) return json({ error: 'Forbidden' }, 403);
  if (request.method !== 'POST' || !['/api/join', '/api/checkpoint', '/api/gok', '/api/beurs', '/api/markt'].includes(url.pathname)) return json({ error: 'Not found' }, 404);
  if (url.pathname === '/api/markt') return json(await env.BOARD.getByName('global').market()); // no body, no player: the same for everyone
  const text = await request.text();
  if (text.length > MAX_BODY) return json({ error: 'Too large' }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(text); } catch { return json({ error: 'Bad JSON' }, 400); }
  const board = env.BOARD.getByName('global');
  if (url.pathname === '/api/join') {
    const r = await board.join(body?.name, body?.av, request.headers.get('CF-Connecting-IP') ?? '');
    return r ? json(r) : json({ error: 'Too many new players from here' }, 429);
  }
  if (url.pathname === '/api/beurs') {
    const q = await board.beurs(body as unknown as BeursBody);
    return q === 'auth' ? json({ error: 'Unknown player' }, 401) : q === 'limit' ? json({ error: 'Enough trades today' }, 429) : q === 'bad' ? json({ error: 'Bad trade' }, 400) : q === 'closed' ? json({ error: 'Nelson is tired of it' }, 409) : json(q);
  }
  if (url.pathname === '/api/gok') {
    const g = await board.gok(body as unknown as GokBody);
    return g === 'auth' ? json({ error: 'Unknown player' }, 401) : g === 'limit' ? json({ error: 'Enough spins today' }, 429) : g === 'bad' ? json({ error: 'Bad spin' }, 400) : json(g);
  }
  const r = await board.checkpoint(body as unknown as CheckpointBody);
  return r === 'auth' ? json({ error: 'Unknown player' }, 401) : r === 'busy' ? json({ error: 'Too soon' }, 429) : r === 'bad' ? json({ error: 'Bad checkpoint' }, 400) : json(r);
}

export default { fetch: route };
