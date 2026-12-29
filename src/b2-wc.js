// ==================== WORKING CAPITAL AND CASH FLOW ====================
// signed list builder: every item has a true effect on the answer, and each way of getting it wrong is a known number
const sgn = x => (x < 0 ? '-' : '') + M(x);
function addup(items, ans) {       // items: {a: true effect, om: [tag, msg] if left out, fl: [tag, msg] if the sign is flipped}
  const m = [];
  for (const i of items) { if (i.om) m.push([ans - i.a, ...i.om]); if (i.fl) m.push([ans - 2 * i.a, ...i.fl]); }
  return m;
}
const CASHT = (ans, i) => { const n = R([40, 60, 80, 120, 150, 180]); return tr(['Cash', M(n)], 'Cash is what working capital turns into. Operating working capital leaves it out.', [i, ans + n, 'owccash', 'That counts cash. Operating working capital leaves out cash, investments and debt.']); };

T('wc-owc', 'wc.lvl', 4, () => {
  const ar = rg(40, 250, 10), iv = rg(20, 200, 10), pp = R([5, 10, 15, 20]), ap = rg(20, 160, 10), ac = R([5, 10, 15, 20, 25, 30]), df = R([0, 0, 15, 25, 35, 45]);
  const a = ar + iv + pp - ap - ac - df; if (a < 20) return;
  const st = R([25, 45, 55, 65, 75]), iv2 = R([35, 60, 85, 90]), pe = rg(300, 900, 50);
  const it = [{ a: ar, om: ['owcar', 'That leaves out receivables, which customers owe the company.'] }, { a: iv, om: ['owcinv', 'That leaves out inventory.'] }, { a: pp, om: ['owcprep', 'That leaves out prepaid expenses. They are an operating asset.'] },
    { a: -ap, om: ['owcap', 'That leaves out payables.'], fl: ['owcapsign', 'That adds payables. The company owes them, so they come off.'] }, { a: -ac, om: ['owcacc', 'That leaves out accrued expenses. They are money owed for running the business.'], fl: ['owcaccsign', 'That adds accrued expenses. They are owed, so they come off.'] }];
  if (df) it.push({ a: -df, om: ['owcdef', 'That leaves out deferred revenue. It is owed to customers, so it is an operating liability.'], fl: ['owcdefsign', 'That adds deferred revenue. It is a liability, so it comes off.'] });
  return { lead: `Here are some balance sheet lines for ${low(co())}.`, facts: mix([['Accounts receivable', M(ar)], ['Inventory', M(iv)], ['Prepaid expenses', M(pp)], ['Accounts payable', M(ap)], ['Accrued expenses', M(ac)], ...(df ? [['Deferred revenue', M(df)]] : [])]),
    parts: [L('Operating working capital?', 'M', a, 'Count only what comes from running the business day to day, like money customers owe and bills not paid yet.', 'Operating working capital = (receivables + inventory + prepaids) - (payables + accrued expenses + deferred revenue)', `Operating assets are ${M(ar)} + ${M(iv)} + ${M(pp)}.`, [`Operating assets: ${M(ar + iv + pp)}.`, `Operating liabilities: ${M(ap + ac + df)}.`, `Working capital: ${M(a)}.`], addup(it, a), { add: 1 })],
    traps: [CASHT(a, 0),
      tr(['Short-term debt', M(st)], 'Debt is financing, not running the business.', [0, a - st, 'owcdebt', 'That subtracts short-term debt. Debt is financing, so it stays out.']),
      tr(['Short-term investments', M(iv2)], 'Investments are treated like cash.', [0, a + iv2, 'owccash', 'That counts investments. Operating working capital leaves out cash, investments and debt.']),
      tr(['PP&E', M(pe)], 'PP&E is a long-term asset.', [0, a + pe, 'owcppe', 'That counts PP&E, which is a long-term asset.'])] };
});

T('wc-both', 'wc.lvl', 2, () => {
  const c = rg(40, 200, 20), ar = rg(40, 250, 10), iv = rg(20, 200, 10), ap = rg(20, 160, 10), sd = rg(20, 120, 10), wc = c + ar + iv - ap - sd, owc = ar + iv - ap, pe = rg(300, 900, 50), ld = rg(200, 700, 50);
  if (wc < 20 || owc < 20 || wc === owc) return;
  return { lead: `${co()} has these on its balance sheet.`, facts: mix([['Cash', M(c)], ['Accounts receivable', M(ar)], ['Inventory', M(iv)], ['Accounts payable', M(ap)], ['Debt due within a year', M(sd)]]),
    parts: [
      L('Working capital by the textbook definition?', 'M', wc, 'The textbook version takes everything short term, including cash and debt due soon.', 'Working capital = current assets - current liabilities', `Current assets are ${M(c)} + ${M(ar)} + ${M(iv)}.`, [`${M(c + ar + iv)} of current assets - ${M(ap + sd)} of current liabilities = ${M(wc)}.`], [[owc, 'wctext', 'That leaves out cash and short-term debt. The textbook version includes both.'], [wc + sd, 'wcstd', 'That leaves out debt due within a year, which is a current liability.'], [wc - c, 'wccash', 'That leaves out cash, which is a current asset.']]),
      L('Operating working capital?', 'M', owc, 'Bankers care about the cash tied up in running the business, so cash itself and debt come out.', 'Operating working capital = operating current assets - operating current liabilities', `Keep receivables, inventory and payables.`, [`${M(ar)} + ${M(iv)} - ${M(ap)} = ${M(owc)}.`], [[wc, 'owcboth', 'That is the textbook version again. Take out cash and debt.'], [owc + c, 'owccash', 'That still counts cash.'], [owc - sd, 'owcdebt', 'That still subtracts debt.']])],
    traps: [tr(['PP&E', M(pe)], 'PP&E is a long-term asset.', [0, wc + pe, 'owcppe', 'That counts PP&E, which is a long-term asset.']), tr(['Debt due in five years', M(ld)], 'Long-term debt is not a current liability.', [0, wc - ld, 'wcltd', 'That subtracts long-term debt. Only what is due within a year is current.']), tr(['Goodwill', M(pe / 2)], 'Goodwill is a long-term asset.', [0, wc + pe / 2, 'wcgw', 'That counts goodwill, which is a long-term asset.'])] };
});

const MV = { ar: ['Accounts receivable', 1], iv: ['Inventory', 1], pp: ['Prepaid expenses', 1], ap: ['Accounts payable', -1], ac: ['Accrued expenses', -1], df: ['Deferred revenue', -1] };
const mvs = n => mix(Object.keys(MV)).slice(0, n).map(k => { const d = R([1, 1, -1]), x = rg(10, 80, 5); return { k, n: MV[k][0], w: MV[k][1], d, x, e: d * x * MV[k][1] }; });
const mvt = m => /s$/.test(m.n) ? `${m.n} ${m.d > 0 ? 'rise' : 'fall'} ${M(m.x)}.` : `${m.n} ${m.d > 0 ? 'rises' : 'falls'} ${M(m.x)}.`;
const mvwhy = m => m.w > 0 ? 'An asset going up uses cash, and one going down frees it.' : 'A liability going up saves cash, and one going down uses it.';

T('wc-chg', 'wc.chg', 5, () => {
  const ms = mvs(R([2, 3, 3])), d = ms.reduce((a, m) => a + m.e, 0), dr = R([20, 50, 90, 100]), cx = R([40, 60, 110, 120]);
  if (!d) return;
  return { lead: `Over the year at ${low(co())}, a few balance sheet lines move.`, facts: ms.map(mvt),
    parts: [
      C('Change in operating working capital?', d, 'Assets going up tie up money. Liabilities going up mean someone else is funding you.', 'Change = increase in operating assets - increase in operating liabilities', `Take ${low(ms[0].n)} first: it moves working capital ${ud(ms[0].e)}.`, [...ms.map(m => `The change in ${low(m.n)} moves working capital ${ud(m.e)}.`), `Total: ${ud(d)}.`], ms.flatMap(m => [[d - 2 * m.e, 'mv' + m.k, `That has ${low(m.n)} the wrong way. ${m.w > 0 ? 'It is an asset, so working capital moves the same way it does.' : 'It is a liability, so working capital moves the opposite way.'}`], [d - m.e, 'mv' + m.k + 'om', `That leaves out ${low(m.n)}.`]]), { add: 1 }),
      C('Effect of that change on cash flow?', -d, 'More working capital means more cash stuck in the business.', 'Cash effect = -(change in working capital)', `Working capital is ${ud(d)}. Cash goes the other way.`, [`Working capital ${ud(d)}, so cash ${ud(-d)}.`], [[0, 'wcnoeffect', 'It does matter. Money tied up in working capital is money not in the bank.']])],
    traps: [tr(`It draws ${M(dr)} on its credit line.`, 'Borrowing is financing. It is not working capital.', [0, d - dr, 'owcdebt', 'That treats the borrowing as working capital. Debt is financing.']), tr(`It spends ${M(cx)} on new equipment.`, 'CapEx is investing, not working capital.', [0, d + cx, 'capexwc', 'That counts CapEx as working capital. Equipment is a long-term asset.']), tr(`It ends the year with ${M(R([150, 250, 300]))} of cash.`, 'Cash is not part of operating working capital.')] };
});

T('wc-roll', 'wc.chg', 3, () => {
  const s = rg(60, 300, 20), ms = mvs(R([2, 3])), d = ms.reduce((a, m) => a + m.e, 0), e = s + d, bb = R([30, 50, 70, 95]), st = R([45, 85, 100, 110]);
  if (!d || e < 20 || bb === d) return;
  return { lead: `${co()} is closing its books.`, facts: [`Operating working capital started the year at ${M(s)}.`, ...ms.map(mvt)],
    parts: [L('Operating working capital at year end?', 'M', e, 'Start with last year and add every operating asset that grew. Liabilities that grew pull it down.', 'Ending = beginning + change in operating assets - change in operating liabilities', `Start at ${M(s)}. The change in ${low(ms[0].n)} moves it ${ud(ms[0].e)}.`, [...ms.map(m => `The change in ${low(m.n)} moves working capital ${ud(m.e)}.`), `${M(s)} ${d < 0 ? '-' : '+'} ${M(d)} = ${M(e)}.`], [...ms.flatMap(m => [[e - 2 * m.e, 'mv' + m.k, `That has ${low(m.n)} the wrong way. ${m.w > 0 ? 'It is an asset, so working capital moves the same way it does.' : 'It is a liability, so working capital moves the opposite way.'}`], [e - m.e, 'mv' + m.k + 'om', `That leaves out ${low(m.n)}.`]])], { add: 1 })],
    traps: [tr(`It buys back ${M(bb)} of its stock.`, 'A buyback is financing. It uses cash, not working capital.', [0, e - bb, 'bbwc', 'That takes out the buyback, which is financing.']), tr(`It takes out a ${M(st)} short-term loan.`, 'A loan is financing, even a short one.', [0, e - st, 'owcdebt', 'That treats the loan as working capital. Debt stays out.']), tr(`Its cash grows by ${M(st + 15)}.`, 'Cash is not part of operating working capital.', [0, e + st + 15, 'owccash', 'That counts cash, which stays out.'])] };
});

T('wc-solve', 'wc.chg', 2, () => {
  const iv = rg(10, 90, 10), ap = rg(10, 80, 5), ar = R([1, 1, -1]) * rg(10, 90, 5), d = ar + iv - ap, dr = R([25, 45, 55, 100]);
  if (!d || iv === ap) return;
  return { lead: `You know the total change in working capital at ${low(co())}, but one line is missing.`, facts: [`Operating working capital ${d > 0 ? 'rose' : 'fell'} ${M(d)}.`, `Inventory rose ${M(iv)}.`, `Payables rose ${M(ap)}.`, 'Only one other operating line moved: receivables.'],
    parts: [C('How much did receivables change?', ar, 'The pieces have to add up to the total. Work out what the known pieces do, then see what is left.', 'Change in receivables = change in working capital - change in inventory + change in payables', `Inventory and payables together move working capital ${ud(iv - ap)}.`, [`Known pieces: ${ud(iv - ap)}.`, `Total is ${ud(d)}, so receivables is ${ud(ar)}.`], [[d - iv - ap, 'mvap', 'That has payables the wrong way. Payables rising lowers working capital.'], [d + iv + ap, 'mviv', 'That has inventory the wrong way. Inventory rising adds to working capital.'], [d + iv - ap, 'solvesign', 'That adds the known pieces to the total. Take them off the total instead.'], [d - iv, 'mvapom', 'That leaves out payables.'], [d + ap, 'mvivom', 'That leaves out inventory.']])],
    traps: [tr(`It also borrowed ${M(dr)}.`, 'Debt is not part of operating working capital.', [0, ar + dr, 'owcdebt', 'That works the borrowing in. Debt is not working capital.']), tr(`Sales grew ${R([5, 10, 15])}%.`, 'Growth can cause receivables to rise, but it does not tell you the amount.'), tr(`CapEx was ${M(dr + 20)}.`, 'CapEx is not working capital.', [0, ar - dr - 20, 'capexwc', 'That works CapEx in. Equipment is not working capital.'])] };
});

T('wc-grow', 'wc.chg', 3, () => {
  const p = R([5, 10, 15, 20, 25]), r0 = rg(200, 1500, 100), g = rg(100, 600, 100), r1 = r0 + g, d = g * p / 100, m = R([20, 30, 40]);
  return { lead: `${co()} needs working capital equal to a steady share of its sales.`, facts: [`Working capital runs at ${p}% of revenue.`, `Revenue grows from ${M(r0)} to ${M(r1)}.`],
    parts: [
      C('Change in working capital?', d, 'Only the new sales need new working capital. The old sales already have theirs.', 'Change in working capital = growth in revenue x working capital share', `Revenue grows by ${M(r1)} minus ${M(r0)}.`, [`${M(g)} x ${p}% = ${M(d)}.`], [[r1 * p / 100, 'wclevel', 'That is the total balance at the end, not the change.'], [g, 'wcshare', 'That is the growth in sales. Only a share of it gets tied up.']]),
      C('Effect of that change on cash flow?', -d, 'Growth has to be funded before it pays off.', 'Cash effect = -(change in working capital)', `Working capital goes up ${M(d)}. Cash goes the other way.`, [`Cash down ${M(d)}.`], [[0, 'wcnoeffect', 'It does matter. Money tied up in working capital is money not in the bank.']])],
    traps: [tr(`Its EBITDA margin is ${m}%.`, 'The margin tells you profit, not cash tied up.', [0, g * m / 100, 'marginwc', 'That uses the margin. Use the working capital share.']), tr(`It has ${M(R([50, 150, 250]))} of cash.`, 'Cash on hand does not change how much the growth ties up.'), tr(`It plans ${M(d + 40)} of CapEx.`, 'CapEx is separate from working capital.', [1, -d - d - 40, 'capexwc', 'That adds CapEx. The question is only about working capital.'])] };
});

// ---- operating and free cash flow ----
function cfoset() {
  const ni = rg(60, 400, 10), da = rg(20, 120, 10), sb = R([0, 0, 5, 10, 15, 25]), ms = mvs(R([2, 3])), wc = -ms.reduce((a, m) => a + m.e, 0), cfo = ni + da + sb + wc;
  const it = [{ a: da, om: ['cfoda', 'That does not add back D&A, which is non-cash.'], fl: ['cfodasign', 'That subtracts D&A. It already lowered net income, so it gets added back.'] }];
  if (sb) it.push({ a: sb, om: ['cfosbc', 'That does not add back stock comp, which is non-cash.'], fl: ['cfosbcsign', 'That subtracts stock comp. It gets added back.'] });
  for (const m of ms) it.push({ a: -m.e, om: ['cf' + m.k + 'om', `That leaves out the change in ${low(m.n)}.`], fl: ['cf' + m.k, `That has ${low(m.n)} the wrong way. ${mvwhy(m)}`] });
  const rows = [['Net income', M(ni)], ['D&A', M(da)], ...(sb ? [['Stock-based compensation', M(sb)]] : []), ...ms.map(m => [`${m.d > 0 ? 'Increase' : 'Decrease'} in ${low(m.n)}`, M(m.x)])];
  return { ni, da, sb, ms, wc, cfo, it, rows };
}
const CFT = (ans, i, noCapex) => {
  const cx = R([35, 55, 65, 85, 95, 130]), db = R([45, 75, 105, 140]), dv = R([20, 40, 50, 60]);
  return [...(noCapex ? [] : [tr(['CapEx', M(cx)], 'CapEx is investing cash flow. It never sits in cash flow from operations.', [i, ans - cx, 'capexcfo', 'That subtracts CapEx. CapEx is investing cash flow, not operating.'])]),
    tr(['Debt repaid', M(db === cx ? db + 10 : db)], 'Repaying principal is financing cash flow.', [i, ans - (db === cx ? db + 10 : db), 'debtcfo', 'That subtracts the debt repayment. Principal is financing cash flow.']),
    tr(['Dividends paid', M(dv)], 'Dividends are financing cash flow.', [i, ans - dv, 'divcfo', 'That subtracts dividends. They are financing cash flow.']),
    tr(['New stock issued', M(dv + 90)], 'Selling stock is financing cash flow.', [i, ans + dv + 90, 'stockcfo', 'That adds the stock sale. It is financing cash flow.'])];
};

T('cf-cfo', 'wc.cfo', 5, () => {
  const s = cfoset(); if (s.cfo < 30 || !s.wc) return;
  return { lead: `Here is a year at ${low(co())}.`, facts: s.rows,
    parts: [L('Cash flow from operations?', 'M', s.cfo, 'Start with profit. Add back costs that used no cash. Then adjust for cash tied up in the business or freed from it.', 'Operating cash flow = net income + non-cash charges - increase in working capital', `Net income plus non-cash charges is ${M(s.ni + s.da + s.sb)}.`, [`${M(s.ni)} + ${M(s.da)}${s.sb ? ` + ${M(s.sb)}` : ''} = ${M(s.ni + s.da + s.sb)}.`, `Working capital moves cash ${ud(s.wc)}.`, `Operating cash flow: ${M(s.cfo)}.`], addup(s.it, s.cfo), { add: 1 })],
    traps: CFT(s.cfo, 0) };
});

T('cf-fcf', 'wc.cfo', 5, () => {
  const s = cfoset(), cx = rg(20, 200, 10), f = s.cfo - cx; if (f < 20 || !s.wc) return;
  return { lead: `Here is a year at ${low(co())}.`, facts: [...s.rows, ['CapEx', M(cx)]],
    parts: [
      L('Cash flow from operations?', 'M', s.cfo, 'This is cash from running the business, before any spending on buildings and equipment.', 'Operating cash flow = net income + non-cash charges - increase in working capital', `Net income plus non-cash charges is ${M(s.ni + s.da + s.sb)}.`, [`${M(s.ni + s.da + s.sb)} before working capital.`, `Working capital moves cash ${ud(s.wc)}.`, `Operating cash flow: ${M(s.cfo)}.`], [[f, 'capexcfo', 'That already takes out CapEx. CapEx is investing cash flow, so it comes after this.'], ...addup(s.it, s.cfo)], { add: 1 }),
      L('Free cash flow?', 'M', f, 'A company has to keep buying equipment. What is left after that is truly free.', 'Free cash flow = operating cash flow - CapEx', `Take ${M(cx)} of CapEx off ${M(s.cfo)}.`, [`${M(s.cfo)} - ${M(cx)} = ${M(f)}.`], [[s.cfo + cx, 'fcfsign', 'That adds CapEx. It is cash going out.'], [s.cfo - cx - s.da, 'fcfda', 'That takes out D&A too. CapEx is the cash version of that cost.']])],
    traps: CFT(f, 1, 1) };
});

T('cf-back', 'wc.cfo', 2, () => {
  const ni = rg(60, 400, 10), da = rg(20, 120, 10), wc = R([10, 15, 20, 25, 30, 40]), cx = rg(30, 160, 10), f = ni + da - wc - cx, dv = R([35, 45, 55, 70]);
  if (f < 30) return;
  return { lead: `You only have the cash numbers for ${low(co())}.`, facts: [`Free cash flow after CapEx was ${M(f)}.`, `CapEx was ${M(cx)}.`, `D&A was ${M(da)}.`, `Working capital went up ${M(wc)}. There were no other non-cash items.`],
    parts: [L('What was net income?', 'M', ni, 'Run the cash flow statement in reverse. Whatever was taken out goes back in, and the other way around.', 'Net income = free cash flow + CapEx + increase in working capital - D&A', `Add CapEx back to get operating cash flow: ${M(f)} + ${M(cx)}.`, [`${M(f)} + ${M(cx)} = ${M(f + cx)} of operating cash flow.`, `+ ${M(wc)} of working capital - ${M(da)} of D&A = ${M(ni)}.`], [[f + cx + wc + da, 'cfodasign', 'That adds D&A. It was already added to reach cash flow, so take it off to get back to net income.'], [f + cx - wc - da, 'backwc', 'That subtracts working capital. It used cash, so put it back.'], [f + wc - da, 'backcapex', 'That skips CapEx. It was taken out, so put it back.'], [f + cx - da, 'cfwcom', 'That skips working capital.']])],
    traps: [tr(`It paid ${M(dv)} of dividends.`, 'Dividends come out after free cash flow.', [0, ni + dv, 'divcfo', 'That adds dividends back. They were never taken out of free cash flow.']), tr(`It repaid ${M(dv + 50)} of debt.`, 'Repaying debt comes after free cash flow.', [0, ni + dv + 50, 'debtcfo', 'That adds the debt repayment back. It was never taken out.']), tr(`Revenue was ${M(ni * 5)}.`, 'You do not need revenue to walk back from cash.')] };
});

T('cf-gain', 'wc.cfo', 3, () => {
  const ni = rg(80, 400, 10), da = rg(20, 100, 10), g = rg(10, 60, 10), pr = g + rg(40, 200, 10), cx = rg(20, 160, 10), cfo = ni + da - g, cfi = pr - cx, bv = pr - g, dv = R([25, 35, 45, 55]);
  if (!cfi || g === da) return;
  return { lead: `${co()} sold an old building during the year.`, facts: [`Net income was ${M(ni)}, including a ${M(g)} gain on the building.`, `D&A was ${M(da)}.`, `The building sold for ${M(pr)} in cash.`, `CapEx was ${M(cx)}. Working capital was flat.`],
    parts: [
      L('Cash flow from operations?', 'M', cfo, 'The gain is not operating cash. The cash from the sale shows up in full somewhere else.', 'Operating cash flow = net income + D&A - gain on sale', `Net income plus D&A is ${M(ni + da)}.`, [`${M(ni)} + ${M(da)} - ${M(g)} = ${M(cfo)}.`], [[ni + da, 'gainrev', 'That leaves the gain in. It gets reversed, because the full price shows up in investing.'], [ni + da + g, 'gainsign', 'That adds the gain again. It is already in net income, so take it out.'], [cfo + pr, 'procops', 'That puts the sale price in operations. It belongs in investing.']]),
      C('Cash flow from investing?', cfi, 'Buying and selling long-term assets both live here, at the full cash amount.', 'Investing cash flow = sale proceeds - CapEx', `${M(pr)} came in from the building.`, [`${M(pr)} - ${M(cx)} = ${sgn(cfi)}.`], [[g - cx, 'gaininv', 'That uses the gain. Investing shows the full price.'], [pr, 'capexinv', 'That leaves out CapEx.'], [-cx, 'procmiss', 'That leaves out the building sale.']])],
    traps: [tr(`The building was on the books at ${M(bv)}.`, 'Book value is only for working out the gain, which you already have.', [1, bv - cx, 'bvinv', 'That uses book value. Investing shows the cash received.']), tr(`It paid ${M(dv)} of dividends.`, 'Dividends are financing cash flow.', [0, cfo - dv, 'divcfo', 'That subtracts dividends. They are financing cash flow.']), tr(`It borrowed ${M(dv * 2 + 70)}.`, 'New debt is financing cash flow.', [1, cfi + dv * 2 + 70, 'debtinv', 'That adds the loan. It is financing cash flow.'])] };
});

T('cf-ebfcf', 'wc.cfo', 4, () => {
  const eb = rg(100, 600, 50), i = rg(10, 80, 10), tx = rg(10, 80, 10), wc = R([5, 10, 15, 20, 30]), cx = rg(10, 150, 10), f = eb - i - tx - wc - cx, cv = f / eb * 100, da = R([25, 35, 45, 55, 65]);
  if (f < 20 || !Number.isInteger(cv)) return;
  const it = [{ a: -i, om: ['fcfint', 'That skips cash interest.'] }, { a: -tx, om: ['fcftax', 'That skips cash taxes.'] }, { a: -wc, om: ['fcfwc', 'That skips the working capital increase.'], fl: ['fcfwcsign', 'That adds the working capital increase. It uses cash.'] }, { a: -cx, om: ['fcfcapex', 'That skips CapEx.'] }];
  return { lead: `${co()} looks great on EBITDA. How much is really cash?`, facts: [['EBITDA', M(eb)], ...mix([['Cash interest', M(i)], ['Cash taxes', M(tx)], ['Increase in working capital', M(wc)], ['CapEx', M(cx)]])],
    parts: [
      L('Free cash flow, after interest and taxes?', 'M', f, 'EBITDA ignores four real uses of cash: lenders, the government, working capital and equipment.', 'Free cash flow = EBITDA - interest - taxes - increase in working capital - CapEx', `Interest and taxes take ${M(i + tx)}.`, [`${M(eb)} - ${M(i)} - ${M(tx)} - ${M(wc)} - ${M(cx)} = ${M(f)}.`], addup(it, f), { add: 1 }),
      L('What percent of EBITDA turned into that free cash flow?', '%', cv, 'It tells you how much of each dollar of EBITDA you could really spend.', 'Cash conversion = free cash flow / EBITDA', `Divide ${M(f)} by ${M(eb)}.`, [`${M(f)} / ${M(eb)} = ${pc(cv)}.`], [[100 - cv, 'convflip', 'That is the share that got used up. Give the share that is left.']])],
    traps: [tr(['D&A', M(da)], 'EBITDA is already before D&A, and D&A is not cash.', [0, f + da, 'ebdatwice', 'That adds D&A. EBITDA already has it added back.'], [0, f - da, 'ebdasub', 'That subtracts D&A. It is not cash, and EBITDA is already before it.']), tr(['Revenue', M(eb * 4)], 'Revenue is already inside EBITDA.'), tr(['Goodwill', M(da * 10)], 'Goodwill is a balance sheet asset. It is not a use of cash this year.')] };
});

T('cf-ufcf', 'wc.ufcf', 5, () => {
  const [t, b] = TX(), e = b * rg(2, 10, 1), da = rg(20, 120, 10), wc = R([5, 10, 15, 20, 30, 40]) * R([1, 1, -1]), cx = rg(20, 160, 10), np = e * (100 - t) / 100, u = np + da - wc - cx, i = R([20, 30, 45, 60]), dv = R([25, 35, 50]);
  if (u < 20 || u === np || da === wc) return;
  const it = [{ a: da, om: ['ufda', 'That does not add back D&A.'], fl: ['ufdasign', 'That subtracts D&A. It is non-cash, so it gets added back.'] }, { a: -wc, om: ['ufwc', 'That skips working capital.'], fl: ['ufwcsign', `That has working capital the wrong way. ${wc > 0 ? 'An increase uses cash.' : 'A decrease frees up cash.'}`] }, { a: -cx, om: ['ufcapex', 'That skips CapEx.'], fl: ['ufcapexsign', 'That adds CapEx. It is cash going out.'] }];
  return { lead: `${co()} has these numbers for the year.`, facts: [['Operating income', M(e)], ['Tax rate', pc(t)], ['D&A', M(da)], [`${wc > 0 ? 'Increase' : 'Decrease'} in working capital`, M(wc)], ['CapEx', M(cx)]],
    parts: [
      L('Operating income after taxes?', 'M', np, 'Tax the operating profit as if the company had no debt.', 'After-tax operating income = operating income x (1 - tax rate)', `Take ${t}% off ${M(e)}.`, [`${M(e)} x ${100 - t}% = ${M(np)}.`], [[e * t / 100, 'taxpiece', 'That is the tax. Keep the other part.'], [e, 'tax', 'That is before tax.']]),
      L('Cash flow available to all investors, before any debt payments?', 'M', u, 'This cash belongs to lenders and shareholders together. Ask who has been paid so far.', 'Unlevered free cash flow = after-tax operating income + D&A - increase in working capital - CapEx', `Start at ${M(np)} and add back ${M(da)} of D&A.`, [`${M(np)} + ${M(da)} ${wc > 0 ? '-' : '+'} ${M(wc)} - ${M(cx)} = ${M(u)}.`], [...addup(it, u), [u + e - np, 'tax', 'That skips the tax on operating income.']], { add: 1 })],
    traps: [tr(['Interest expense', M(i)], 'This cash flow is before lenders are paid, so interest stays out.', [1, u - i, 'ufint', 'That subtracts interest. This cash flow belongs to all investors, so it comes before interest.'], [1, u - i * (100 - t) / 100, 'ufint2', 'That subtracts after-tax interest. This cash flow comes before interest.']), tr(['Debt repaid', M(i + 45)], 'It is before any debt payments.', [1, u - i - 45, 'ufdebt', 'That subtracts the debt repayment. This cash flow comes before debt payments.']), tr(['Dividends paid', M(dv)], 'Dividends are what shareholders do with the cash afterward.', [1, u - dv, 'ufdiv', 'That subtracts dividends. They come out later.'])] };
});

T('cf-lfcf', 'wc.ufcf', 3, () => {
  const [t, b] = TX(), i = rg(10, 80, 10), p = b * rg(1, 8, 1), e = p + i, ni = p * (100 - t) / 100, da = rg(20, 120, 10), wc = R([5, 10, 15, 20, 30]), cx = rg(20, 130, 10), m = R([10, 20, 25, 30, 40]), f = ni + da - wc - cx - m, dv = R([35, 45, 55]);
  if (f < 10) return;
  const it = [{ a: da, om: ['ufda', 'That does not add back D&A.'] }, { a: -wc, om: ['ufwc', 'That skips working capital.'], fl: ['ufwcsign', 'That has working capital the wrong way. An increase uses cash.'] }, { a: -cx, om: ['ufcapex', 'That skips CapEx.'] }, { a: -m, om: ['lfmand', 'That skips the required loan payment. Shareholders cannot touch that money.'] }];
  return { lead: `How much cash is left for shareholders at ${low(co())}?`, facts: [['Operating income', M(e)], ['Interest expense', M(i)], ['Tax rate', pc(t)], ['D&A', M(da)], ['Increase in working capital', M(wc)], ['CapEx', M(cx)], ['Required loan principal payment', M(m)]],
    parts: [
      L('Net income?', 'M', ni, 'Lenders get their interest before the tax bill is figured.', 'Net income = (operating income - interest) x (1 - tax rate)', `Pre-tax income is ${M(e)} minus ${M(i)}.`, [`${M(p)} x ${100 - t}% = ${M(ni)}.`], [[e * (100 - t) / 100, 'intmiss', 'That skips interest.'], [p, 'tax', 'That is before tax.']]),
      L('Cash flow left after required debt payments?', 'M', f, 'This is what shareholders could take home after the business and the lenders get theirs.', 'Levered free cash flow = net income + D&A - increase in working capital - CapEx - required debt payments', `Start at ${M(ni)} and add back ${M(da)} of D&A.`, [`${M(ni)} + ${M(da)} - ${M(wc)} - ${M(cx)} - ${M(m)} = ${M(f)}.`], [...addup(it, f), [f - i, 'intagain', 'That takes interest out again. Net income is already after interest.']], { add: 1 })],
    traps: [tr(['Dividends paid', M(dv)], 'Dividends are what shareholders choose to do with this cash.', [1, f - dv, 'ufdiv', 'That subtracts dividends. They are paid out of this cash flow.']), tr(['Total debt', M(m * 20)], 'Only the payment due this year uses cash this year.'), tr(['Cash on hand', M(dv * 2 + 70)], 'The question is about cash made this year, not cash already there.', [1, f + dv * 2 + 70, 'begcash2', 'That adds cash already in the bank. The question is what was left from this year.'])] };
});

T('cf-unlev', 'wc.ufcf', 2, () => {
  const [t, b] = TX(), i = b * R([1, 2, 3]), at = i * (100 - t) / 100, ni = rg(60, 400, 10), da = rg(20, 120, 10), wc = R([5, 10, 15, 20, 30]), cx = rg(20, 160, 10), u = ni + at + da - wc - cx, dv = R([35, 45, 55, 65]);
  if (u < 20) return;
  const it = [{ a: at, om: ['unlevint', 'That leaves interest out. Net income is after interest, so put it back, after tax.'], fl: ['unlevsign', 'That subtracts the interest again. Add it back to get to all investors.'] }, { a: da, om: ['ufda', 'That does not add back D&A.'] }, { a: -wc, om: ['ufwc', 'That skips working capital.'], fl: ['ufwcsign', 'That has working capital the wrong way. An increase uses cash.'] }, { a: -cx, om: ['ufcapex', 'That skips CapEx.'] }];
  return { lead: `You have net income for ${low(co())}, but you need cash flow to all investors.`, facts: [['Net income', M(ni)], ['Interest expense', M(i)], ['Tax rate', pc(t)], ['D&A', M(da)], ['Increase in working capital', M(wc)], ['CapEx', M(cx)]],
    parts: [
      L('After-tax interest expense?', 'M', at, 'Interest saves tax, so its true cost is less than the bill.', 'After-tax interest = interest x (1 - tax rate)', `Take ${t}% off ${M(i)}.`, [`${M(i)} x ${100 - t}% = ${M(at)}.`], [[i * t / 100, 'taxpiece', 'That is the tax saved. The cost is the other part.'], [i, 'tax', 'That is before the tax saving.']]),
      L('Cash flow available to all investors, before any debt payments?', 'M', u, 'Net income has already paid the lenders. Put their share back to see what everyone gets.', 'Unlevered free cash flow = net income + after-tax interest + D&A - increase in working capital - CapEx', `${M(ni)} + ${M(at)} gets you to profit before lenders.`, [`${M(ni)} + ${M(at)} + ${M(da)} - ${M(wc)} - ${M(cx)} = ${M(u)}.`], [...addup(it, u), [u - at + i, 'unlevtax', 'That adds back the full interest. Add back only the after-tax part.']], { add: 1 })],
    traps: [tr(['Dividends paid', M(dv)], 'Dividends are paid out of this cash, after the fact.', [1, u - dv, 'ufdiv', 'That subtracts dividends. They come out later.']), tr(['Debt repaid', M(dv + 30)], 'It is before debt payments.', [1, u - dv - 30, 'ufdebt', 'That subtracts the debt repayment. This cash flow comes before debt payments.']), tr(['Revenue', M(ni * 5)], 'Net income already starts from revenue.')] };
});

T('cf-which', 'wc.ufcf', 3, () => {
  const cx = rg(10, 80, 10), iv = rg(10, 80, 5), c = -(cx + iv);
  if (cx === iv) return;
  return { lead: `${co()} spends more on two things this year than last year.`, facts: [`CapEx goes up ${M(cx)}.`, `It builds an extra ${M(iv)} of inventory. Nothing else changes, and ignore any new depreciation.`],
    parts: [
      C('Change in EBITDA?', 0, 'EBITDA only sees revenue and the costs of running the business. Buying something that goes on the balance sheet is not one of them.', 'EBITDA = revenue - cash operating costs', 'Ask whether either purchase shows up on the income statement this year.', ['Equipment and inventory both go on the balance sheet.', 'EBITDA does not move.'], [[-cx, 'capexebitda', 'That takes CapEx out of EBITDA. CapEx never hits EBITDA.'], [-iv, 'invebitda', 'That takes inventory out of EBITDA. It is an asset until it sells.'], [c, 'bothebitda', 'That takes both purchases out of EBITDA. Both go on the balance sheet instead.']]),
      C('Change in free cash flow?', c, 'Cash is gone the moment you buy something, wherever it is recorded.', 'Change in free cash flow = -change in CapEx - change in working capital', `CapEx alone takes ${M(cx)}.`, [`${M(cx)} of CapEx + ${M(iv)} of inventory.`, `Free cash flow down ${M(c)}.`], [[-cx, 'fcfwc', 'That skips the inventory. It uses cash too.'], [-iv, 'fcfcapex', 'That skips CapEx.'], [0, 'fcfnone', 'Cash did go out the door, even though EBITDA did not move.']])],
    traps: [tr(`Revenue is flat at ${M(rg(400, 1500, 100))}.`, 'Flat revenue means no change from it.'), ...[R([20, 25])].map(tx9 => tr(`Its tax rate is ${tx9}%.`, 'Neither purchase is an expense today, so there is no tax effect.', [1, c * (100 - tx9) / 100, 'taxoncapex', 'That takes a tax saving. There is no deduction yet for either purchase.'])), tr(`It trades at ${R([8, 10, 12])}x EBITDA.`, 'The multiple does not change cash or EBITDA.')] };
});
