// ==================== ADJUSTED EBITDA ====================
const EADD = {
  sev: ['One-time severance', 'the severance'], law: ['One-time lawsuit settlement paid', 'the lawsuit settlement'], fee: ['Advisor fees on an acquisition', 'the deal fees'], imp: ['Goodwill impairment, expensed outside D&A', 'the impairment'],
  los: ['Loss on the sale of a warehouse', 'the loss on the sale'], clo: ['One-time plant closure cost', 'the plant closure'], fir: ['Uninsured fire damage, first ever', 'the fire damage']
};
const ESUB = { gai: ['Gain on the sale of a building', 'the building gain'], ins: ['One-time insurance payout for an old claim, booked as income', 'the insurance payout'], win: ['One-time legal award won, booked as income', 'the legal award'], div: ['Gain on selling a small division', 'the division gain'] };
const EOUT = {
  // label, name, why it stays out, tag, and what to say to someone who subtracted it
  cpx: ['CapEx', 'CapEx', 'Buying equipment goes on the balance sheet, so EBITDA never had it taken out.', 'capexebitda', 'EBITDA does not count CapEx, so leave it out.'],
  rec: ['Increase in receivables', 'the receivables', 'Working capital moves cash, not EBITDA.', 'wcebitda', 'Working capital moves cash, not EBITDA, so leave it out.'],
  inv: ['Increase in inventory', 'the inventory build', 'Working capital moves cash, not EBITDA.', 'wcebitda', 'Working capital moves cash, not EBITDA, so leave it out.'],
  dbt: ['Debt repaid', 'the debt repayment', 'Paying back principal is financing. It never touches EBITDA.', 'debtebitda', 'Paying back debt is financing, so leave it out.'],
  dvd: ['Dividends paid', 'the dividends', 'Dividends are paid out of profit. They never touch EBITDA.', 'divebitda', 'Dividends are paid out of profit, so leave them out.'],
  bbk: ['Shares bought back', 'the buyback', 'Buying back stock is financing. It never touches EBITDA.', 'bbebitda', 'Buying back stock is financing, so leave it out.'],
  bon: ['Regular annual bonuses, already expensed', 'the bonuses', 'Normal bonuses happen every year, so they are a real cost of running the business.', 'normalebitda', 'They were already expensed, so this counts them twice.'],
  rst: ['"One-time" restructuring, already expensed, booked every year', 'the yearly restructuring', 'If it happens every year, it is a normal cost, whatever it is called.', 'recurebitda', 'It was already expensed, so this counts it twice.'],
  mkt: ['Yearly trade show cost, already expensed', 'the trade show cost', 'It comes back every year, so it is a normal cost.', 'recurebitda', 'It was already expensed, so this counts it twice.'],
  loa: ['New term loan raised', 'the new loan', 'Borrowing is financing. It never touches EBITDA.', 'debtebitda', 'Borrowing is financing, so leave it out.']
};
const EBEL = {
  itx: ['Interest expense', 'interest', 'You are starting above the interest line, so it was never taken out.', 'belowline', 'EBITDA is before interest, so leave it out.'],
  tax: ['Income taxes', 'taxes', 'You are starting above the tax line, so they were never taken out.', 'belowline', 'EBITDA is before taxes, so leave them out.'],
  ref: ['Loss on refinancing debt, booked below operating income', 'the refinancing loss', 'It sits below the starting line, so it was never taken out.', 'belowline', 'It is booked below operating income, so leave it out.'],
  igl: ['Gain on an investment, booked below operating income', 'the investment gain', 'It sits below the starting line, so it was never in the number.', 'belowline', 'It is booked below operating income, so leave it out.']
};
const EDA = { dap: ['D&A', 'D&A', 'Reported EBITDA already has D&A added back.', 'daagain', 'EBITDA is before D&A, so leave it alone.'] };
const TMT = [15, 25, 35, 45, 55, 60, 65, 70, 75, 80, 85, 90, 95, 110, 120, 130, 140, 150, 170];
const AMT = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80];
// pull add-backs, take-outs and red herrings, with the number each mistake leads to
function adj(na, ns, outs, part = 0, suffix = '', want = null) {
  if (want !== null) {       // keep drawing until the items add up to the change you need
    for (let i = 0; i < 400; i++) { const z = adj(na, ns, outs, part, suffix), f = z.it[z.it.length - 1], x = f.x + f.s * (want - z.net); if (AMT.includes(x) && z.it.every(j => j === f || j.x !== x)) { f.x = x; return adj2(z.it, outs, part); } }
    return null;
  }
  const a = mix(Object.keys(EADD)).slice(0, na).map(k => ({ k, l: EADD[k][0] + suffix, n: EADD[k][1], x: R(AMT), s: 1 }));
  const s = mix(Object.keys(ESUB)).slice(0, ns).map(k => ({ k, l: ESUB[k][0] + suffix, n: ESUB[k][1], x: R(AMT), s: -1 }));
  return adj2(mix([...a, ...s]), outs, part);
}
function adj2(it, outs, part) {
  const net = it.reduce((p, i) => p + i.s * i.x, 0);
  return {
    it, net, rows: it.map(i => [i.l, M(i.x)]),
    miss: ans => it.flatMap(i => i.s > 0
      ? [[ans - i.x, 'eb' + i.k, `That leaves out ${i.n}. This cost pulled profit down once and will not repeat, so add it back.`], [ans - 2 * i.x, 'eb' + i.k + 'x', `That subtracts ${i.n}. This cost already lowered profit, so removing it means adding it back.`]]
      : [[ans + i.x, 'eb' + i.k, `That leaves ${i.n} in. This gain pushed profit up once and will not repeat, so take it out.`], [ans + 2 * i.x, 'eb' + i.k + 'x', `That adds ${i.n}. This gain already raised profit, so removing it means subtracting it.`]]),
    traps: ans => mix(outs).slice(0, 5).map(o => { const x = R(TMT); return tr([o[0], M(x)], o[2], [part, ans + x, o[3], `That adds back ${o[1]}. ${o[2]}`], [part, ans - x, o[3] + 'x', `That subtracts ${o[1]}. ${o[4]}`]); }),
    show: () => it.map(i => `${i.s > 0 ? 'Add back' : 'Take out'} ${i.n}: ${i.s > 0 ? '+' : '-'} ${M(i.x)}.`)
  };
}
const OUTS = Object.values(EOUT), BEL = Object.values(EBEL);
const EK = 'You want what the business earns in a normal year. Undo anything that happened once, whichever way it pushed profit.';
const EF = 'Adjusted EBITDA = EBITDA + one-time costs - one-time gains';
const ECO = ['A packaging company', 'A trucking company', 'A furniture maker', 'A restaurant group', 'A chemicals company', 'A hotel operator', 'A paint maker', 'A car parts supplier', 'A brewery', 'A waste hauler', 'A tool maker', 'A bottling company', 'A printing company', 'A roofing supplier'], eco = () => R(ECO);
const AQ = 'What should adjusted EBITDA be?';

T('eb-ni', 'eb.ni', 5, () => {
  const ni = rg(40, 200, 10), tx = R([10, 15, 20, 25, 30, 40, 50]), i = R([10, 15, 20, 30, 40, 50]), da = R([15, 20, 25, 30, 40, 50, 60]), eb = ni + tx + i + da, z = adj(R([1, 2, 2]), R([1, 1, 0]), OUTS), a = eb + z.net;
  if (a < 60 || !z.net) return;
  return { lead: `${eco()} had this year.`, facts: [['Net income', M(ni)], ...mix([['Taxes', M(tx)], ['Interest expense', M(i)], ['D&A', M(da)], ...z.rows])],
    parts: [L(AQ, 'M', a, EK + ' From net income, first climb back up to EBITDA.', 'EBITDA = net income + interest + taxes + D&A. ' + EF, `EBITDA first: ${M(ni)} + ${M(tx)} + ${M(i)} + ${M(da)} = ${M(eb)}.`, [`EBITDA: ${M(ni)} + ${M(tx)} + ${M(i)} + ${M(da)} = ${M(eb)}.`, ...z.show(), `Adjusted EBITDA: ${M(a)}.`],
      [[a - tx, 'nitax', 'That leaves out taxes. EBITDA is before taxes, so add them back.'], [a - i, 'niint', 'That leaves out interest. EBITDA is before interest, so add it back.'], [a - da, 'nida', 'That leaves out D&A, so add it back.'], [eb, 'noadj', 'That is EBITDA before any adjustments. Now fix the one-time items.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a) };
});

T('eb-ni2', 'eb.ni', 4, () => {
  const ni = rg(40, 300, 10), tx = R([10, 20, 30, 40, 50, 60]), i = R([10, 20, 30, 40, 50]), d = R([10, 20, 30, 40, 50]), am = R([5, 10, 15, 20, 25]), eb = ni + tx + i + d + am, z = adj(R([1, 2]), 1, OUTS, 1), a = eb + z.net;
  if (d === am) return;
  if (a < 60 || !z.net) return;
  return { lead: `A buyer is looking at ${low(eco())}. Here is last year.`, facts: [['Net income', M(ni)], ...mix([['Income taxes', M(tx)], ['Interest expense', M(i)], ['Depreciation', M(d)], ['Amortization', M(am)], ...z.rows])],
    parts: [
      L('EBITDA before any adjustments?', 'M', eb, 'Net income is the bottom line. Put back the four things EBITDA is named for.', 'EBITDA = net income + interest + taxes + depreciation + amortization', `${M(ni)} + ${M(tx)} of taxes gets you to pre-tax income.`, [`${M(ni)} + ${M(tx)} + ${M(i)} + ${M(d)} + ${M(am)} = ${M(eb)}.`], [[eb - tx, 'nitax', 'That leaves out taxes.'], [eb - i, 'niint', 'That leaves out interest.'], [eb - am, 'niamort', 'That leaves out amortization. It is the A in EBITDA.'], [eb - d - am, 'nida', 'That stops at operating income. Depreciation and amortization still go back in.'], [a, 'adjearly', 'That is already adjusted. This part wants plain EBITDA.']]),
      L(AQ, 'M', a, EK, EF, `Start from ${M(eb)} and take the one-time items one at a time.`, [...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[eb, 'noadj', 'That is EBITDA before any adjustments. Now fix the one-time items.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a) };
});

T('eb-nirate', 'eb.ni', 3, () => {
  const [t, b] = TX(), p = b * R([1, 2, 3, 4, 5]), ni = p * (100 - t) / 100, i = R([10, 15, 20, 30, 40]), da = R([15, 20, 25, 30, 40, 50]), eb = p + i + da, z = adj(R([1, 2]), R([0, 1]), OUTS, 1), a = eb + z.net;
  if (a < 60 || !z.net) return;
  return { lead: `${eco()} gives you its tax rate instead of its tax bill.`, facts: [['Net income', M(ni)], ['Tax rate', pc(t)], ...mix([['Interest expense', M(i)], ['D&A', M(da)], ...z.rows])],
    parts: [
      L('Pre-tax income?', 'M', p, `Net income is what is left after tax, so it is ${100 - t}% of the pre-tax number.`, 'Pre-tax income = net income / (1 - tax rate)', `Divide ${M(ni)} by ${100 - t}%.`, [`${M(ni)} / ${100 - t}% = ${M(p)}.`], [[ni * (100 + t) / 100, 'grossup', 'That adds tax as a share of net income. Tax is a share of pre-tax income, so divide instead.'], [ni * (100 - t) / 100, 'taxedtwice', 'That taxes net income again. It is already after tax.']]),
      L(AQ, 'M', a, EK + ' You already have pre-tax income.', EF, `EBITDA first: ${M(p)} + ${M(i)} + ${M(da)} = ${M(eb)}.`, [`EBITDA: ${M(p)} + ${M(i)} + ${M(da)} = ${M(eb)}.`, ...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[a - (p - ni), 'nitax', 'That starts from net income. Start from pre-tax income.'], [a - i, 'niint', 'That leaves out interest.'], [a - da, 'nida', 'That leaves out D&A.'], [eb, 'noadj', 'That is EBITDA before any adjustments.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a) };
});

// why each one never reaches net income either
const NIWHY = { bbebitda: 'Buying back stock is financing. It never touches net income.', capexebitda: 'Buying equipment goes on the balance sheet. It reaches net income only through D&A, which you already have.', wcebitda: 'Working capital moves cash, not net income.', debtebitda: 'Borrowing and paying back a loan are financing. Neither one is income or an expense.', divebitda: 'Dividends come out of net income after it is counted.' };
T('eb-niback', 'eb.ni', 2, () => {
  const ni = rg(40, 300, 10), tx = R([10, 20, 30, 40, 50]), i = R([15, 20, 25, 30, 45]), da = R([15, 25, 35, 40, 50, 60]), z = adj(1, 1, OUTS), a = ni + tx + i + da + z.net;
  if (a < 60 || !z.net) return;
  const [p, q] = [z.it.find(k => k.s > 0), z.it.find(k => k.s < 0)];
  return { lead: `A pitch deck for ${low(eco())} only shows adjusted EBITDA, with the one-time items below already taken out. You want to get back to the bottom line.`, facts: [['Adjusted EBITDA', M(a)], ...mix([['Taxes', M(tx)], ['Interest expense', M(i)], ['D&A', M(da)], ...z.rows])],
    parts: [L('What was net income?', 'M', ni, 'Run it backward. Put the one-time items back where they really were, then come down the income statement.', 'Net income = adjusted EBITDA - one-time costs + one-time gains - D&A - interest - taxes', `Undo the adjustments first: ${M(a)} - ${M(p.x)} + ${M(q.x)} = ${M(a - z.net)}.`, [`Reported EBITDA: ${M(a)} - ${M(p.x)} + ${M(q.x)} = ${M(a - z.net)}.`, `Minus ${M(da)}, ${M(i)} and ${M(tx)} = ${M(ni)}.`],
      [[ni + 2 * z.net, 'backadj', 'That adjusts in the forward direction. Going backward, one-time costs come off and gains go back in.'], [ni + z.net, 'backnoadj', 'That skips the one-time items. They really happened, so net income includes them.'], [ni + tx, 'backtax', 'That stops before taxes.'], [ni + i, 'backint', 'That skips interest.'], [ni + da, 'backda', 'That skips D&A.']])],
    traps: mix(OUTS.filter(o => o[3] !== 'recurebitda' && o[3] !== 'normalebitda')).slice(0, 4).map(o => { const x = R(AMT); const w = NIWHY[o[3]]; return tr([o[0], M(x)], w, [0, ni - x, o[3] + 'x', `That subtracts ${o[1]}. ${w}`]); }) };
});

T('eb-ebit', 'eb.ebit', 5, () => {
  const e = rg(50, 400, 10), da = R([20, 25, 30, 40, 50, 60, 70]), eb = e + da, z = adj(R([1, 2, 2]), R([0, 1, 1]), [...mix(OUTS).slice(0, 4), ...BEL]), a = eb + z.net;
  if (a < 60 || !z.net) return;
  return { lead: `${eco()} reports this for the year. One-time items are inside operating income unless it says otherwise.`, facts: [['Operating income', M(e)], ...mix([['D&A', M(da)], ...z.rows])],
    parts: [L(AQ, 'M', a, EK + ' From operating income, only D&A separates you from EBITDA.', 'EBITDA = operating income + D&A. ' + EF, `EBITDA first: ${M(e)} + ${M(da)} = ${M(eb)}.`, [`EBITDA: ${M(e)} + ${M(da)} = ${M(eb)}.`, ...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[a - da, 'nida', 'That leaves out D&A. Operating income is after D&A, so add it back.'], [eb, 'noadj', 'That is EBITDA before any adjustments. Now fix the one-time items.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a) };
});

T('eb-below', 'eb.ebit', 3, () => {
  const e = rg(60, 400, 10), da = R([20, 25, 30, 40, 50, 60]), g = R(AMT), g2 = R(AMT), c = R(AMT), a = e + da - g + c, [cl, cn] = R(Object.values(EADD).slice(0, 3)), rf = R(AMT), cx = R(AMT);
  if (a === e || a === e + da || a < 60 || rf === c || rf + 5 === c) return;
  return { lead: `${eco()} had two gains this year, booked in different places. One-time costs are in operating income.`, facts: [['Operating income', M(e)], ...mix([['D&A', M(da)], ['Gain on a building, booked in operating income', M(g)], ['Gain on a stock investment, booked below operating income', M(g2)], [cl, M(c)]])],
    parts: [L(AQ, 'M', a, 'You can only remove something that is in the number you started from. Look at where each item was booked.', EF, `EBITDA first: ${M(e)} + ${M(da)} = ${M(e + da)}.`, [`EBITDA: ${M(e + da)}.`, `Take out the building gain: - ${M(g)}. Add back ${cn}: + ${M(c)}.`, 'The investment gain was never in operating income, so leave it alone.', `Adjusted EBITDA: ${M(a)}.`],
      [[a - g2, 'belowline', 'That takes out the investment gain. It was booked below operating income, so it was never in your starting number.'], [a + g, 'ebgai', 'That leaves the building gain in. It is inside operating income, so take it out.'], [a + g2, 'belowlinex', 'That adds the investment gain. It is not from running the business and was never in the starting number.'], [e + da, 'noadj', 'That is EBITDA before any adjustments. Now fix the one-time items.'], [a - c, 'ebadd', `That leaves out ${cn}.`], [a - da, 'nida', 'That leaves out D&A.'], [a + 2 * g, 'ebgaix', 'That adds the building gain. It already raised profit, so take it out.']], { add: 1 })],
    traps: [tr(['Interest expense', M(rf)], EBEL.itx[2], [0, a + rf, 'belowline2', 'That adds back interest. You are starting above the interest line, so it was never taken out.']), tr(['CapEx', M(cx)], EOUT.cpx[2], [0, a + cx, 'capexebitda', `That adds back CapEx. ${EOUT.cpx[2]}`], [0, a - cx, 'capexebitdax', `That subtracts CapEx. ${EOUT.cpx[4]}`]), tr(['Income taxes', M(rf + 5)], EBEL.tax[2], [0, a + rf + 5, 'belowline2', 'That adds back taxes. You are starting above the tax line, so they were never taken out.'])] };
});

T('eb-ebitsplit', 'eb.ebit', 3, () => {
  const e = rg(50, 300, 10), d = R([15, 20, 25, 30, 40, 50]), am = R([5, 10, 15, 20, 25]), im = R([20, 30, 35, 45, 55, 60]), z = adj(0, 1, [...mix(OUTS).slice(0, 4), ...BEL], 1), rep = e + d + am, a = rep + im + z.net, g = z.it[0];
  if (d === am) return;
  if (a < 60) return;
  return { lead: `${eco()} wrote down the value of a business it bought years ago. Every one-time item below ran through operating income.`, facts: [['Operating income', M(e)], ...mix([['Depreciation', M(d)], ['Amortization', M(am)], ['Goodwill impairment, on its own line, not in D&A', M(im)], ...z.rows])],
    parts: [
      L('Operating income plus D&A, with nothing else changed?', 'M', rep, 'D&A is the scheduled cost of assets wearing out. A write-down is not on any schedule, so it is not part of D&A.', 'EBITDA = operating income + depreciation + amortization', `${M(e)} + ${M(d)} of depreciation, then amortization.`, [`${M(e)} + ${M(d)} + ${M(am)} = ${M(rep)}.`], [[rep - am, 'niamort', 'That leaves out amortization.'], [rep + im, 'impda', 'That counts the impairment as D&A. It is on its own line, so it waits for the adjustments.']]),
      L(AQ, 'M', a, EK, EF, `Start from ${M(rep)}. The impairment pulled profit down once.`, [`Add back the impairment: + ${M(im)}.`, ...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[a - im, 'ebimp', 'That leaves out the impairment. It is a one-time, non-cash charge, so add it back.'], [a - 2 * im, 'ebimpx', 'That subtracts the impairment. It already lowered profit, so add it back.'], [rep, 'noadj', 'That is before any adjustments.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a) };
});

T('eb-rep', 'eb.rep', 5, () => {
  const eb = rg(80, 500, 10), z = adj(R([2, 2, 3]), R([1, 1, 2]), [...mix(OUTS).slice(0, 4), ...BEL.slice(0, 2), ...Object.values(EDA)]), a = eb + z.net;
  if (a < 60 || !z.net) return;
  return { lead: `${eco()} already calculated EBITDA, but did not clean it up.`, facts: [['Reported EBITDA', M(eb)], ...z.rows],
    parts: [L(AQ, 'M', a, EK, EF, `Start at ${M(eb)}. Sort each item: did it pull profit down once, or push it up once?`, [...z.show(), `${M(eb)} ${z.net < 0 ? '-' : '+'} ${M(z.net)} = ${M(a)}.`], [[eb, 'noadj', 'That is the reported number. The one-time items still need fixing.'], [eb - z.net, 'flipall', 'That has every adjustment backward. One-time costs get added back, and one-time gains come out.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a) };
});

T('eb-sbc', 'eb.rep', 3, () => {
  const eb = rg(80, 500, 10), sb = R(AMT), v = R([0, 1]), z = adj(1, R([0, 1]), [...OUTS.slice(0, 7), ...Object.values(EDA)]), a = eb + z.net + (v ? sb : 0);
  if (a < 60 || !z.net) return;
  const rule = v ? 'The lenders agreed to add back stock-based compensation.' : 'The buyer treats stock-based compensation as a real cost of running the business.';
  return { lead: `${R(['A software company', 'A biotech tools company', 'An online marketplace', 'A payments company'])} pays people partly in stock. ${rule}`, facts: [['Reported EBITDA', M(eb)], ...mix([['Stock-based compensation, already expensed', M(sb)], ...z.rows])],
    parts: [L(AQ, 'M', a, 'Stock comp is the one item people argue about, so the rule you are given decides it. The rest is normal one-time cleanup.', EF + ', with stock comp handled the way the question says', `Start at ${M(eb)} and settle stock comp first: ${v ? 'here it gets added back' : 'here it stays as a cost'}.`, [v ? `Add back stock comp: + ${M(sb)}.` : 'Stock comp stays in as a cost.', ...z.show(), `Adjusted EBITDA: ${M(a)}.`],
      [v ? [a - sb, 'sbcrule', 'That leaves stock comp in as a cost. The lenders agreed to add it back.'] : [a + sb, 'sbcrule', 'That adds back stock comp. This buyer treats it as a real cost.'], [a - (v ? 2 : 1) * sb, 'sbcx', v ? 'That subtracts stock comp. It was already expensed, and these lenders let you add it back.' : 'That subtracts stock comp. It was already expensed, so this counts it twice.'], [eb, 'noadj', 'That is the reported number.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a) };
});

T('eb-recur', 'eb.rep', 4, () => {
  const good = mix([['Severance from closing its only call center', 'the call center severance'], ['Settlement of a lawsuit, its first in 20 years', 'the lawsuit settlement'], ['Fees on the one acquisition it has ever done', 'the acquisition fees'], ['Flood damage at one plant, its first ever', 'the flood damage']]).slice(0, R([1, 2]));
  const bad = mix([['Consulting fees, paid every year', 'the consulting fees'], ['Restructuring charges, booked five years in a row', 'the restructuring'], ['Equipment repairs that come up every year', 'the equipment repairs'], ['Yearly software upgrade', 'the software upgrade'], ['Annual sales conference', 'the sales conference']]).slice(0, R([1, 2]));
  const g = good.map(x => [...x, R(AMT)]), b = bad.map(x => [...x, R(AMT)]), m = rg(150, 600, 10), cut = b.reduce((p, x) => p + x[2], 0), ok = g.reduce((p, x) => p + x[2], 0), a = m - cut, z = adj(0, 0, OUTS.filter(o => !/ebitdax?$/.test(o[3]) || ['capexebitda', 'wcebitda', 'debtebitda', 'divebitda', 'bbebitda'].includes(o[3])));
  if (a < 80) return;
  return { lead: `${eco()} is for sale. Management's adjusted EBITDA already adds back the costs marked "added back". Accept only the ones that are truly one-time.`, facts: [['Management\'s adjusted EBITDA', M(m)], ...mix([...g, ...b]).map(x => [x[0] + ' (added back)', M(x[2])])],
    parts: [L(AQ, 'M', a, 'A cost that keeps coming back is a normal cost, whatever it is called. Undo any add-back that will be there again next year.', 'Adjusted EBITDA = management\'s number - add-backs that repeat', 'Go line by line and ask whether that cost will show up again next year.', [`Repeats every year, so reverse it: ${b.map(x => `${x[1]} (${M(x[2])})`).join(' and ')}.`, `Truly one-time, so keep it: ${g.map(x => x[1]).join(' and ')}.`, `${M(m)} - ${M(cut)} = ${M(a)}.`],
      [[m, 'acceptall', 'That accepts every add-back. Some of these costs come back every year.'], [m - cut - ok, 'rejectall', 'That rejects every add-back. Some of these really were one-time.'], [m + cut, 'recadd', 'That adds the repeating costs again. Management already added them back, so take them out.'], [m - ok, 'recswap', 'That takes out the one-time costs and keeps the repeating ones. Do the opposite.'], ...(b.length > 1 ? b.map(x => [a + x[2], 'recmiss', `That still accepts ${x[1]}, which comes back every year.`]) : []), ...(g.length > 1 ? g.map(x => [a - x[2], 'recover', `That also rejects ${x[1]}, which really did happen only once.`]) : [])])],
    traps: z.traps(a) };
});

T('eb-owner', 'eb.rep', 2, () => {
  const eb = rg(20, 90, 5), pay = R([4, 5, 6, 7, 8, 9, 10]), mk = R([1, 2, 3]), per = R([1, 2, 3, 4, 5, 6]), d = pay - mk, a = eb + d + per, z = adj(0, 0, OUTS.filter(o => o[3] !== 'normalebitda' && o[3] !== 'recurebitda'));
  if (d <= 0 || d === per || d === mk) return;
  return { lead: `A buyer is looking at a family-owned ${R(['trucking company', 'food distributor', 'machine shop', 'construction supplier'])}. The buyer will hire an outside CEO.`, facts: [['Reported EBITDA', M(eb)], ...mix([['Owner\'s salary, expensed', M(pay)], ['Cost of a hired CEO', M(mk)], ['Family boat and vacations, expensed by the company', M(per)]])],
    parts: [L(AQ, 'M', a, 'Picture the business under a new owner. Swap in what the job would really cost, and drop anything that is personal.', 'Adjusted EBITDA = reported EBITDA + owner\'s pay - market pay + personal expenses', `The CEO swap alone is ${M(pay)} minus ${M(mk)}.`, [`Pay above market: ${M(pay)} - ${M(mk)} = ${M(d)}.`, `Personal costs: + ${M(per)}.`, `${M(eb)} + ${M(d)} + ${M(per)} = ${M(a)}.`],
      [[a + mk, 'ownerfull', 'That adds back all of the owner\'s pay. Someone still has to run the company, so keep the cost of a hired CEO.'], [a - per, 'ownerperk', 'That leaves out the personal expenses. A new owner would not pay for them.'], [a - d, 'ownerpay', 'That leaves out the pay adjustment.'], [eb - d + per, 'ownersign', 'That subtracts the extra pay. It already lowered profit, so add it back.']], { add: 1 })],
    traps: mix(OUTS.filter(o => o[3] !== 'normalebitda' && o[3] !== 'recurebitda')).slice(0, 4).map(o => { const x = R([2, 3, 4, 5, 6, 7, 8, 9, 10]); return tr([o[0], M(x)], o[2], [0, a + x, o[3], `That adds back ${o[1]}. ${o[2]}`], [0, a - x, o[3] + 'x', `That subtracts ${o[1]}. ${o[4]}`]); }) };
});

T('eb-pf', 'eb.rep', 3, () => {
  const [mo, sh, w] = R([[6, 2, 'July 1'], [3, 4, 'October 1'], [6, 2, 'July 1']]), fy = R([20, 40, 60, 80, 100, 120]), inc = fy / sh, eb = rg(100, 500, 10), add = fy - inc, z = adj(1, 0, OUTS.filter(o => o[3] !== 'normalebitda')), a = eb + add + z.net, pr = fy * R([6, 8, 10]);
  return { lead: `${eco()} bought a smaller rival on ${w}, and its year ends in December. You want EBITDA as if it had owned the rival all year.`, facts: [['Reported EBITDA, with the rival\'s last ' + mo + ' months in it', M(eb)], ...mix([['The rival\'s EBITDA for a full year, earned evenly', M(fy)], ...z.rows])],
    parts: [L('What should adjusted full-year EBITDA be?', 'M', a, 'Only part of the rival is in the reported number. Add the months that are missing, not the whole year.', 'Full-year EBITDA = reported + rival\'s EBITDA for the months before the deal + one-time costs', `${12 - mo} months are missing. Work out that share of ${M(fy)}.`, [`Missing ${12 - mo} months: ${M(add)}.`, ...z.show(), `${M(eb)} + ${M(add)} + ${M(z.net)} = ${M(a)}.`],
      [[a + inc, 'pffull', 'That adds the rival\'s whole year. Part of it is already in the reported number.'], [a - add, 'pfnone', 'That leaves out the months before the deal.'], mo === 3 ? [a - add + inc, 'pfwrong', 'That adds the months that are already in. Add the ones that are missing.'] : null, ...z.miss(a)], { add: 1 })],
    traps: [tr(['Price paid for the rival', M(pr)], 'The price is on the balance sheet. It does not change EBITDA.'), ...z.traps(a)] };
});

T('eb-ltm', 'eb.rep', 3, () => {
  const fy = rg(200, 800, 20), q1 = rg(60, 400, 10), q0 = rg(60, 400, 10), l = fy + q1 - q0, z = adj(1, 0, OUTS.filter(o => o[3] !== 'normalebitda'), 1, ', in the last 12 months'), a = l + z.net, n = R([6, 9]);
  if (q1 <= q0 || q0 > fy * .8 || q1 > fy || q1 > q0 * 1.6 || q0 < fy * n / 12 * .7) return;
  return { lead: `A lender wants the last 12 months of EBITDA at ${low(eco())}, which is partway through its year.`, facts: [['EBITDA, last full year', M(fy)], [`EBITDA, first ${n} months of this year`, M(q1)], [`EBITDA, same ${n} months last year`, M(q0)], ...z.rows],
    parts: [
      L('EBITDA for the last 12 months?', 'M', l, 'Start with a full year, add the new months, and drop the same months from last year so nothing is counted twice.', 'Last 12 months = last full year + this year so far - same period last year', `${M(fy)} + ${M(q1)} covers too many months. Take the old ones out.`, [`${M(fy)} + ${M(q1)} - ${M(q0)} = ${M(l)}.`], [[fy + q1, 'ltmdouble', 'That counts some months twice. Take out the same period from last year.'], [fy - q1 + q0, 'ltmflip', 'That has the two part-years swapped. Add the new months, drop the old ones.']]),
      L(AQ, 'M', a, EK, EF, `Start from ${M(l)}. For each item left, ask what it did to profit.`, [...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[l, 'noadj', 'That skips the one-time item.'], ...z.miss(a).filter(m => m[0] !== l)], { add: 1 })],
    traps: z.traps(a) };
});

T('eb-rev', 'eb.rev', 4, () => {
  const rv = rg(300, 1200, 100), cg = rg(100, 700, 50), op = rg(50, 300, 10), eb = rv - cg - op, da = R([20, 30, 35, 45, 55, 65]), z = adj(R([1, 2]), 0, [...mix(OUTS).slice(0, 5), ...BEL.slice(0, 2)], 0, ', in operating expenses'), a = eb + z.net;
  if (eb < 60) return;
  return { lead: `${eco()} shows D&A on its own line, so none of it is in the other costs.`, facts: [['Revenue', M(rv)], ['Cost of goods sold', M(cg)], ['Operating expenses', M(op)], ['D&A', M(da)], ...z.rows],
    parts: [L(AQ, 'M', a, 'Build down from revenue with only the costs EBITDA counts, then undo what happened once.', 'EBITDA = revenue - operating costs before D&A. ' + EF, `EBITDA first: ${M(rv)} - ${M(cg)} - ${M(op)} = ${M(eb)}.`, [`EBITDA: ${M(rv)} - ${M(cg)} - ${M(op)} = ${M(eb)}.`, ...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[a - da, 'dasep', 'That subtracts D&A. EBITDA is before D&A, so leave that line out.'], [a + da, 'daadd', 'That adds D&A. It is on its own line, so it was never taken out of this number.'], [eb, 'noadj', 'That is EBITDA before any adjustments.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a) };
});

T('eb-revin', 'eb.rev', 4, () => {
  const rv = rg(300, 1200, 100), cg = rg(100, 700, 50), op = rg(50, 300, 10), da = R([20, 30, 35, 40, 50, 60]), e = rv - cg - op, eb = e + da, z = adj(1, R([0, 1]), [...mix(OUTS).slice(0, 5), ...BEL.slice(0, 2)], 0, ''), a = eb + z.net;
  if (e < 40 || !z.net) return;
  return { lead: `${eco()} buries its D&A inside its other costs. Every one-time item below, gains included, runs through operating expenses.`, facts: [['Revenue', M(rv)], ['Cost of goods sold', M(cg)], ['Operating expenses', M(op)], ['D&A, inside those costs', M(da)], ...z.rows],
    parts: [L(AQ, 'M', a, 'When D&A is hidden inside the costs, subtracting those costs takes it out. Put it back.', 'EBITDA = revenue - costs + D&A inside them. ' + EF, `Operating income first: ${M(rv)} - ${M(cg)} - ${M(op)} = ${M(e)}.`, [`Operating income: ${M(e)}. Add D&A: ${M(eb)}.`, ...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[a - da, 'dainside', 'That skips D&A. It is inside the costs you subtracted, so add it back.'], [a - 2 * da, 'datwice', 'That subtracts D&A again. It is already inside the costs, so add it back.'], [eb, 'noadj', 'That is EBITDA before any adjustments.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a) };
});

T('eb-margin', 'eb.rev', 3, () => {
  const rv = rg(200, 1500, 100), mg = R([10, 15, 20, 25, 30, 35, 40]), a = rv * mg / 100, z = adj(R([1, 2]), R([0, 1]), OUTS), eb = a - z.net, cs = rv - eb;
  if (!z.net || eb < 40) return;
  return { lead: `${eco()} wants to know its true margin. One-time costs and gains are both netted into the operating costs below.`, facts: [['Revenue', M(rv)], ['Operating costs, before D&A', M(cs)], ...z.rows],
    parts: [
      L(AQ, 'M', a, EK, 'EBITDA = revenue - operating costs before D&A. ' + EF, `EBITDA first: ${M(rv)} - ${M(cs)} = ${M(eb)}.`, [`EBITDA: ${M(eb)}.`, ...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[eb, 'noadj', 'That is EBITDA before any adjustments.'], ...z.miss(a)], { add: 1 }),
      L('Adjusted EBITDA margin?', '%', mg, 'How many cents of each dollar of sales turn into EBITDA in a normal year?', 'Margin = adjusted EBITDA / revenue', `Divide ${M(a)} by ${M(rv)}.`, [`${M(a)} / ${M(rv)} = ${mg}%.`], [[eb / rv * 100, 'marginrep', 'That uses EBITDA before the adjustments.'], [a / cs * 100, 'margincost', 'That divides by costs. A margin is a share of revenue.']])],
    traps: z.traps(a) };
});

T('eb-revgain', 'eb.rev', 2, () => {
  const f = R([20, 30, 40, 50, 60, 80]), rn = rg(300, 1200, 100), rv = rn + f, cs = rg(150, 900, 50), eb = rv - cs, z = adj(1, 0, OUTS), a = eb - f + z.net, c = z.it[0];
  if (eb < 80 || a < 60 || f === z.net) return;
  return { lead: `${eco()} got a one-time payment from a customer that broke its contract, and booked it as revenue. The other one-time item is in its costs.`, facts: [['Revenue, with the payment in it', M(rv)], ['The one-time payment', M(f)], ['Operating costs, before D&A', M(cs)], ...z.rows],
    parts: [
      L('Revenue in a normal year?', 'M', rn, 'Sales that will not happen again are not part of a normal year.', 'Normal revenue = reported revenue - one-time revenue', `Take the ${M(f)} payment out of ${M(rv)}.`, [`${M(rv)} - ${M(f)} = ${M(rn)}.`], [[rv + f, 'revgainx', 'That adds the payment again. It is already in revenue.']]),
      L(AQ, 'M', a, 'One item pushed profit up once and another pulled it down once. Undo both.', EF, `Start from normal revenue: ${M(rn)} - ${M(cs)} = ${M(rn - cs)}.`, [`${M(rn)} - ${M(cs)} = ${M(rn - cs)}.`, ...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[a + f, 'revgain', 'That leaves the one-time payment in revenue.'], ...z.miss(a)], { add: 1 })],
    traps: z.traps(a).map(t => (t.hits = t.hits.map(h => [1, ...h.slice(1)]), t)) };
});

const XM = [2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7];
T('eb-lev', 'eb.use', 5, () => {
  const l1 = R(XM), l0 = R(XM), a = rg(60, 400, 10), db = a * l1, eb = db / l0, cs = R([20, 30, 50, 75]);
  if (l0 <= l1 || !okM(eb) || !okM(db) || a - eb > 120) return;
  const z = adj(R([1, 2]), R([0, 0, 1]), OUTS, 1, '', a - eb); if (!z) return;
  return { lead: `${eco()} wants to borrow, and the lender cares about EBITDA in a normal year.`, facts: [['Total debt', M(db)], ['Reported EBITDA', M(eb)], ...z.rows],
    parts: [
      L('Debt to EBITDA as reported?', 'x', l0, 'Leverage tells you how many years of EBITDA the debt equals.', 'Leverage = total debt / EBITDA', `Divide ${M(db)} by ${M(eb)}.`, [`${M(db)} / ${M(eb)} = ${X(l0)}.`], [[l1, 'levadj', 'That already uses adjusted EBITDA. This part wants the reported number.']]),
      L('Debt to adjusted EBITDA?', 'x', l1, 'The debt does not change. Only the EBITDA you divide by does.', 'Adjusted leverage = total debt / adjusted EBITDA', `Fix EBITDA first, starting from ${M(eb)}.`, [...z.show(), `Adjusted EBITDA: ${M(a)}.`, `${M(db)} / ${M(a)} = ${X(l1)}.`], [[l0, 'levrep', 'That uses reported EBITDA. Clean it up first.'], ...z.miss(a).map(m => [db / m[0], m[1], m[2]])])],
    traps: [...z.traps(a).map(t => (t.hits = t.hits.map(h => [1, db / h[1], h[2], h[3]]), t)).slice(0, 4), tr(['Cash', M(cs)], 'The question asks about total debt, not debt minus cash.', [0, (db - cs) / eb, 'netlev', 'That nets out cash. The question is about total debt.'])] };
});

T('eb-mult', 'eb.use', 4, () => {
  const m1 = R([6, 7, 7.5, 8, 9, 10, 11, 12]), a = rg(50, 300, 10), ev = a * m1, m0 = R([6, 7, 8, 9, 10, 11, 12, 14, 15, 16]), eb = ev / m0, db = rg(100, 400, 50);
  if (m0 === m1 || !okM(ev) || !okM(eb) || Math.abs(a - eb) > 120) return;
  const z = adj(R([1, 2]), R([0, 1]), OUTS, 1, '', a - eb); if (!z) return;
  return { lead: `${eco()} is being bought. What multiple is the buyer really paying?`, facts: [['Enterprise value', M(ev)], ['Reported EBITDA', M(eb)], ...z.rows],
    parts: [
      L('Multiple of reported EBITDA?', 'x', m0, 'A multiple is the price divided by one year of earnings.', 'Multiple = enterprise value / EBITDA', `Divide ${M(ev)} by ${M(eb)}.`, [`${M(ev)} / ${M(eb)} = ${X(m0)}.`], [[m1, 'multadj', 'That already uses adjusted EBITDA. This part wants the reported number.']]),
      L('Multiple of adjusted EBITDA?', 'x', m1, 'Same price, better measure of earnings. Clean up EBITDA before you divide.', 'Adjusted multiple = enterprise value / adjusted EBITDA', `Fix EBITDA first, starting from ${M(eb)}.`, [...z.show(), `Adjusted EBITDA: ${M(a)}.`, `${M(ev)} / ${M(a)} = ${X(m1)}.`], [[m0, 'multrep', 'That uses reported EBITDA. Clean it up first.'], ...z.miss(a).map(m => [ev / m[0], m[1], m[2]])])],
    traps: [...z.traps(a).map(t => (t.hits = t.hits.map(h => [1, ev / h[1], h[2], h[3]]), t)).slice(0, 4), tr(['Debt', M(db)], 'Enterprise value already includes the debt.', [0, (ev + db) / eb, 'evdebt2', 'That adds debt. Enterprise value already includes it.'])] };
});

T('eb-price', 'eb.use', 4, () => {
  const eb = rg(60, 300, 10), z = adj(R([1, 2]), R([0, 1]), OUTS), a = eb + z.net, m = R([5, 6, 7, 8, 9, 10, 12]), p = a * m;
  if (z.net <= 0) return;
  return { lead: `A buyer will pay ${m}x adjusted EBITDA for ${low(eco())}.`, facts: [['Reported EBITDA', M(eb)], ...z.rows],
    parts: [
      L(AQ, 'M', a, EK, EF, `Start at ${M(eb)} and take the one-time items one at a time.`, [...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[eb, 'noadj', 'That is the reported number.'], ...z.miss(a)], { add: 1 }),
      L('What enterprise value does that give?', 'M', p, 'The buyer is paying for a normal year, so use the cleaned-up number.', 'Enterprise value = adjusted EBITDA x multiple', `Multiply ${M(a)} by ${m}.`, [`${M(a)} x ${m} = ${M(p)}.`], [[eb * m, 'pricerep', 'That uses reported EBITDA. The buyer pays on the adjusted number.']]),
      L('How much of that value comes from the adjustments, net?', 'M', z.net * m, 'Every dollar you add to EBITDA is worth a full multiple in value. That is why sellers fight for add-backs.', 'Value from adjustments = net adjustments x multiple', `The adjustments added ${M(z.net)} of EBITDA.`, [`${M(z.net)} x ${m} = ${M(z.net * m)}.`], [[z.net, 'pricenomult', 'That is the change in EBITDA. The buyer pays a multiple of it.']])],
    traps: z.traps(a) };
});

T('eb-cut', 'eb.use', 4, () => {
  const a = rg(80, 400, 10), m = R([6, 7, 8, 9, 10, 12]), rj = R([5, 10, 15, 20, 25, 30, 40]), kp = R([10, 15, 20, 25, 35]), db = rg(100, 500, 50);
  if (rj === kp || a * m < db * 2) return;
  const [bad, bn] = R([['consulting fees that show up every year', 'the consulting fees'], ['equipment repairs that come up every year', 'the equipment repairs'], ['restructuring it books every single year', 'the restructuring']]);
  const cx = R([25, 45, 55, 65]);
  return { lead: `The seller of ${low(eco())} says adjusted EBITDA is ${M(a)}. The buyer's accountants check the add-backs.`, facts: [`The seller added back ${M(rj)} of ${bad}.`, `The seller also added back a ${M(kp)} lawsuit settlement, its first ever.`, `The buyer pays ${m}x and only accepts true one-time costs.`],
    parts: [
      L('What should adjusted EBITDA be after the review?', 'M', a - rj, 'An add-back only holds up if the cost is really gone next year.', 'Corrected EBITDA = seller\'s number - add-backs that repeat', `Ask of each add-back: will this cost be there next year?`, [`Reject ${bn}: ${M(a)} - ${M(rj)} = ${M(a - rj)}.`, 'Keep the lawsuit, which happened once.'], [[a - rj - kp, 'rejectall', 'That rejects the lawsuit too. It was truly one-time, so it stays.'], [a - kp, 'recswap', 'That rejects the lawsuit and keeps the repeating cost. Do the opposite.'], [a, 'acceptall', 'That accepts everything. One of these costs comes back every year.'], [a + rj, 'recadd', 'That adds the cost again. The seller already added it back, so take it out.']]),
      C('How much does the price change?', -rj * m, 'Losing a dollar of EBITDA costs the seller a full multiple.', 'Change in price = change in EBITDA x multiple', `EBITDA drops ${M(rj)}, and each dollar was priced at ${m}x.`, [`${M(rj)} x ${m} = ${M(rj * m)} off the price.`], [[-rj, 'pricenomult', 'That is the change in EBITDA. The price moves by a multiple of it.'], [-(rj + kp) * m, 'rejectall', 'That rejects both add-backs. The lawsuit was truly one-time.']])],
    traps: [tr(`CapEx was ${M(cx)}.`, EOUT.cpx[2], [0, a - rj - cx, 'capexebitdax', `That subtracts CapEx. ${EOUT.cpx[4]}`]), tr(`The company has ${M(db)} of debt.`, 'Debt decides how the price is split up, not what EBITDA is or how much the price moves.'), tr(`Receivables went up ${M(cx - 10)}.`, EOUT.rec[2], [0, a - rj - cx + 10, 'wcebitdax', `That subtracts the receivables. ${EOUT.rec[4]}`])] };
});

T('eb-cov', 'eb.use', 3, () => {
  const eb = rg(60, 300, 10), z = adj(R([1, 2]), R([0, 1]), OUTS), a = eb + z.net, k = R([3, 3.5, 4, 4.5, 5, 5.5, 6]), mx = a * k, db = rg(100, 1200, 50), rm = mx - db;
  if (!z.net || a < 50 || rm < 30 || rm > mx * .5) return;
  return { lead: `The loan agreement at ${low(eco())} caps total debt at ${X(k)} adjusted EBITDA.`, facts: [['Total debt today', M(db)], ['Reported EBITDA', M(eb)], ...z.rows],
    parts: [
      L(AQ, 'M', a, EK, EF, `Start at ${M(eb)} and take the one-time items one at a time.`, [...z.show(), `Adjusted EBITDA: ${M(a)}.`], [[eb, 'noadj', 'That is the reported number.'], ...z.miss(a)], { add: 1 }),
      L('How much more can it borrow?', 'M', rm, 'Find the most debt the cap allows, then see how much is already used.', 'Room = cap x adjusted EBITDA - debt today', `The cap allows ${N(k)} times ${M(a)}.`, [`${N(k)} x ${M(a)} = ${M(mx)} of total debt allowed.`, `${M(mx)} - ${M(db)} = ${M(rm)}.`], [[mx, 'roomall', 'That is the most total debt allowed. Some of it is already used.'], [eb * k - db, 'roomrep', 'That uses reported EBITDA. The cap is on the adjusted number.']])],
    traps: z.traps(a) };
});

T('eb-eqv', 'eb.use', 3, () => {
  const eb = rg(60, 300, 10), z = adj(R([1, 2]), R([0, 1]), OUTS.filter(o => o[3] !== 'debtebitda')), a = eb + z.net, m = R([6, 7, 8, 9, 10]), ev = a * m, db = rg(100, 800, 50), c = R([20, 40, 50, 80, 100]), eq = ev - db + c;
  if (!z.net || a < 50 || eq < ev * .3 || db === c) return;
  return { lead: `The family that owns ${low(eco())} is selling at ${m}x adjusted EBITDA. How much do they walk away with?`, facts: [['Reported EBITDA', M(eb)], ...mix([['Debt', M(db)], ['Cash', M(c)], ...z.rows])],
    parts: [
      L('Enterprise value?', 'M', ev, 'The multiple goes on a normal year of EBITDA, so clean it up first.', 'Enterprise value = adjusted EBITDA x multiple', `Fix EBITDA first, starting from ${M(eb)}.`, [...z.show(), `Adjusted EBITDA ${M(a)} x ${m} = ${M(ev)}.`], [[eb * m, 'pricerep', 'That uses reported EBITDA. The multiple goes on the adjusted number.'], ...z.miss(a).map(x => [x[0] * m, x[1], x[2]])]),
      L('What is the family\'s equity worth?', 'M', eq, 'The price covers the whole business. Lenders get paid first, and the owners keep the cash.', 'Equity value = enterprise value - debt + cash', `Take ${M(db)} of debt off ${M(ev)}.`, [`${M(ev)} - ${M(db)} + ${M(c)} = ${M(eq)}.`], [[ev + db - c, 'bridgeflip', 'That goes the wrong way. Debt comes off, and cash goes on.'], [ev - db, 'bridgecash', 'That skips the cash, which belongs to the owners.'], [ev + c, 'bridgedebt', 'That skips the debt. Lenders get paid first.'], [ev - db - c, 'bridgecashx', 'That subtracts the cash. The owners keep it.']])],
    traps: z.traps(a).map(t => (t.hits = t.hits.map(h => [0, h[1] * m, h[2], h[3]]), t)) };
});
