// ==================== THE APP ====================
// Saved on the phone under two keys: ibt.s (everything about progress) and ibt.cur (the question on screen).
// Nothing is thrown away on an update: unknown ids are kept and skipped, and the old copy stays in ibt.bak.
const byId = {}; for (const t of BANK) byId[t.id] = t;
const secOf = id => id.split('.')[0], secN = {}, subN = {};
for (const s of SECS) { secN[s.id] = s.n; for (const u in s.subs) subN[s.id + '.' + u] = s.subs[u]; }
// how often each section comes up in real interviews. Only Random uses it.
const SECW = { acc: 16, wc: 7, eb: 6, ev: 12, val: 9, dcf: 14, mrg: 12, lbo: 12, crd: 4, fig: 3, adg: 8 };

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
};
const today = () => { const d = new Date(Date.now() - 4 * 36e5); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };   // a day starts at 4 in the morning
const blank = () => ({ v: 1, n: 0, all: {}, st: {}, ring: {}, q: {}, star: {}, bak: 0 });
let S = blank();
{
  const good = s => s && typeof s === 'object' && s.v && s.q && s.st;
  const a = store.get('ibt.s'), b = store.get('ibt.bak');
  if (good(a)) { S = Object.assign(blank(), a); if (S.bak !== today()) { store.set('ibt.bak', a); S.bak = today(); store.set('ibt.s', S); } }
  else if (good(b)) { S = Object.assign(blank(), b); store.set('ibt.s', S); }
}
const save = () => store.set('ibt.s', S);
let cur = null, screen = { p: 'home' };
const keep = () => store.set('ibt.cur', cur);

// ---------- Misses that come back ----------
// Stage 0: about 3 questions later. 1: about 8 later. 2: next day. 3: three days on. 4: a week on. Then it is solid.
const itemOk = it => it && (byId[it.type] || (it.tag && TAGS[it.tag]));
const items = scope => Object.values(S.q).filter(it => itemOk(it) && (!scope || it.sec === scope || it.sub === scope));
const isDue = it => S.n >= (it.dq || 0) && (it.stage < 2 || today() >= it.day);
const restart = it => { it.stage = 0; it.dq = S.n + 2; it.day = 0; it.miss = (it.miss || 0) + 1; };
const advance = it => {
  it.stage++; it.dq = 0;
  if (it.stage === 1) it.dq = S.n + 7;
  else if (it.stage <= 4) it.day = today() + [0, 0, 1, 3, 7][it.stage];
  else delete S.q[it.k];
};
const clean1 = p => p.slip || !(p.miss || p.hint || p.shown);

// Write the question on screen into the record. Called on moving to the next one, so "just a slip" can be tapped until then.
function settle() {
  const c = cur; cur = null; keep();
  if (!c || !byId[c.q.id]) return;
  const t = byId[c.q.id], sec = secOf(t.sub), did = c.parts.filter((p, i) => i < c.i || p.miss || p.hint || p.shown);
  if (!did.length) return;
  const ready = {}; for (const it of Object.values(S.q)) if (isDue(it)) ready[it.k] = 1;
  S.n++;
  const st = S.st[t.id] ||= { n: 0, p: 0, r: 0, l: 0 }, right = did.filter(clean1).length;
  st.n++; st.p += did.length; st.r += right; st.l = S.n;
  const ring = S.ring[t.sub] ||= []; ring.push([right, did.length]); if (ring.length > 20) ring.shift();
  if (c.end && c.mode === 'all' && !c.rev && !c.again) S.all[t.id] = 1;

  const missed = {};
  c.parts.forEach((p, i) => {
    if (!did.includes(p) || clean1(p)) return;
    if (p.tags.length) for (const g of p.tags) missed[sec + '|' + g] = { tag: g };
    else missed[t.id + '#' + i] = { part: i };
  });
  for (const it of Object.values(S.q)) {
    if (missed[it.k]) { restart(it); delete missed[it.k]; continue; }
    if (it.sec !== sec) continue;
    let on = c.parts.filter((p, i) => did.includes(p) && (it.tag ? c.q.parts[i].miss.some(m => m[1] === it.tag) : it.type === t.id && it.part === i));
    if (!on.length && it.k === c.rev) on = did;
    if (!on.length) continue;
    if (!on.every(clean1)) it.dq = Math.max(it.dq || 0, S.n + 2);
    else if (c.rev && (ready[it.k] || (it.k === c.rev && it.stage < 2))) advance(it);      // only a comeback moves a miss forward
  }
  for (const k in missed) { const it = { k, sec, sub: t.sub, type: t.id, ...missed[k] }; restart(it); S.q[k] = it; }
  save();
}

// ---------- Picking the next question ----------
const wpick = list => { let s = list.reduce((a, z) => a + z[1], 0), r = Math.random() * s; for (const z of list) if ((r -= z[1]) <= 0) return z[0]; return list[list.length - 1][0]; };
const seen = t => (S.st[t.id] || {}).l || 0;
function draw(it, sub) {      // a new question for one miss
  let q = null, t = byId[it.type];
  if (it.tag) {
    let c = (TAGS[it.tag] || []).filter(id => byId[id] && secOf(byId[id].sub) === it.sec && (!sub || byId[id].sub === sub));
    if (it.stage > 0 && c.length > 1) c = c.filter(id => id !== it.type); else if (t) c = [it.type];
    if (c.length) q = make(byId[R(c)], { tag: it.tag, max: 5000 }) || (t && make(t, { tag: it.tag, max: 5000 }));
  }
  return q || (t && make(t));
}
function next(mode, key, o = {}) {
  const run = o.run || [], scope = mode === 'sec' ? key : null, sub = key && key.includes('.') ? key : null;
  let q = null, rev = null;
  if (mode === 'miss') {
    const left = items().filter(it => !run.includes(it.k)).sort((a, b) => (isDue(b) - isDue(a)) || a.stage - b.stage || (a.dq || 0) - (b.dq || 0));
    for (const it of left) { q = draw(it); if (q) { rev = it.k; break; } }
    if (!q) return null;
  } else if (mode === 'star') {
    let c = Object.keys(S.star).filter(id => byId[id]); if (!c.length) return null;
    if (c.every(id => run.includes(id))) run.length = 0;
    c = c.filter(id => !run.includes(id)); const id = R(c); run.push(id); q = make(byId[id]);
  } else {
    if (!o.lastRev) {      // never two comebacks in a row, so new questions keep coming
      const due = items(scope).filter(isDue).sort((a, b) => a.stage - b.stage || (a.dq || 0) - (b.dq || 0));
      for (const it of due) { q = draw(it, sub); if (q) { rev = it.k; break; } }
    }
    if (!q && mode === 'all') { const t = BANK_ORDER.find(t => !S.all[t.id]); if (!t) return null; q = make(t); }
    if (!q && mode === 'random') {
      const w = t => t.w * (!seen(t) ? 1.5 : S.n - seen(t) < 60 ? .04 : 1);
      const sec = wpick(SECS.map(s => [s.id, SECW[s.id] * (o.sec === s.id ? .35 : 1)]));
      q = make(wpick(BANK.filter(t => secOf(t.sub) === sec).map(t => [t, w(t)])));
    }
    if (!q) {
      const c = BANK.filter(t => t.sub === key || secOf(t.sub) === key).sort((a, b) => seen(a) - seen(b) || Math.random() - .5);
      const fresh = c.filter(t => t.id !== o.prev); const pool = (fresh.length ? fresh : c).slice(0, Math.max(1, Math.ceil(c.length / 3)));
      q = make(R(pool));
    }
  }
  return start(mode, key, q, rev, run);
}
const start = (mode, key, q, rev, run, again) => ({ v: 1, mode, key, q, rev, run, again: again || 0, i: 0, typed: '', dir: null, end: 0, parts: q.parts.map(() => ({ miss: 0, hint: 0, shown: 0, slip: 0, tags: [], fb: null, open: 0 })) });
const BANK_ORDER = SECS.flatMap(s => Object.keys(s.subs).flatMap(u => BANK.filter(t => t.sub === s.id + '.' + u)));

// ---------- Checking an answer ----------
const labs = p => p.lab || ['Up', 'Down', 'No change'];
const amt = (u, n) => ({ M: M(n), '%': pc(n), x: X(n), $: D(n), yr: N(n) + (Math.abs(n) === 1 ? ' year' : ' years'), sh: N(n) + 'M shares', bp: N(n) + ' bp' }[u] || N(n));
const show = (p, v) => p.c ? (Math.abs(v) < 1e-9 ? labs(p)[2] : labs(p)[v > 0 ? 0 : 1] + ' ' + amt(p.u, v)) : amt(p.u, v);
const near = (m, v) => same(m, v) ? 0 : [0, 1, 2].some(d => same(Math.round(m * 10 ** d) / 10 ** d, v) || same(Math.trunc(m * 10 ** d) / 10 ** d, v)) ? Math.abs(m - v) : Infinity;
// returns {ok}, {ask: message} when the entry is not finished, or {msg, tags} when it is wrong
function judge(p, dir, typed, hinted) {
  if (p.c && dir === null) return { ask: `${labs(p)[0]}, ${low(labs(p)[1])}, or ${low(labs(p)[2])}?` };
  const none = p.c && dir === 0;
  if (!none && (typed === '' || typed === '.')) return { ask: 'Type a number first.' };
  const v = none ? 0 : +typed * (p.c && dir < 0 ? -1 : 1);
  if (Math.abs(v - p.a) <= (p.tol || 1e-6)) return { ok: 1 };
  if (p.u === '%' && v && Math.abs(v) <= 1 && Math.abs(v * 100 - p.a) < 1e-6) return { ask: `Type it as a percent: ${N(v * 100)}, not ${N(v)}.` };
  if (p.u === 'M' && p.a && same(v, p.a * 1e6)) return { ask: 'Give it in millions. Leave off the last six zeros.' };
  let best = null, gap = Infinity, tie = false;
  for (const m of p.miss) { const g = near(m[0], v); if (g < gap - 1e-9) { gap = g; best = m; tie = false; } else if (g < Infinity && Math.abs(g - gap) < 1e-9) tie = true; }
  if (best && !tie) return { msg: best[2], tags: [best[1]], v };
  if (p.c && v && same(v, -p.a)) return { msg: `Right size, wrong direction.${hinted ? '' : ' ' + p.k}`, tags: [], v };
  if (p.add) {
    const two = [];
    for (let i = 0; i < p.miss.length; i++) for (let j = i + 1; j < p.miss.length; j++) if (same(p.miss[i][0] + p.miss[j][0] - p.a, v)) two.push([p.miss[i], p.miss[j]]);
    if (two.length === 1) return { msg: `Two things happened here. ${two[0][0][2]} And: ${two[0][1][2]}`, tags: [two[0][0][1], two[0][1][1]], v };
  }
  return { msg: hinted ? 'That does not match a mistake I know. Check it against the idea above.' : `That does not match a mistake I know, so here is the idea to check it against. ${p.k}`, tags: [], v };
}
function check() {
  if (!cur || cur.end) return;
  const p = cur.q.parts[cur.i], P = cur.parts[cur.i], r = judge(p, cur.dir, cur.typed, P.hint);
  if (r.ask) { P.fb = { ask: r.ask }; cur.shake = !!(p.c && cur.dir === null); return paint(1); }
  if (r.ok) { P.ok = 1; P.fb = null; return step(); }
  if (!P.miss) P.tags = r.tags; else if (!P.tags.length) P.tags = r.tags;
  P.miss++; P.fb = { msg: r.msg, was: show(p, r.v) }; cur.fresh = cur.red = 1;
  paint(1);
}
function step() {      // this part is over, go to the next one or finish
  cur.i++; cur.typed = ''; cur.dir = null; cur.fresh = cur.red = 0;
  if (cur.i >= cur.q.parts.length) { cur.end = 1; cur.parts.forEach(p => p.open = 1); }
  paint(1);
}
const hint = () => { if (!cur || cur.end) return; const P = cur.parts[cur.i]; if (P.hint < 2) { P.hint++; paint(1); } };
const reveal = slip => { const P = cur.parts[cur.i]; if (slip) P.slip = 1; else P.shown = 1; P.open = 1; P.fb = null; step(); };

// ---------- Typing ----------
function type(k) {
  if (!cur || cur.end) return;
  const p = cur.q.parts[cur.i], P = cur.parts[cur.i];
  if (cur.fresh) { if (k !== 'del') cur.typed = ''; cur.fresh = 0; }      // a new digit replaces the wrong answer
  cur.red = 0;
  if (P.fb && P.fb.ask) P.fb = null;
  if (cur.dir === 0) cur.dir = null;
  let t = cur.typed;
  if (k === 'del') t = t.slice(0, -1);
  else if (k === '.') { if (!t.includes('.')) t = (t || '0') + '.'; }
  else if ((t + k).replace(/\D/g, '').length <= 7) t = t === '0' ? k : t + k;
  cur.typed = t.replace(/^0+(?=\d)/, '');
  paint();
}
function dir(d) {
  if (!cur || cur.end || !cur.q.parts[cur.i].c) return;
  const P = cur.parts[cur.i];
  cur.red = 0;
  if (P.fb && P.fb.ask) P.fb = null;
  cur.dir = d; if (d === 0) cur.typed = ''; paint();
}

// ---------- Screens ----------
const $ = document.getElementById('app');
const ico = {
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  x: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  star: f => `<svg width="21" height="21" viewBox="0 0 24 24" fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.600 9.700l5.800-.8z"/></svg>`,
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  del: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/></svg>',
  ok: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#3ecf8e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Right"><path d="M3 8.500l3.300 3.300L13 5"/></svg>',
  no: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#ff5a6a" stroke-width="2" stroke-linecap="round" role="img" aria-label="Missed"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  hint: '<svg width="16" height="16" viewBox="0 0 16 16" role="img" aria-label="Needed a hint"><circle cx="8" cy="8" r="3" fill="#8b8d94"/></svg>'
};
const score = subs => { let r = 0, p = 0; for (const u of subs) for (const z of S.ring[u] || []) { r += z[0]; p += z[1]; } return p ? Math.round(100 * r / p) : null; };
const answered = f => BANK.reduce((a, t) => a + (f(t) && S.st[t.id] ? S.st[t.id].n : 0), 0);
const dot = s => s === null ? 'var(--line)' : s >= 80 ? 'var(--ok)' : s >= 60 ? 'var(--go)' : 'var(--bad)';
const row = (act, name, sub, val, on, d, off) => `<li><button class="row" data-a="${act}" ${off ? 'disabled' : ''} style="--dot:${off ? 'var(--line)' : d || 'var(--text)'}"><i></i><div><b>${name}</b>${sub ? `<em>${sub}</em>` : ''}</div><span class="v ${on ? 'on' : ''}">${val}</span></button></li>`;
const cnt = (n, w) => `${N(n)} ${w}${n === 1 ? '' : 's'}`;

function home() {
  const its = items(), due = its.filter(isDue).length, done = BANK.filter(t => S.all[t.id]).length, stars = Object.keys(S.star).filter(id => byId[id]).length;
  $.innerHTML = `<main class="page"><h1>IB technicals</h1>
  <ul class="rows">
    ${row('go all', 'All', 'Every type once, in order', done === BANK.length ? 'Done' : `${done} of ${BANK.length}`, done)}
    ${row('go random', 'Random', 'A Superday mix', '')}
    ${row('go miss', 'Misses', its.length ? (due ? `${due} ready to come back` : 'None ready yet, but you can drill them') : 'Anything you miss lands here', its.length || '', its.length, '', !its.length)}
    ${row('go star', 'Starred', stars ? '' : 'Tap the star on any question', stars || '', stars, '', !stars)}
  </ul>
  <ul class="rows">${SECS.map(s => { const u = Object.keys(s.subs).map(k => s.id + '.' + k), p = score(u), n = answered(t => secOf(t.sub) === s.id); return row('sec ' + s.id, s.n, n ? cnt(n, 'question') + ' answered' : '', p === null ? '' : p + '%', 1, dot(p)); }).join('')}</ul>
  <p class="note">Unless a question says otherwise, taxes are paid in cash right away, and working capital leaves out cash and debt.</p>
  </main>`;
  window.scrollTo(0, screen.y || 0);
}
function section(id) {
  const s = SECS.find(z => z.id === id), n = answered(t => secOf(t.sub) === id);
  $.innerHTML = `<main class="page hasbar"><button class="back" data-a="home" aria-label="Back">${ico.back}</button><h1>${s.n}</h1>
  <ul class="rows">${Object.keys(s.subs).map(k => { const u = id + '.' + k, p = score([u]), m = answered(t => t.sub === u); return row('go sec ' + u, s.subs[k], m ? cnt(m, 'question') + ' answered' : '', p === null ? '' : p + '%', 1, dot(p)); }).join('')}</ul>
  ${n ? '<p class="note">Percent right on the first try, no hints, over your last 20 questions in each.</p>' : ''}
  <div class="bar"><button class="go" data-a="go sec ${id}">Start</button></div></main>`;
  window.scrollTo(0, 0);
}
function finished(mode) {
  const its = items(), msg = mode === 'all' ? [`All ${BANK.length} done`, 'Every type once. Your misses keep coming back in Random and in their own sections.', '<button class="go" data-a="reset">Start All over</button>']
    : mode === 'miss' ? ['That is all of them', its.length ? `${cnt(its.length, 'miss').replace('misss', 'misses')} still on the list. Each one leaves after you get it right a few times, spread over about two weeks.` : 'Nothing left on the list.', '']
      : ['Nothing starred', 'Tap the star on any question to save it here.', ''];
  $.innerHTML = `<main class="page done"><button class="back" data-a="home" aria-label="Back">${ico.back}</button><h1>${msg[0]}</h1><p>${msg[1]}</p><div style="margin-top:28px">${msg[2]}</div></main>`;
  window.scrollTo(0, 0);
}

const bold = s => s.replace(/\$?\d[\d,]*(?:\.\d+)?(?:M|%|x)?(?![A-Za-z])/g, '<b>$&</b>');
const fact = f => Array.isArray(f) ? `<li class="t"><span>${f[0]}</span><b>${f[1]}</b></li>` : `<li>${bold(f)}</li>`;
const where = c => c.mode === 'all' ? `${Math.min(BANK.length, BANK.filter(t => S.all[t.id]).length + (c.rev || c.again ? 0 : 1))} of ${BANK.length}`
  : c.mode === 'random' ? 'Random' : c.mode === 'star' ? 'Starred' : c.mode === 'miss' ? `Misses, ${items().filter(it => !c.run.includes(it.k)).length} to go`
    : c.key.includes('.') ? subN[c.key] : secN[c.key];
function play(jump) {
  const c = cur, q = c.q, old = $.querySelector('.q'), y = old ? old.scrollTop : 0, live = !c.end, p = q.parts[c.i], P = c.parts[c.i];
  const parts = q.parts.slice(0, c.i).map((z, i) => {
    const s = c.parts[i], good = clean1(s);
    return `<div class="part"><button class="phead" data-a="open ${i}" aria-expanded="${!!s.open}"><span>${z.ask}</span><b>${show(z, z.a)}</b>${good ? ico.ok : s.miss || s.shown ? ico.no : ico.hint}</button>
    ${s.open ? `<ul class="work"><li class="f">${z.f}</li>${z.w.map(w => `<li>${w}</li>`).join('')}</ul>` : ''}
    ${s.miss && !s.slip && !s.shown ? `<div class="links"><button class="link" data-a="slip ${i}">Just an arithmetic slip</button></div>` : ''}</div>`;
  }).join('');
  let mid = '';
  if (live) {
    if (P.hint) mid += `<div class="say"><p>${p.k}</p><p class="f">${p.f}</p>${P.hint > 1 ? `<p>First step: ${p.s}</p>` : ''}</div>`;
    if (P.fb) mid += P.fb.ask ? `<div class="say" role="alert"><p>${P.fb.ask}</p></div>` : `<div class="say bad" role="alert"><p><strong>Not ${low(P.fb.was)}.</strong> ${P.fb.msg}</p></div>`;
    if (P.miss || P.hint > 1) mid += `<div class="links">${P.miss ? '<button class="link" data-a="slipnow">Just an arithmetic slip</button>' : ''}<button class="link" data-a="show">Show the answer</button></div>`;
  } else {
    const bad = c.parts.some(z => !clean1(z)), t = byId[q.id];
    mid = `<div class="after">${q.traps.length ? `<h2>What you could ignore</h2><ul>${q.traps.map(z => `<li>${[].concat(z.t).join(': ')}<br><span>${z.why}</span></li>`).join('')}</ul>` : ''}
    <p>${t ? `${secN[secOf(t.sub)]}, ${low1(subN[t.sub])}` : ''}</p>${bad ? '<p>This comes back in about 3 questions with new numbers.</p>' : ''}</div>`;
  }
  const pre = p && p.u === '$' || p && p.u === 'M' ? '$' : '', suf = p ? ({ M: 'M', '%': '%', x: 'x', yr: ' years', sh: 'M shares', bp: ' bp' }[p.u] || '') : '';
  const shown = live && c.typed !== '' ? (c.typed.split('.')[0].replace(/\B(?=(\d{3})+$)/g, ',') + (c.typed.includes('.') ? '.' + c.typed.split('.')[1] : '')) : '';
  const L3 = live && p.c ? labs(p) : null, wrong = live && c.red;
  const typed = !live ? '' : c.dir === 0 && p.c ? `<div class="typed ${wrong ? 'no' : ''}" id="typed">${L3[2]}</div>`
    : `<div class="typed ${wrong ? 'no' : ''}" id="typed">${p.c && c.dir ? `<small>${L3[c.dir > 0 ? 0 : 1]}</small>` : ''}<span class="${shown ? '' : 'u'}">${pre}</span>${shown}${wrong ? '' : '<span class="caret"></span>'}<span class="${shown ? '' : 'u'}">${suf}</span></div>`;
  const hl = live ? ['Hint', 'First step', 'First step'][P.hint] : '', hoff = live && P.hint > 1 ? 'disabled' : '';
  const more = `<button class="more" data-a="more" aria-label="More below" tabindex="-1" hidden>${ico.down}</button>`;
  const dock = live ? `<div class="dock">${more}<h2 class="ask" id="ask">${p.ask}</h2>
    ${p.c ? `<div class="dirs ${c.shake ? 'shake' : ''}" role="group" aria-label="Direction">${[1, -1, 0].map((d, i) => `<button data-a="dir ${d}" aria-pressed="${c.dir === d}">${L3[i]}</button>`).join('')}</div>` : ''}
    ${typed}
    <div class="pad">${['1', '2', '3', 'del', '4', '5', '6', 'hint', '7', '8', '9', 'chk', '.', '0', '00'].map(k => k === 'del' ? `<button data-a="k del" aria-label="Delete">${ico.del}</button>` : k === 'hint' ? `<button class="hint" data-a="hint" ${hoff}>${hl}</button>` : k === 'chk' ? '<button class="chk" data-a="check">Check</button>' : `<button data-a="k ${k}">${k}</button>`).join('')}</div>
    <div class="desk"><button class="hint" data-a="hint" ${hoff}>${hl}</button><button class="go" data-a="check">Check</button></div>
    ${S.n < 6 ? `<p class="keys">Type the number and press Enter. ${p.c ? 'Up and down arrows set the direction, N is the third button. ' : ''}H is a hint.</p>` : ''}</div>`
    : `<div class="dock end">${more}<button class="go" data-a="next">Next</button><button class="again" data-a="again">Same one, new numbers</button></div>`;
  c.shake = 0;
  const w = c.mode === 'all' ? 100 * BANK.filter(t => S.all[t.id]).length / BANK.length : null, st = S.star[q.id];
  $.innerHTML = `<main id="play"><div class="top"><div class="topline"><span>${where(c)}${c.rev && c.mode !== 'miss' ? ', back again' : ''}</span>
    <button data-a="star" class="${st ? 'on' : ''}" aria-pressed="${!!st}" aria-label="Star this question">${ico.star(st)}</button><button data-a="exit" aria-label="Leave">${ico.x}</button></div>
    ${w === null ? '' : `<div class="meter" aria-hidden="true"><div style="width:${w}%"></div></div>`}</div>
    <div class="q"><p class="lead">${q.lead}</p><ul class="facts">${q.first.concat(q.facts).map(fact).join('')}</ul>${parts}${mid}</div>${dock}</main>`;
  const box = $.querySelector('.q'); box.scrollTop = y;
  if (jump) {
    if (live && (c.i || P.fb || P.hint)) { box.scrollTop = box.scrollHeight; if (getComputedStyle(box).overflowY === 'visible') $.querySelector('.dock').scrollIntoView({ block: 'nearest' }); }
    else if (!live) { const first = $.querySelector('.part'); box.scrollTop = first ? first.offsetTop - box.offsetTop - 60 : 0; }
    else { box.scrollTop = 0; window.scrollTo(0, 0); }
  }
  box.addEventListener('scroll', edge, { passive: true }); edge(); if (window.ResizeObserver) new ResizeObserver(edge).observe(box);
}
// show the arrow while part of the question is still below the edge
function edge() { const q = $.querySelector('.q'), m = $.querySelector('.more'); if (q && m) m.hidden = q.scrollHeight - q.scrollTop - q.clientHeight < 14 || getComputedStyle(q).overflowY === 'visible'; }
window.addEventListener('resize', edge);
const low1 = s => /^[A-Z][a-z]/.test(s) && !/^(NIM|WACC|EPS)/.test(s) ? low(s) : s;
function paint(jump) {
  if (screen.p === 'play' && cur) { keep(); play(jump); }
  else if (screen.p === 'sec') section(screen.id);
  else if (screen.p === 'done') finished(screen.mode);
  else home();
}
function go(mode, key) {
  key = key || null;
  if (cur && !cur.end && cur.mode === mode && cur.key === key) { screen = { p: 'play', from: screen.p }; return paint(); }      // pick up where it was left
  settle(); advanceTo(next(mode, key, {}), mode);
}
function advanceTo(c, mode) { cur = c; keep(); screen = c ? { p: 'play' } : { p: 'done', mode }; paint(1); }
const acts = {
  home() { screen = { p: 'home' }; paint(); },
  sec(id) { screen = { p: 'sec', id }; paint(); },
  go(m, k) { go(m, k); },
  k: type, dir: d => dir(+d), check, hint,
  show: () => reveal(0), slipnow: () => reveal(1),
  slip(i) { cur.parts[i].slip = 1; paint(); },
  open(i) { cur.parts[i].open = cur.parts[i].open ? 0 : 1; paint(); },
  more() { const q = $.querySelector('.q'); q.scrollBy({ top: q.clientHeight * .8, behavior: 'smooth' }); },
  star() { const id = cur.q.id; if (S.star[id]) delete S.star[id]; else S.star[id] = 1; save(); paint(); },
  exit() { const c = cur; if (c.end) settle(); screen = c.mode === 'sec' ? { p: 'sec', id: secOf(c.key) } : { p: 'home' }; paint(); },
  next() { const c = cur, sec = byId[c.q.id] && secOf(byId[c.q.id].sub), run = c.mode === 'miss' && c.rev ? c.run.concat(c.rev) : c.run; settle(); advanceTo(next(c.mode, c.key, { lastRev: !!c.rev, prev: c.q.id, sec, run }), c.mode); },
  again() { const c = cur; settle(); advanceTo(start(c.mode, c.key, make(byId[c.q.id]), null, c.run, 1), c.mode); },
  reset() { S.all = {}; save(); go('all'); }
};
$.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const [a, ...r] = b.dataset.a.split(' ');
  if (screen.p === 'home') screen.y = window.scrollY;
  acts[a](...r);
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || screen.p !== 'play' || !cur) return;
  const k = e.key, onBtn = document.activeElement && document.activeElement.closest && document.activeElement.closest('button');
  if (k === 'Enter' && onBtn) return;
  const f = /^\d$/.test(k) || k === '.' ? () => type(k) : { Backspace: () => type('del'), Enter: () => cur.end ? acts.next() : check(), ArrowUp: () => dir(1), ArrowDown: () => dir(-1), u: () => dir(1), d: () => dir(-1), n: () => dir(0), h: hint, Escape: acts.exit }[k.length === 1 ? k.toLowerCase() : k];
  if (!f) return;
  if (cur.end && !['Enter', 'Escape'].includes(k)) return;
  if (k.startsWith('Arrow') && !cur.q.parts[cur.i].c) return;
  e.preventDefault(); f();
});

// ---------- Open ----------
{
  const c = store.get('ibt.cur');      // reopen on the same question, unless an update removed it
  if (c && c.v === 1 && c.q && c.parts && byId[c.q.id] && c.q.parts.length === c.parts.length) { cur = c; screen = { p: 'play' }; } else store.set('ibt.cur', null);
  paint();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
