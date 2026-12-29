// The number test. Draws every question type thousands of times out of the finished page and fails on anything that breaks a rule.
//   node test.mjs            2,000 draws of every type
//   node test.mjs 5000 fig   5,000 draws of the types whose id or section starts with "fig"
// It has its own copy of the number rule on purpose, so a mistake in the page's rule cannot hide itself.
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const page = fs.readFileSync(here('./index.html'), 'utf8');
const code = page.split("'use strict';")[1].split('// ==================== THE APP')[0];
const { BANK, SECS, make, TAGS } = new Function(code + '\nreturn { BANK, SECS, make, TAGS }')();

// Whole and round: up to 10 anything, then 5s, 10s, 50s, 100s as numbers get bigger.
const round = n => Number.isInteger(n) && n % (n <= 10 ? 1 : n < 100 ? 5 : n < 1000 ? 10 : n < 10000 ? 50 : 100) === 0;
const UNITS = ['basis point', 'year', 'month', 'day', 'point', 'percentage point', 'cent', 'aircraft', 'engine'];
function badNumber(text) {
  const re = /\d[\d,]*(\.\d+)?/g;
  for (let m; (m = re.exec(text));) {
    const raw = m[0].replace(/,+$/, ''), n = Number(raw.replace(/,/g, '')), before = text.slice(0, m.index), after = text.slice(m.index + raw.length);
    re.lastIndex = m.index + raw.length;
    const dollar = before.endsWith('$'), whole = Number.isInteger(n), half = Number.isInteger(n * 2);
    let ok;
    if (/^M\b/.test(after)) ok = round(n);                                             // $120M, or 50M shares
    else if (after.startsWith('%')) ok = whole && (n <= 35 || n % 5 === 0);            // 12%, 80%
    else if (/^x\b/.test(after)) ok = half && n <= 40;                                 // 2.5x, 14x
    else if (dollar) ok = whole && (n <= 100 || n % 5 === 0);                          // $43 a share
    else if (/^ ?basis point/.test(after)) ok = n % 25 === 0;
    else if (UNITS.some(u => after.trimStart().replace(/^-/, '').startsWith(u))) ok = whole;       // 7 years, 45 days
    else if (n === 72 || n === 114) ok = /doubl|tripl|years|\//i.test(text);           // the rule of 72 and 114
    else if (n === .5 || n === 1.5 || n === 2.5) ok = true;                            // beta, or an exchange ratio
    else if (/ x $/.test(before) || /^( x | times )/.test(after)) ok = half && n <= 40 || round(n);                    // "$40M x 12"
    else ok = round(n);
    if (!ok) return (dollar ? '$' : '') + raw + after.slice(0, 1);
  }
  return null;
}
// the examples the rule was written from
for (const s of ['$120M', '1.5x', '$43', '14x', '12%', '2,500 workers']) if (badNumber(s)) throw Error('rule too strict: ' + s);
for (const s of ['$144M', '62.5', '$62.5M', '1.7x', '$1,234M', '12.5%', '$4.50', '37 stores']) if (!badNumber(s)) throw Error('rule too loose: ' + s);

function testType(t, draws) {
  const bad = {}, add = (why, s) => { (bad[why] ||= []).push(s); }, traps = [0, 0, 0, 0], kinds = new Set(), tags = new Set();
  for (let i = 0; i < draws; i++) {
    const q = make(t);
    if (!q) { add('no draw', ''); if (bad['no draw'].length > 3) break; continue; }
    traps[q.traps.length]++; q.traps.forEach(z => kinds.add(z.why.replace(/[\d,.$%M]+/g, '#')));
    const texts = [['setup', q.lead], ...[...q.first, ...q.facts].flat().map(s => ['fact', s]), ...q.traps.flatMap(z => [...[].concat(z.t), z.why].map(s => ['red herring', s]))];
    q.parts.forEach((p, j) => {
      const unit = { M: v => `$${v}M`, '%': v => v + '%', x: v => v + 'x', $: v => '$' + v, yr: v => v + ' years', sh: v => v + 'M', bp: v => v + ' basis points', n: v => String(v) }[p.u];
      texts.push([`answer ${j + 1}`, unit(Math.abs(p.a))], ['ask', p.ask], ['idea', p.k], ['formula', p.f], ['first step', p.s], ...p.w.map(s => ['working', s]), ...p.miss.map(m => ['message', m[2]]));
      if (!p.c && p.a < 0) add('negative answer with no direction button', p.ask);
      const vals = p.miss.map(m => m[0]);
      if (vals.some(v => Math.abs(v - p.a) < 1e-6)) add('a mistake lands on the right answer', p.ask);
      if (vals.some((v, k) => vals.some((w, l) => l < k && Math.abs(v - w) < 1e-6))) add('one wrong number, two messages', p.ask);
      if (!p.k || !p.f || !p.s || !p.w.length) add('missing hint', p.ask);
      p.miss.forEach(m => { tags.add(m[1]); if (!m[1] || !m[2]) add('empty mistake', p.ask); });
    });
    for (const [where, s] of texts) {
      if (typeof s !== 'string' || /undefined|NaN|null|Infinity|\[object|  |[\u2013\u2014]/.test(s)) add('broken text in ' + where, String(s));
      else { const n = badNumber(s); if (n) add('number ' + n + ' in ' + where, s); }
    }
  }
  const all = traps.reduce((a, b) => a + b);
  if (draws >= 1000) for (const [name, k] of [['none', traps[0]], ['one', traps[1]], ['two or three', traps[2] + traps[3]]]) if (Math.abs(k / all - 1 / 3) > .07) add(`red herrings are not a third ${name}`, (100 * k / all).toFixed(0) + '%');
  if (kinds.size < 3) add('fewer than three red herrings', String(kinds.size));
  for (const g of tags) if (!(TAGS[g] || []).includes(t.id)) add('mistake missing from the comeback list', g);
  return { id: t.id, bad, all };
}

if (!isMainThread) {
  for (const id of workerData.ids) parentPort.postMessage(testType(BANK.find(t => t.id === id), workerData.draws));
} else {
  const draws = +process.argv[2] || 2000, only = process.argv[3] || '';
  const problems = [];
  const subs = new Set(BANK.map(t => t.sub)), ids = BANK.map(t => t.id);
  if (new Set(ids).size !== ids.length) problems.push('two types share an id');
  for (const s of SECS) for (const u in s.subs) if (!subs.has(s.id + '.' + u)) problems.push(`nothing in ${s.id}.${u}`);
  const was = JSON.parse(fs.readFileSync(here('./ids.json'), 'utf8'));      // every id ever published. Saved progress depends on them
  for (const id of was) if (!ids.includes(id)) problems.push(`type ${id} was removed or renamed, which would lose its saved progress`);
  const todo = ids.filter((id, i) => id.startsWith(only) || BANK[i].sub.startsWith(only)), n = Math.min(os.cpus().length, 8);
  let left = todo.length, seen = 0;
  const lots = Array.from({ length: n }, (_, k) => todo.filter((_, i) => i % n === k)).filter(l => l.length);
  await Promise.all(lots.map(l => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { ids: l, draws } });
    w.on('message', r => { left--; seen += r.all; for (const why in r.bad) problems.push(`${r.id}: ${why} (${r.bad[why].length}x) ${r.bad[why][0]}`); });
    w.on('error', no); w.on('exit', ok);
  })));
  problems.forEach(p => console.log('FAIL', p));
  console.log(`${todo.length} types, ${seen.toLocaleString('en-US')} questions drawn, ${problems.length} problems`);
  process.exit(problems.length || left ? 1 : 0);
}
