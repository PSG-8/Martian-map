// Gate for the workshop guide: participants see it only when the presenter opens it.
export const config = { matcher: ['/workshop', '/workshop.html'] };

const SB = 'https://fggepzkvpidqfbmrqjgb.supabase.co';
const KEY = 'sb_publishable_NBC3OhgS38OpxGj8EzZ6qA_HGFqGsKp';

function readCookie(req, name) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : '';
}

export default async function middleware(req) {
  const url = new URL(req.url);
  const pv = url.searchParams.get('pv') || '';
  const pass = (pv || readCookie(req, 'po_pv')).slice(0, 128);
  let gate = { open: false, admin: false };
  try {
    const r = await fetch(SB + '/rest/v1/rpc/content_gate', {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ pass })
    });
    if (r.ok) gate = await r.json();
  } catch (e) { /* fail closed: if the check fails, the guide stays locked */ }

  if (pv) {
    const back = new URL('/workshop', url);
    const h = new Headers({ Location: back.toString(), 'Cache-Control': 'no-store' });
    if (gate.admin) h.append('Set-Cookie', 'po_pv=' + encodeURIComponent(pv) + '; Path=/; Max-Age=43200; HttpOnly; Secure; SameSite=Lax');
    return new Response(null, { status: 307, headers: h });
  }
  if (gate.open || gate.admin) return new Response(null, { headers: { 'x-middleware-next': '1' } });
  return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/locked', url).toString() } });
}
