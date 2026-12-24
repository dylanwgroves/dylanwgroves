// Keeps encrypted bytes for the page at /present/, and nothing else. Everything is locked
// in the browser first, with a key that never comes here. Only someone holding that key can
// work out the pass below, which is stored here as a hash.
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

const ROOMS = {"710b1f3169766d7d3a2bf78056d9e81e7373afc0657e7f723e720a5e9bef28d8": "family", "5b7cbbf0ab21c3564d8d4c498587605ce581c46205f3e0f1255c1c65eca02e4f": "test"};
const KEY = /^(r-[a-f0-9]{40}|b-[a-f0-9]{40}-\d{1,2})$/;
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async req => {
  const pass = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const room = ROOMS[createHash('sha256').update(pass).digest('hex')];
  if (!room) return json({ error: 'no' }, 401);
  const store = getStore({ name: `present-${room}`, consistency: 'strong' });
  const key = new URL(req.url).searchParams.get('key');

  if (key === null && req.method === 'GET') return json({ items: (await store.list()).blobs.map(b => [b.key, b.etag]) });
  if (!KEY.test(key || '')) return json({ error: 'key' }, 400);

  if (req.method === 'GET') {
    const data = await store.get(key, { type: 'arrayBuffer' });
    return data ? new Response(data, { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' } }) : json({ error: 'missing' }, 404);
  }
  if (req.method === 'PUT') {
    const body = await req.arrayBuffer(), match = req.headers.get('x-match');
    if (!body.byteLength || body.byteLength > 4_000_000) return json({ error: 'size' }, 413);
    // "new" writes only if nothing is there; a tag writes only over that exact version.
    const done = await store.set(key, body, match === 'any' ? {} : match === 'new' ? { onlyIfNew: true } : { onlyIfMatch: match || '-' });
    return done.modified ? json({ tag: done.etag }) : json({ error: 'changed' }, 409);
  }
  if (req.method === 'DELETE' && key.startsWith('b-')) {
    await store.delete(key);
    return json({ ok: true });
  }
  return json({ error: 'method' }, 405);
};

export const config = { path: '/present-sync' };
