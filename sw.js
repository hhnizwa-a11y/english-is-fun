/* Service worker of the web app: keeps every file on the device so the app opens with no connection.
   The cache name changes whenever any file changes (tools/web.mjs writes the version), which replaces the old copy. */
const C = 'rl-2b3668a7a4', FONTS = 'rlfonts', VOICE = 'eif-voice-1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'logo.webp', 'u1.html', 'u2.bin', 'u5.bin', 'u6.bin', 'u7.bin', 'u8.bin', 'u9.bin', 'English-is-fun.html', 'parent.html', 'gp/golden-press.css', 'gp/golden-press.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'parent.webmanifest', 'icons/parent-192.png', 'icons/parent-512.png', 'icons/parent-maskable-512.png', 'icons/parent-apple.png',
  ...Array.from({ length: 10 }, (_, i) => ['medals/m' + (i + 1) + '.webp', 'medals/t' + (i + 1) + '.webp']).flat(),
  /* the units' pictures: on each unit's card (c) and behind its first slide (b) */
  ...Array.from({ length: 9 }, (_, i) => ['bg/b' + (i + 1) + '.webp', 'bg/c' + (i + 1) + '.webp']).flat()];
/* the licence list comes with the install, or a code that was known at the very first visit would find the units locked at the next
   opening without a connection. Only the list may fail (then the app installs without it); a file of the app that fails stops the install.
   A page of the hosting in the list's place is no list: kept, it would hide the good one of the version before (Codex NEW-10). The list
   is kept with the moment at which it was asked for (x-at), and of two lists the one that was asked for later stays: an answer that comes late does not go over the answer to a
   newer question, here, in the fetch below, and when that one came to a page (Codex NEW-11). A moment that is still to come is none: the clock was put back */
let line9 = Promise.resolve();
const keep9 = (t, at) => line9 = line9.then(async () => { const c = await caches.open(C), x = await c.match('lic.json'), was = x ? +x.headers.get('x-at') || 0 : 0;
  if (was <= at || was > Date.now()) await c.put('lic.json', new Response(t, { headers: { 'content-type': 'application/json', 'x-at': String(at) } })); }).catch(() => {});
/* the text of an answer, told as it comes, so that a slow line that goes on sending is not given up */
const whole = async (x, tell) => { tell(); if (!x.body || !x.body.getReader) return x.text(); const b = x.body.getReader(), d = new TextDecoder(); let t = '';
  for (;;) { const y = await b.read(); tell(); if (y.done) return t + d.decode(); t += d.decode(y.value, { stream: true }); } };
/* What stands in the head of a page keeps it white until it has come: the golden layer of the buttons (../gp/golden-press.css?v=…, whose address carries the hash of its content) and the style
   sheet of the fonts. On a network that is connected but does not answer that took minutes (2026-12-26). The layer comes with the install; its tags are put into the page after the build, so its
   addresses are read from the page itself. With no copy on the device the page goes on without it after three seconds, and an answer that comes later is kept for the next time.
   A layer that is on the device is asked for again behind the page, so that one that was published without the app is there at the next visits, as it was before */
const GOLD = /\/gp\/golden-press\.(css|js)$/, SHEET = 'fonts.googleapis.com';
const gold = c => Promise.race([c.match('index.html').then(x => x.text()).then(t => Promise.all((t.match(/(\.\.\/)?gp\/golden-press\.(css|js)\?v=\w+/g) || []).map(a => c.add(a)))), new Promise(z => setTimeout(z, 20000))]).catch(() => {});
const inHead = (e, store, u) => { const r = e.request, good = y => y.type === 'opaque' || y.ok && /css|javascript/.test(y.headers.get('content-type') || ''); e.respondWith(caches.open(store).then(async c => { const x = await c.match(r) || await c.match(u.origin + u.pathname); if (x && store !== C) return x;
  const old = () => c.match(r, { ignoreSearch: true }).catch(() => {}).then(y => y || new Response('', { headers: { 'content-type': u.pathname.endsWith('.js') ? 'text/javascript' : 'text/css' } }));
  const net = fetch(r).then(async y => { if (good(y)) await c.put(r, y.clone()).catch(() => {}); return y; }); try { e.waitUntil(net.catch(() => {})); } catch (z) {}
  if (x) return x;
  return Promise.race([net.then(y => good(y) ? y : old(), old), new Promise(z => setTimeout(() => z(old()), 3000))]); })); };
/* units in their new form carry their pictures (4 to 5 MB each): from unit 3 on, a unit is no part of the install. It is fetched when it is opened
   for the first time and kept in a store of its own, so that an update of the app does not fetch it again. LATE says which file belongs to this
   version: the mark that the page asks for (?v=…) and the beginning of the file's own hash. What comes is kept only when it is that very file: while a new version is being
   put on the site, a server may still give the older one. An older page that is still open asks with another mark: it gets the file it came with, and
   nothing of it is stored. Which copy is the older one is told by the order in which the versions of the app took over on this device (ORDER, written at
   each takeover), not by the time a copy arrived: a slow download may end after a newer one. Only the version that took over last tidies: it removes the
   others once its own copy is here, and while another window is open it keeps the one before it. */
const UNITS = 'eif-units-1', LATE = {"3":["u70TgdOy","ad749a54a7ac4d3c"],"4":["pdlKZ0my","1238a937d8483bb8"]};
const unitOf = u => { const m = /\/u(\d+)\.bin$/.exec(u.pathname); return m && LATE[m[1]] ? m[1] : ''; };
const LATEKEEP = async (c, r, y, n) => { const b = await y.arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join(''); if (h.startsWith(LATE[n][1])) await c.put(r, new Response(b, { headers: { 'content-type': 'application/octet-stream', 'content-length': String(b.byteLength) } })); };
const LATEGET = (r, n, v, hold) => caches.open(UNITS).then(c => c.match(r).then(async x => { if (x) return x;
  if (v !== LATE[n][0]) { for (const k of (await OLDS()).reverse()) { const y = await (await caches.open(k)).match('u' + n + '.bin'); if (y) return y; } return fetch(r); }
  const y = await fetch(r); if (y.ok) hold(LATEKEEP(c, r, y.clone(), n).catch(() => {})); return y; }));
const ORDER = './unit-order.json', LATEORD = c => c.match(ORDER).then(r => r ? r.json() : {}).catch(() => ({}));
const LATEACT = () => caches.open(UNITS).then(async c => { const o = await LATEORD(c); for (const n in LATE) o[n] = [...(o[n] || []).filter(v => v !== LATE[n][0]), LATE[n][0]].slice(-6); await c.put(ORDER, new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json' } })); }).catch(() => {});
/* the copies are listed before the order is read: a copy of a newer version can only be in the list when that version is already in the order */
const LATETIDY = id => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => { const others = ws.some(w => w.url.startsWith(self.registration.scope) && w.id !== id);
  return caches.open(UNITS).then(async c => { const ks = await c.keys(), o = await LATEORD(c), mark = k => new URL(k.url).searchParams.get('v');
    await Promise.all(Object.keys(LATE).map(n => { const L = o[n] || [], own = LATE[n][0], mine = ks.filter(k => unitOf(new URL(k.url)) === n); if (L[L.length - 1] !== own || !mine.some(k => mark(k) === own)) return;
      const before = others ? L.slice(0, -1).reverse().find(v => mine.some(k => mark(k) === v)) : ''; return Promise.all(mine.filter(k => mark(k) !== own && mark(k) !== before).map(k => c.delete(k))); })); }); }).catch(() => {});
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.all([c.addAll(CORE.map(f => new Request(f, { cache: 'no-cache' }))).then(() => gold(c)), Promise.race([(at => fetch('lic.json', { cache: 'no-store' }).then(async x => { const t = await x.text(); if (!x.ok) throw new Error('lic'); JSON.parse(t);
  await keep9(t, at); }).catch(() => {}))(Date.now()), new Promise(z => setTimeout(z, 20000))])])).then(() => self.skipWaiting())));
/* the list that a page had read before this worker was in charge (src/shell.html, lend) */
self.addEventListener('message', e => { const d = e.data; if (d && typeof d.lic === 'string') e.waitUntil(keep9(d.lic, +d.at || 0)); });
/* unit-heal (shared/unit-heal, 2026-12-23): a page that was open before this version keeps working with the files it came
   with. The older stores used to be removed at once, and the units of a page still open then met files that were not
   theirs. They go when no older page is open any more: a few seconds after the next opening (two at most are kept).
   Stores are listed in the order they were made, and only those before this version's own are older: the one after it is
   the next version, still coming in, and must not be touched. */
const OLDS = () => caches.keys().then(ks => ks.slice(0, Math.max(0, ks.indexOf(C))).filter(k => k.startsWith('rl-') && k !== C));
const TIDY = id => Promise.all([OLDS(), self.clients.matchAll({ type: 'window', includeUncontrolled: true })]).then(([ks, ws]) => {
  const n = ws.filter(w => w.url.startsWith(self.registration.scope) && w.id !== id).length, keep = n > (id === undefined ? 1 : 0) ? 2 : 0;
  return Promise.all(ks.slice(0, Math.max(0, ks.length - keep)).map(k => caches.delete(k))); });
/* the licence list is no part of the install: without the older version's copy, a first opening with no connection after
   an update found the units locked */
const CARRY = () => Promise.all([caches.open(C), OLDS()]).then(async ([c, ks]) => { if (await c.match('lic.json')) return;
  for (const k of ks.reverse()) { const x = await (await caches.open(k)).match('lic.json'); if (x) return c.put('lic.json', x); } }).catch(() => {});
self.addEventListener('activate', e => e.waitUntil(CARRY().then(LATEACT).then(() => TIDY('')).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (GOLD.test(u.pathname) && u.origin === location.origin) return inHead(e, C, u);
  if (u.hostname === SHEET) return inHead(e, FONTS, u);
  if (u.origin === location.origin) {
    if (r.mode === 'navigate') e.waitUntil(new Promise(z => setTimeout(z, 4000)).then(() => Promise.all([TIDY(e.resultingClientId || undefined), LATETIDY(e.resultingClientId || undefined)])));
    if (u.searchParams.has('fresh')) return;   /* the page asks for the site's own copy of a unit */
    /* a unit asked for with no mark (?v=…): the page is of a version before the marks, so its own, older file comes first */
    if (/\/u\d+\.bin$/.test(u.pathname) && !u.search) {
      e.respondWith(OLDS().then(async ks => { for (const k of [...ks, C]) { const x = await (await caches.open(k)).match(r); if (x) return x; } return fetch(r); }));
      return;
    }
    const late = unitOf(u); if (late) { e.respondWith(LATEGET(r, late, u.searchParams.get('v'), p => e.waitUntil(p))); return; }
    /* the licence list and the one-file app (which carries the list): the newest one when there is a connection (so a new or cancelled code takes effect).
       The saved one when there is none, when the server answers with an error, and when it has not answered within four seconds (a phone on a network without internet
       waits for minutes). An answer that comes later is kept for the next time */
    const f = u.pathname.split('/').pop();
    if (f === 'lic.json' || f === 'English-is-fun.html') {
      const kept = () => caches.open(C).then(c => c.match(f));
      if (f !== 'lic.json') {
        e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(f, y)); } return x; }).catch(() => kept().then(x => x || Response.error())));
        return;
      }
      /* the list is taken whole before it is handed on: one that stops half way is no answer, and a page of the hosting in its place is an error, and is not kept.
         The saved one carries a mark, for it may be older than the code; a page that must have the site's own list says so (x-new) and waits for it, until nothing has come for twenty seconds */
      const list = (t, h) => new Response(t, { headers: { 'content-type': 'application/json', ...h } });
      let ring = () => {}; const at = Date.now(), net = fetch(r).then(async x => { const t = await whole(x, () => ring()); if (!x.ok) throw new Error('lic'); JSON.parse(t); return t; });
      const saved = () => kept().then(x => x && x.text()).then(t => t && list(t, { 'x-saved': '1' }));
      /* and when there is no saved one either, the page hears after the twenty seconds that there is no answer (Codex NEW-12) */
      const late = new Promise(z => { let end; const give = (ms, last) => setTimeout(() => saved().catch(() => {}).then(x => (x || last) && z(x)), ms); if (!r.headers.has('x-new')) give(4000); ring = () => { clearTimeout(end); end = give(20000, true); }; ring(); });
      e.waitUntil(net.then(t => keep9(t, at)).catch(() => {}));
      e.respondWith(Promise.race([net.then(t => list(t), saved), late]).then(x => x || Response.error()));
      return;
    }
    /* a unit's recorded voice (v3-ab12cd34.json): not part of the install, kept after the first time it is fetched, in a
       cache of its own so an update of the app does not make every phone download the voices again. A pack's name carries
       the hash of its content: when a unit's pack changes, the older one for that unit is dropped. */
    const vm = f.match(/^v(\d+)-[0-9a-f]{8}\.json$/);
    if (vm) {
      e.respondWith(caches.open(VOICE).then(c => c.match(r).then(x => x || fetch(r).then(y => {
        if (y.ok) { c.put(r, y.clone()); c.keys().then(ks => ks.forEach(k => { const g = new URL(k.url).pathname.split('/').pop(); if (g !== f && g.startsWith('v' + vm[1] + '-')) c.delete(k); })); }
        return y; }))));
      return;
    }
    /* the pictures behind a unit's map and inside its stories (bg/m1.webp, bg/s1-2.webp): not every unit has them, so
       they are not part of the install; each is kept the first time it is shown */
    if (/\/bg\/[ms]\d+(-\d+)?\.webp$/.test(u.pathname)) {
      e.respondWith(caches.open(C).then(c => c.match(r).then(x => x || fetch(r).then(y => { if (y.ok) c.put(r, y.clone()); return y; }))));
      return;
    }
    e.respondWith(caches.open(C).then(c => c.match(r, { ignoreSearch: true })).then(x => x || fetch(r)));
    return;
  }
  /* the web fonts, kept after the first time they load */
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(x => x || fetch(r).then(y => { c.put(r, y.clone()); return y; }))));
});
