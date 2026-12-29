// ---------- Question bank: helpers ----------
// Rules for anyone editing this file:
// 1. A question type's id is permanent. Saved progress is keyed by it. Never rename or reuse one.
// 2. Every number shown must be whole and round. clean() rejects any draw that breaks the rule, and test.mjs checks it again.
// 3. No topic or method names in the question text.
const BANK = [];
const SECS = [
  { id: 'acc', n: 'Accounting and the three statements', subs: { exp: 'Expenses and non-cash charges', rev: 'Revenue timing', inv: 'Inventory and payables', ast: 'Assets, debt and leases', lnk: 'Statement links and returns' } },
  { id: 'wc', n: 'Working capital and cash flow', subs: { lvl: 'Working capital', chg: 'Changes in working capital', cfo: 'Operating and free cash flow', ufcf: 'Unlevered and levered cash flow' } },
  { id: 'eb', n: 'Adjusted EBITDA', subs: { ni: 'From net income', ebit: 'From EBIT', rep: 'From reported EBITDA', rev: 'From revenue and costs', use: 'What it changes' } },
  { id: 'ev', n: 'Equity value and EV', subs: { br: 'The bridge', mv: 'What moves each one', dil: 'Diluted shares' } },
  { id: 'val', n: 'Valuation and multiples', subs: { cmp: 'Comps and precedents', mul: 'How multiples work', oth: 'Other methods' } },
  { id: 'dcf', n: 'DCF and WACC', subs: { tvm: 'Time value of money', fcf: 'Building the cash flow', tv: 'Terminal value', ev: 'Getting to a value', wacc: 'WACC and beta' } },
  { id: 'mrg', n: 'Merger math', subs: { eps: 'EPS accretion and dilution', yld: 'Quick yield tests', syn: 'Synergies', ppa: 'Price and goodwill', com: 'The combined company' } },
  { id: 'lbo', n: 'LBO', subs: { su: 'Sources and uses', ret: 'Returns', back: 'Solving backward', cf: 'Cash flow and value creation' } },
  { id: 'crd', n: 'Credit', subs: { lev: 'Leverage and coverage', cov: 'Covenants and capacity', loan: 'Loans and rates', bond: 'Bonds', dis: 'Distress and losses' } },
  { id: 'fig', n: 'FIG', subs: { pro: 'Provision, allowance and charge-offs', cap: 'Capital and CET1', nim: 'NIM and profitability', val: 'Valuation', deal: 'Bank deals and TBV dilution', ins: 'Insurance' } },
  { id: 'adg', n: 'Aerospace and defense', subs: { bkl: 'Backlog and book-to-bill', con: 'Contracts', stm: 'Statement effects', val: 'Valuation and deals', aft: 'Aftermarket and build rates' } }
];

const R = a => a[Math.random() * a.length | 0];
const mix = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const rg = (a, b, s) => a + s * (Math.random() * ((b - a) / s + 1) | 0);      // a, a+s ... b
const N = x => Math.abs(+(+x).toFixed(6)).toLocaleString('en-US', { maximumFractionDigits: 6 });
const M = x => '$' + N(x) + 'M', D = x => '$' + N(x), pc = x => N(x) + '%', X = x => N(x) + 'x', Sh = x => N(x) + 'M shares';
const ud = x => Math.abs(x) < 1e-9 ? 'unchanged' : (x > 0 ? 'up ' : 'down ') + M(x);
const cap = s => s[0].toUpperCase() + s.slice(1);

// tax rate with a base number that keeps every after-tax figure round
const TX = () => R([[25, 40], [25, 40], [25, 40], [25, 40], [20, 50], [40, 50], [30, 100]]);
const tt = t => `The tax rate is ${t}%.`;

// parts. C is a change (Up, Down, No change). L is a level: unit M, %, x, $, sh, yr, bp, n.
const C = (ask, a, k, f, s, w, miss = [], o = {}) => ({ ask, u: 'M', c: 1, a, k, f, s, w: [].concat(w), miss, ...o });
const L = (ask, u, a, k, f, s, w, miss = [], o = {}) => ({ ask, u, a, k, f, s, w: [].concat(w), miss, ...o });
const GL = { lab: ['Gain', 'Loss', 'Neither'] }, PL = { lab: ['Profit', 'Loss', 'Break even'] }, AD = { lab: ['Accretive', 'Dilutive', 'Neutral'] };
// a red herring: what is said (a sentence, or [label, value] in a list), why it does not matter, and numbers it leads to
const tr = (t, why, ...hits) => ({ t, why, hits });
const w1 = (z, f) => f(z);      // draw one number and use it in both the red herring and its message
const T = (id, sub, w, go) => BANK.push({ id, sub, w, go });

const CO = ['A packaging company', 'A software company', 'A trucking company', 'A grocery chain', 'A medical device maker', 'A furniture maker', 'A restaurant group', 'A chemicals company', 'A hotel operator', 'A paint maker', 'A car parts supplier', 'A brewery', 'A pet food company', 'A waste hauler', 'A tool maker', 'A bottling company'];
const MF = ['A packaging company', 'A medical device maker', 'A furniture maker', 'A chemicals company', 'A paint maker', 'A car parts supplier', 'A brewery', 'A pet food company', 'A tool maker', 'A bottling company'], mf = () => R(MF);      // companies that would own a plant
const co = () => R(CO), low = s => s[0].toLowerCase() + s.slice(1);

// background facts that are levels, not changes. Safe in any "what does this one event do" question.
const bg = () => mix([
  () => { const n = rg(500, 1500, 100); return tr(`It started the year with ${M(n)} of cash.`, 'That is the starting balance. The question only asks what this event changes.'); },
  () => { const n = rg(600, 3000, 200); return tr(`It did ${M(n)} of revenue last year.`, 'Last year\'s sales are already booked. This event does not touch them.'); },
  () => { const n = rg(200, 900, 100); return tr(`It also owes ${M(n)} on an old loan.`, 'That loan was there before, and nothing about it changes here.'); },
  () => { const n = R([8, 10, 12, 15]); return tr(`It trades at ${n}x EBITDA.`, 'A trading multiple is about valuation. It never touches the statements.'); },
  () => { const n = R([50, 100, 200]); return tr(`It has ${n}M shares outstanding.`, 'Share count only matters for per-share numbers.'); }
]).map(f => f());

// ---------- Number rule ----------
const okM = n => Number.isInteger(n) && (n <= 10 || (n < 100 ? n % 5 === 0 : n < 1000 ? n % 10 === 0 : n < 10000 ? n % 50 === 0 : n % 100 === 0));
const okNum = (u, n) => {
  n = Math.abs(n);
  if (u === '%') return Number.isInteger(n) && (n <= 35 || n % 5 === 0);
  if (u === 'x') return Number.isInteger(n * 2) && n <= 40;
  if (u === '$') return Number.isInteger(n) && (n <= 100 || n % 5 === 0);
  if (u === 'yr') return Number.isInteger(n);
  if (u === 'bp') return Number.isInteger(n) && n % 25 === 0;
  return okM(n);
};
const TOK = /(\$)?(?<![A-Za-z\d.])(\d[\d,]*(?:\.\d+)?)(M\b|%|x\b)?(\s*(?:basis points|years?\b|-year|months?\b|days?\b|(?:percentage )?points?\b|cents\b|aircraft|engines))?/g;
function okText(s) {
  TOK.lastIndex = 0;
  for (let m; (m = TOK.exec(s));) {
    const n = +m[2].replace(/,/g, ''), tail = (m[4] || '').trim();
    if (tail === 'basis points') { if (!okNum('bp', n)) return false; continue; }
    if (tail && !m[3] && !m[1]) { if (!Number.isInteger(n)) return false; continue; }
    if (m[3] === '%' || m[3] === 'x') { if (!okNum(m[3], n)) return false; continue; }
    if (m[1] && !m[3]) { if (!okNum('$', n)) return false; continue; }
    if (!m[1] && !m[3] && (n === 72 || n === 114) && /doubl|tripl|years|\//i.test(s)) continue;      // the rule itself
    if (!m[1] && !m[3] && [.5, 1.5, 2.5].includes(n)) continue;                                  // beta or an exchange ratio
    if (!m[1] && !m[3] && (/ x $/.test(s.slice(0, m.index)) || /^( x | times )/.test(s.slice(TOK.lastIndex))) && okNum('x', n)) continue;             // "$40M x 12", the 12 is a multiple
    if (!okM(n)) return false;
  }
  return true;
}
const same = (a, b) => Math.abs(a - b) < 1e-6;

// ---------- Draw one question ----------
const an = s => typeof s === 'string' ? s.replace(/\b([Aa]) (?=\$?(8[\d,]*|11|18)(?![\d,]))/g, '$1n ') : s;
const nTraps = () => { const r = Math.random(); return r < 1 / 3 ? 0 : r < 2 / 3 ? 1 : R([2, 3]); };
function build(t, q, traps) {
  const facts = q.facts.slice();      // real facts keep their natural order, red herrings land anywhere
  for (const z of traps) facts.splice(Math.random() * (facts.length + 1) | 0, 0, z.t);
  const parts = q.parts.map((p, i) => {
    const miss = p.miss.concat(...traps.map(z => z.hits.filter(h => h[0] === i).map(h => h.slice(1))))
      .filter(m => m && Number.isFinite(m[0]) && (p.c || m[0] >= 0)).map(m => [+(+m[0]).toFixed(6), m[1], an(m[2])]);
    return { ask: an(p.ask), u: p.u, c: p.c || 0, a: +(+p.a).toFixed(6), k: an(p.k), f: p.f, s: an(p.s), w: p.w.map(an), miss, lab: p.lab, add: p.add, tol: p.tol };
  });
  return { id: t.id, lead: an(q.lead), first: (q.first || []), facts: facts.map(f => typeof f === 'string' ? an(f) : f), parts, traps: traps.map(z => ({ t: typeof z.t === 'string' ? an(z.t) : z.t, why: an(z.why) })) };
}
function clean(q) {
  for (const p of q.parts) {      // every wrong answer has to point to one mistake only
    if (!okNum(p.u, p.a) || (!p.c && p.a < 0)) return false;
    const seen = [];
    for (const [v] of p.miss) { if (Math.abs(v - p.a) <= (p.tol || 1e-6) || seen.some(s => same(s, v))) return false; seen.push(v); }
  }
  for (const p of q.parts) {
    for (const s of [p.ask, p.k, p.f, p.s, ...p.w, ...p.miss.map(m => m[2])]) if (!okText(s)) return false;
  }
  for (const f of [q.lead, ...q.first, ...q.facts, ...q.traps.map(z => z.t)]) for (const s of [].concat(f)) if (!okText(s)) return false;
  return q.traps.every(z => okText(z.why));
}
// a red herring must never hand over the answer by luck
const unitsIn = s => { const out = []; TOK.lastIndex = 0; for (let m; (m = TOK.exec(s));) { const n = +m[2].replace(/,/g, ''); out.push([m[3] === 'M' ? (m[1] ? 'M' : 'sh') : m[3] === '%' ? '%' : m[3] === 'x' ? 'x' : m[1] ? '$' : /year/.test(m[4] || '') ? 'yr' : 'n', n]); } return out; };
const lucky = q => q.traps.some(z => [].concat(z.t).some(s => unitsIn(s).some(([u, n]) => q.parts.some(p => p.a && p.u === u && same(Math.abs(p.a), n)))));
const hasTag = (q, tag) => q.parts.some(p => p.miss.some(m => m[1] === tag));
let tries = 0;
function make(t, o = {}) {
  const want = o.traps ?? nTraps();
  for (tries = 1; tries <= (o.max || 100000); tries++) {
    const q = t.go(); if (!q) continue;
    let tr = mix(q.traps), n = want;
    if (o.tag && !hasTag(build(t, q, []), o.tag)) {
      const i = tr.findIndex(z => z.hits.some(h => h[2] === o.tag)); if (i < 0) continue;
      tr = [tr[i], ...tr.filter((_, j) => j !== i)]; n = Math.max(1, n);
    }
    const b = build(t, q, tr.slice(0, n));
    if (!clean(b) || lucky(b)) continue;
    return b;
  }
  return null;
}
// which exact mistakes each type can test
let TAGS = null;
function tagIndex() {
  if (TAGS) return TAGS; TAGS = {};
  for (const t of BANK) { const s = new Set(); for (let i = 0, k = 0; i < 400 && k < 8; i++) { const q = t.go(); if (!q) continue; k++; q.parts.forEach(p => p.miss.forEach(m => m && s.add(m[1]))); q.traps.forEach(z => z.hits.forEach(h => s.add(h[2]))); } for (const g of s) (TAGS[g] ||= []).push(t.id); }
  return TAGS;
}
