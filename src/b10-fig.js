// ==================== FIG ====================
const BK = ['A regional bank', 'A community bank', 'A commercial bank', 'A savings bank', 'A card lender', 'A farm lender', 'An auto lender', 'A business bank'], bk = () => R(BK);
const RWX = 'Risk-weighted assets do not change.', DED = t => `${tt(t)} Assume the provision is deductible now, so taxes change right away.`;
const bkbg = () => mix([
  () => { const n = rg(2000, 9000, 1000); return tr(`It has ${M(n)} of deposits.`, 'Nothing here changes what customers have on deposit.'); },
  () => { const n = rg(100, 900, 100); return tr(`It holds ${M(n)} of Treasuries.`, 'Treasuries are a separate asset. Nothing happens to them here.'); },
  () => { const n = R([20, 40, 50, 80, 100]); return tr(`It has ${n} branches.`, 'Branch count does not touch the statements.'); },
  () => { const n = R([3, 4]); return tr(`Its net interest margin is ${n}%.`, 'The margin is about interest earned, not loan losses.'); },
  () => { const n = R([10, 12, 15]); return tr(`It trades at ${n}x earnings.`, 'A trading multiple does not touch the statements.'); }
]).map(f => f());
const kProv = 'Building a reserve is an expense today for losses expected later. That is the moment earnings take the hit.';
const kCO = 'The expense was booked when the bank built the allowance.';

T('fig-prov', 'fig.pro', 5, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = -x * (100 - t) / 100, c = x * t / 100, n = rg(2000, 9000, 1000);
  return { lead: `${bk()} looks at its borrowers and expects more of them to stop paying.`, facts: [`It raises its loan loss provision by ${M(x)}.`, DED(t), RWX],
    parts: [
      C('Change in net income?', ni, kProv, 'Change in net income = -provision x (1 - tax rate)', `Pre-tax income drops the full ${M(x)}. Take off ${t}% tax.`, [`Pre-tax income down ${M(x)}, tax down ${M(c)}.`, `Net income down ${M(ni)}.`], [[-x, 'tax', pre], [-c, 'taxpiece', txo], [0, 'provexp', 'A provision is an expense the day it is booked, even though no loan has gone bad yet.']]),
      C('Change in cash?', c, 'Booking a provision moves no money. The only cash effect is a lower tax bill.', 'Change in cash = change in net income + provision', `Net income is down ${M(ni)}. Add back the ${M(x)} provision, which is non-cash.`, [`Net income down ${M(ni)}, add back ${M(x)}.`, `Cash up ${M(c)}.`], [[ni, 'addback', 'That stops at net income. The provision is non-cash, so add it back.'], [-x, 'provcash', 'That treats the provision as cash paid. No money left the bank.'], [0, 'taxoncredit2', 'No cash went to borrowers, but the deduction lowers the tax bill.']]),
      C('Change in net loans?', -x, 'Net loans are what the bank really expects to collect. It now expects to collect less.', 'Net loans = gross loans - allowance', `The allowance goes up ${M(x)}. Gross loans have not moved.`, [`Allowance up ${M(x)}, gross loans unchanged.`, `Net loans down ${M(x)}.`], [[0, 'netgross', 'Gross loans do not move, but net loans do, because the allowance comes off them.'], [ni, 'netaftertax', 'That is the after-tax number. The allowance goes up by the full provision.']]),
      C('Change in CET1 capital?', ni, 'CET1 is mostly common equity. When profit falls, so does the cushion.', 'Change in CET1 = change in net income', `Net income is down ${M(ni)}. Follow it into equity.`, [`Equity down ${M(ni)}, so CET1 down ${M(ni)}.`], [[-x, 'cettax', 'That takes the full provision out of capital. The tax saving softens it.'], [0, 'cetnone', 'Lower earnings mean lower equity, and CET1 is built from equity.']])],
    traps: [tr(`Its loan book is ${M(n)}.`, 'The size of the book does not change what this provision does.'), tr(`It charged off ${M(R([15, 25, 35]))} of loans last year.`, 'Last year\'s charge-offs are already in the numbers.'), ...bkbg()] };
});

T('fig-provb', 'fig.pro', 3, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = -x * (100 - t) / 100;
  return { lead: `${bk()} sets aside more money for bad loans. No loan has defaulted yet.`, facts: [`It books a ${M(x)} provision.`, DED(t)],
    parts: [
      C('Change in gross loans?', 0, 'Gross loans are what borrowers owe on paper. Expecting trouble does not change what they owe.', 'Gross loans change with new loans, repayments and charge-offs', 'Ask whether any loan was made, repaid or written off.', ['No loan was written off, so gross loans do not move.'], [[-x, 'provgross', 'That writes off the loans. The bank only expects losses. The loans are still on the books.']]),
      C('Change in the allowance?', x, 'The allowance is the pile of money set aside. The provision is what adds to it.', 'Ending allowance = beginning + provision - charge-offs + recoveries', `Only one piece of the allowance math moved: a ${M(x)} provision.`, [`Allowance up ${M(x)}.`], [[-ni, 'allowtax', 'That is after tax. The allowance goes up by the full provision.'], [-x, 'allowsign', 'That uses up the allowance. A provision builds it.'], [0, 'allownone', 'The provision goes straight into the allowance.']]),
      C('Change in tangible book value?', ni, 'Tangible book is common equity without goodwill. It takes the same hit equity does.', 'Change in tangible book = change in net income', `The provision costs ${M(x)} before tax. Take off ${t}%.`, [`${M(x)} x ${100 - t}% = down ${M(ni)}.`], [[-x, 'cettax', 'That skips the tax saving.'], [0, 'cetnone', 'The provision lowers earnings, and earnings are part of book value.']])],
    traps: [tr(`It has ${M(rg(100, 500, 100))} of goodwill.`, 'Goodwill is not part of tangible book, and it is not changing.'), tr(`${M(R([30, 60, 90, 130]))} of its loans are a month late.`, 'Late loans help explain why it is worried. They have not been written off.'), ...bkbg()] };
});

T('fig-rel', 'fig.pro', 4, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = x * (100 - t) / 100, c = -x * t / 100;
  return { lead: `The economy improves, and ${low(bk())} decides it set aside too much for bad loans.`, facts: [`It releases ${M(x)} of reserves.`, `${tt(t)} Assume the release is taxed right away.`, RWX],
    parts: [
      C('Change in net income?', ni, 'A release is a provision in reverse. An expense you booked before turns out not to be needed.', 'Change in net income = release x (1 - tax rate)', `Pre-tax income goes up ${M(x)}. Take off ${t}% tax.`, [`Pre-tax income up ${M(x)}, tax up ${M(c)}.`, `Net income up ${M(ni)}.`], [[x, 'tax', pre], [-c, 'taxpiece', txo], [0, 'provexp', 'A release does run through earnings. It is a negative provision.']]),
      C('Change in cash?', c, 'Nobody paid the bank anything. The only cash effect is a higher tax bill.', 'Change in cash = change in net income - reserve release', `Net income is up ${M(ni)}, but the ${M(x)} release brought in no cash.`, [`Net income up ${M(ni)}, take out the ${M(x)} that was non-cash.`, `Cash down ${M(c)}.`], [[ni, 'addback', 'That treats the release as cash. It is non-cash, so it comes back out.'], [x, 'provcash', 'No borrower paid anything. Releasing a reserve is only an accounting change.'], [0, 'taxoncredit2', 'No cash came in, but the bank owes tax on the higher income.']]),
      C('Change in net loans?', x, 'The bank now expects to collect more of what it is owed.', 'Net loans = gross loans - allowance', `The allowance goes down ${M(x)}. A release does not touch gross loans.`, [`Allowance down ${M(x)}, so net loans up ${M(x)}.`], [[0, 'netgross', 'Gross loans do not move, but net loans do, because less is taken off for the allowance.'], [ni, 'netaftertax', 'That is after tax. The allowance falls by the full release.']]),
      C('Change in CET1 capital?', ni, 'Higher earnings add to equity, and equity is the core of CET1.', 'Change in CET1 = change in net income', `Net income is up ${M(ni)}. Follow it into equity.`, [`CET1 up ${M(ni)}.`], [[x, 'cettax', 'That skips the tax on the release.'], [0, 'cetnone', 'Higher earnings add to equity, and CET1 is built from equity.']])],
    traps: [tr(`It still has ${M(x * R([2, 3, 4]))} in the allowance afterward.`, 'What is left does not change what the release did.'), tr(`Its loans grew ${R([5, 10])}% last year.`, 'Last year\'s growth is already on the books.'), ...bkbg()] };
});

T('fig-co', 'fig.pro', 5, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), a = x + b * R([1, 2, 3, 4]), at = x * (100 - t) / 100;
  return { lead: `A borrower goes bankrupt, and ${low(bk())} gives up on collecting. It already had enough set aside.`, facts: [`The loan is ${M(x)}, charged off in full.`, `The allowance was ${M(a)} before this. No new provision is booked.`, 'Taxes were handled when the reserve was built.'],
    parts: [
      C('Change in net income?', 0, kCO, 'Earnings change with the provision, not with charge-offs', 'Ask when this loss was first expensed.', ['The allowance absorbs the loss.', 'Net income does not change.'], [[-x, 'coexp2', 'That expenses the whole loan. The allowance was built for exactly this.']]),
      C('Change in gross loans?', -x, 'The bank has given up on this loan, so it comes off the books.', 'Change in gross loans = -charge-offs', `The ${M(x)} loan is removed.`, [`Gross loans down ${M(x)}.`], [[0, 'cogross', 'A charge-off removes the loan from the books.']]),
      C('Change in net loans?', 0, 'Net loans already leave out money the bank does not expect to get.', 'Net loans = gross loans - allowance', `Gross loans fall ${M(x)}. Look at what the allowance does.`, [`Gross loans down ${M(x)}, allowance down ${M(x)}.`, 'Net loans do not change.'], [[-x, 'conet', 'That is gross loans. Look at what the allowance did too.'], [x, 'conet2', 'That is only the smaller allowance. Gross loans fell too.']]),
      C('Change in CET1 capital?', 0, 'Capital moves when earnings move. Go back to when this loss was expensed.', 'Change in CET1 = change in net income', 'Start from what happened to net income.', ['No change in earnings, so no change in equity or CET1.'], [[-x, 'cocet2', 'That takes the whole loan out of capital. The allowance absorbed it.']])],
    traps: [tr(`The tax rate is ${t}%.`, 'The tax saving came when the reserve was built.', [0, -at, 'coexp', 'That books the loss a second time. It was expensed when the allowance was built.'], [1, -at, 'cogrosstax', 'That is after tax. The whole loan comes off.'], [3, -at, 'cocet', 'That takes the loss out of capital again. The provision already did that.']), tr(`The borrower had been paying ${R([6, 7, 8, 9])}% interest.`, 'Losing future interest matters later. The charge-off itself does not touch earnings.'), tr(`It made ${M(x * R([5, 10]))} of new loans last year.`, 'Those loans are already on the books. The question is about the charge-off.'), ...bkbg()] };
});

T('fig-cob', 'fig.pro', 3, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), a = x + b * R([1, 2, 3, 4]), at = x * (100 - t) / 100;
  if (a - x === x) return;
  return { lead: `${bk()} writes off a loan it saw coming.`, facts: [`The loan is ${M(x)}, charged off in full.`, `The allowance was ${M(a)} and covers it. No new provision is booked.`, 'Taxes were handled when the reserve was built.'],
    parts: [
      C('Change in cash?', 0, 'A loan uses cash on the day it is made.', 'Cash changes when money moves', 'Ask whether anyone is paying anyone today.', ['No money moves on a charge-off.'], [[-x, 'cocash', 'That treats the charge-off as money leaving. The cash went out when the loan was made.'], null]),
      L('Allowance after the charge-off?', 'M', a - x, 'The allowance was built for this, so it gets used up.', 'Ending allowance = beginning + provision - charge-offs + recoveries', `Start with ${M(a)} and use some of it.`, [`${M(a)} - ${M(x)} = ${M(a - x)}.`], [[a, 'allowused', 'The allowance gets used up by the charge-off.'], [a + x, 'allowsign2', 'That adds the charge-off. Charge-offs use up the allowance.']]),
      C('Change in tangible book value?', 0, kCO, 'Change in tangible book = change in net income', 'Start from what happened to net income.', ['No change in earnings, so no change in tangible book.'], [[-x, 'cocet2', 'That takes the whole loan out of book value. The allowance absorbed it.']])],
    traps: [tr(`The collateral is worth ${M(R([5, 10, 15]))}, and nobody has sold it yet.`, 'If the bank sells it later, that is a recovery. It has not happened.'), tr(`The tax rate is ${t}%.`, 'The tax saving came when the reserve was built.', [0, x * t / 100, 'cotax', 'That takes a tax saving. The tax effect came with the provision.'], [2, -at, 'cocet', 'That takes the loss out of book value again. The provision already did that.']), tr(`Its stock fell ${R([2, 3, 5])}% on the news.`, 'The stock price does not touch the books.'), ...bkbg()] };
});

T('fig-refill', 'fig.pro', 4, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), a = x + b * R([1, 2, 3]), ni = -x * (100 - t) / 100, c = x * t / 100;
  return { lead: `${bk()} writes off a bad loan, then puts the same amount back into its reserve. Look at both steps together.`, facts: [`It charges off a ${M(x)} loan.`, `It then books a ${M(x)} provision.`, DED(t)],
    parts: [
      C('Change in net income?', ni, 'Two things happened, and only one of them is an expense.', 'Change in net income = -provision x (1 - tax rate)', `The charge-off costs nothing in earnings. The ${M(x)} provision does.`, [`Charge-off: no effect. Provision: down ${M(x)} before tax.`, `After ${t}% tax: down ${M(ni)}.`], [[2 * ni, 'coexp', 'That expenses both steps. Only the provision hits earnings.'], [0, 'refillzero', 'The charge-off is free, but refilling the reserve is a new expense.'], [-x, 'tax', pre]]),
      C('Change in cash?', c, 'Neither step moves money. The provision does lower the tax bill.', 'Change in cash = change in net income + provision', `Net income is down ${M(ni)}. Add back the ${M(x)} provision.`, [`Down ${M(ni)}, add back ${M(x)}.`, `Cash up ${M(c)}.`], [[ni, 'addback', 'That does not add back the provision, which is non-cash.'], [-x, 'cocash', 'That treats the loss as cash leaving today. Neither step moves money.']]),
      C('Change in net loans?', -x, 'Follow both pieces. The loan is gone, and the reserve is right back where it started.', 'Net loans = gross loans - allowance', `Gross loans are down ${M(x)}. The allowance went down and then back up.`, [`Gross loans down ${M(x)}, allowance unchanged overall.`, `Net loans down ${M(x)}.`], [[0, 'conet3', 'That is the charge-off alone. The new provision lowers net loans.'], [-2 * x, 'netdouble', 'That counts the loss twice. Each step moves the allowance in a different direction.']])],
    traps: [tr(`The allowance started at ${M(a)}.`, 'It ends where it started, so the level does not matter.'), tr(`The borrower was ${R([90, 120, 180])} days late.`, 'How late it was does not change the math.'), ...bkbg()] };
});

T('fig-rec', 'fig.pro', 3, () => {
  const x = R([10, 20, 30, 40, 50, 60]), o = x + R([20, 30, 50, 70]), a = rg(100, 400, 20);
  return { lead: `Two years ago, ${low(bk())} gave up on a loan. Now the borrower pays some of it back.`, facts: [`The bank gets ${M(x)} in cash.`, 'The loan had been fully charged off.', 'The bank does not change its provision. Assume no new tax effect.'],
    parts: [
      C('Change in cash?', x, 'Money really came in the door.', 'Change in cash = recovery received', `The borrower paid ${M(x)}.`, [`Cash up ${M(x)}.`], [[0, 'reccash', 'The borrower paid, so cash does go up.']]),
      C('Change in the allowance?', x, 'A charge-off used up the reserve. Getting money back puts some of it back.', 'Ending allowance = beginning + provision - charge-offs + recoveries', 'Look at which sign recoveries have in the allowance math.', [`Recoveries add to the allowance: up ${M(x)}.`], [[-x, 'recsign', 'That uses up the allowance. A recovery is the opposite of a charge-off.'], [0, 'recnone', 'Recoveries go back into the allowance.']]),
      C('Change in net income?', 0, 'Profit only moves if the bank changes its provision.', 'Earnings change with the provision, not with recoveries', 'Ask where the money is recorded.', ['It goes to the allowance, so earnings do not change.'], [[x, 'recinc', 'That books the recovery as income. It goes back into the allowance.']]),
      C('Change in net loans?', -x, 'Cash went up and nothing was earned, so another asset has to go down.', 'Net loans = gross loans - allowance', `Gross loans do not change, because this loan was already off the books. The allowance is up ${M(x)}.`, [`A bigger allowance means net loans down ${M(x)}.`, `Cash up ${M(x)}, net loans down ${M(x)}. Total assets unchanged.`], [[x, 'recnet', 'That adds the money to loans. The loan was already off the books.'], [0, 'recnet2', 'Gross loans do not move, but the allowance grew, and it is taken off gross loans to get net loans.']])],
    traps: [tr(`The loan was ${M(o)} when it was charged off.`, 'Only the part that comes back matters.', [0, o, 'recall', 'That uses the whole loan. Only part of it came back.']), tr(`The allowance was ${M(a)} before this.`, 'The question asks for the change.'), ...bkbg()] };
});

T('fig-roll', 'fig.pro', 5, () => {
  const b = rg(50, 400, 10), p = rg(10, 120, 10), c = rg(10, 120, 10), r = R([5, 10, 15, 20, 25]), e = b + p - c + r, nl = R([150, 250, 350, 450]);
  if (e === b || e < 30 || p === c || r === c || p === r) return;
  const it = [{ a: p, om: ['rollprov', 'That leaves out the provision, which adds to the allowance.'], fl: ['rollprovx', 'That subtracts the provision. It builds the allowance.'] }, { a: -c, om: ['rollco', 'That leaves out the charge-offs, which use up the allowance.'], fl: ['rollcox', 'That adds the charge-offs. They use up the allowance.'] }, { a: r, om: ['rollrec', 'That leaves out the recoveries, which go back into the allowance.'], fl: ['rollrecx', 'That subtracts the recoveries. Money that comes back adds to the allowance.'] }];
  return { lead: `You are tracking the loan loss reserve at ${low(bk())}.`, facts: [`The allowance started the year at ${M(b)}.`, ...mix([`The provision was ${M(p)}.`, `Charge-offs were ${M(c)}.`, `Recoveries were ${M(r)}.`])],
    parts: [L('Allowance at the end of the year?', 'M', e, 'Think of it as a bucket. The provision and recoveries pour in, and charge-offs drain it.', 'Ending allowance = beginning + provision - charge-offs + recoveries', `Start at ${M(b)} and pour in the ${M(p)} provision.`, [`${M(b)} + ${M(p)} - ${M(c)} + ${M(r)} = ${M(e)}.`], addup(it, e), { add: 1 })],
    traps: [tr(`Loans that stopped paying interest total ${M(nl)}.`, 'They have not been charged off, so the allowance has not been used for them.', [0, e - nl, 'rollnpl', 'That takes off loans that stopped paying. Only charge-offs use up the allowance.']), tr(`It made ${M(rg(500, 2000, 100))} of new loans.`, 'New loans change gross loans. Any reserve for them is already in the provision.'), tr(`It earned ${M(R([85, 95, 130, 140]))} of net interest income.`, 'Income does not go into the allowance.')] };
});

T('fig-rolls', 'fig.pro', 4, () => {
  const b = rg(50, 400, 10), p = rg(10, 120, 10), c = rg(10, 120, 10), r = R([5, 10, 15, 20]), e = b + p - c + r, v = R(['p', 'c', 'r']);
  if (e < 30 || e === b || p === c) return;
  const F = { p: `The provision was ${M(p)}.`, c: `Charge-offs were ${M(c)}.`, r: `Recoveries were ${M(r)}.` }, nm = { p: 'provision', c: 'charge-offs', r: 'recoveries' }[v], ans = { p, c, r }[v];
  const S = { p: [`Without a provision it would be ${M(b)} - ${M(c)} + ${M(r)} = ${M(b - c + r)}.`, `It ended at ${M(e)}, so the provision was ${M(p)}.`], c: [`Without charge-offs it would be ${M(b)} + ${M(p)} + ${M(r)} = ${M(b + p + r)}.`, `It ended at ${M(e)}, so charge-offs were ${M(c)}.`], r: [`Without recoveries it would be ${M(b)} + ${M(p)} - ${M(c)} = ${M(b + p - c)}.`, `It ended at ${M(e)}, so recoveries were ${M(r)}.`] }[v];
  const ms = { p: [[e - b + c, 'rollrec', 'That leaves out the recoveries, which also added to the allowance.'], [e - b - r, 'rollco', 'That leaves out the charge-offs. The provision had to cover them too.'], [Math.abs(e - b), 'rollchg', 'That is only the change in the balance. Charge-offs and recoveries moved it too.'], [e - b + c + r, 'rollrecx', 'That treats recoveries as a drain. They add to the allowance.']], c: [[b + p - e, 'rollrec', 'That leaves out the recoveries, which also went in.'], [b + r - e, 'rollprov', 'That leaves out the provision, which also went in.'], [Math.abs(e - b), 'rollchg', 'That is only the change in the balance. The provision and recoveries moved it too.'], [b + p - r - e, 'rollrecx', 'That treats recoveries as a drain. They add to the allowance.']], r: [[e - b - p, 'rollco', 'That leaves out the charge-offs, which drained it.'], [e - b + c, 'rollprov', 'That leaves out the provision, which also went in.'], [Math.abs(e - b), 'rollchg', 'That is only the change in the balance. The other pieces moved it too.']] }[v];
  return { lead: `One number is missing from ${low(bk())}'s loan loss reserve.`, facts: [`The allowance started the year at ${M(b)} and ended at ${M(e)}.`, ...mix(['p', 'c', 'r'].filter(k => k !== v).map(k => F[k]))],
    parts: [L(v === 'p' ? 'How big was the provision?' : `How much were ${nm}?`, 'M', ans, 'Picture a bucket. You know where the water started and ended, so work out what must have been poured in or drained.', 'Ending allowance = beginning + provision - charge-offs + recoveries', S[0].replace(/ = \$[\d,]+M\.$/, '.'), S, ms)],
    traps: [tr(`Gross loans are ${M(rg(3000, 9000, 1000))}.`, 'The size of the loan book is not part of the reserve math.'), ...[R([20, 25])].map(tx9 => tr(`Its tax rate is ${tx9}%.`, 'The allowance moves by pre-tax amounts.', [0, ans * (100 - tx9) / 100, 'rolltax', 'That takes tax off. The allowance moves by the full pre-tax amounts.'])), tr(`Net income was ${M(R([130, 170, 210, 230]))}.`, 'Net income does not go into the allowance.')] };
});

T('fig-need', 'fig.pro', 4, () => {
  const [t, b] = TX(), g = rg(2000, 9000, 500), pc0 = R([1, 2, 3, 4]), tg = g * pc0 / 100, a = rg(40, 300, 10), c = rg(10, 120, 10), r = R([0, 10, 20]), p = tg - (a - c + r), ni = -p * (100 - t) / 100;
  if (a - c + r < 10 || p < 20 || p % b || !okM(tg) || c === r) return;
  return { lead: `${bk()} wants its loan loss reserve at a certain share of its loans by year end.`, facts: [`Loans at year end are ${M(g)}, and it wants a ${pc0}% reserve.`, `The allowance started at ${M(a)}.`, `Charge-offs were ${M(c)}${r ? `, and recoveries were ${M(r)}` : ''}.`, DED(t)],
    parts: [
      L('How big does the allowance need to be?', 'M', tg, 'The target is a share of the loans.', 'Target allowance = loans x reserve percent', `Take ${pc0}% of ${M(g)}.`, [`${M(g)} x ${pc0}% = ${M(tg)}.`]),
      L('How big a provision does it need?', 'M', p, 'Charge-offs drained the reserve. The provision has to fill that hole and reach the target.', 'Provision = target - (beginning - charge-offs + recoveries)', `Before any provision, the allowance is ${M(a)} - ${M(c)}${r ? ` + ${M(r)}` : ''}.`, [`That is ${M(a - c + r)}.`, `${M(tg)} - ${M(a - c + r)} = ${M(p)}.`], [[tg - a, 'needco', r ? 'That skips the charge-offs and recoveries. Both moved the reserve this year.' : 'That skips the charge-offs, which drained the reserve.'], [tg, 'needall', 'That builds the reserve from zero. First work out what is left in it.'], [tg - a - c - r, 'needsign', 'That has the charge-offs backward. They make the needed provision bigger.']]),
      C('Change in net income from that provision?', ni, kProv, 'Change in net income = -provision x (1 - tax rate)', `Take ${t}% tax off ${M(p)}.`, [`${M(p)} x ${100 - t}% = down ${M(ni)}.`], [[-p, 'tax', pre], [-(p + c) * (100 - t) / 100, 'coexp', 'That expenses the charge-offs too. Only the provision hits earnings.']])],
    traps: [tr(`Loans were ${M(g - 500)} at the start of the year.`, 'The target is based on loans at year end.', [0, (g - 500) * pc0 / 100, 'begloans', 'That uses last year\'s loans. The target is on year-end loans.']), tr(`Its rivals keep a ${pc0 + 1}% reserve.`, 'It is following its own target.', [0, g * (pc0 + 1) / 100, 'rivalres', 'That uses the rivals\' percentage.']), tr(`It has ${M(rg(200, 800, 100))} of equity.`, 'Equity is for unexpected losses. The reserve is for expected ones.')] };
});

T('fig-net', 'fig.pro', 3, () => {
  const g = rg(2000, 9000, 500), a0 = R([1, 2, 3, 4]), a = g * a0 / 100, cv = R([50, 80, 100, 200]), np = a * 100 / cv;
  if (!okM(a) || !okM(np) || !okM(g - a)) return;
  return { lead: `How well prepared is ${low(bk())} for bad loans?`, facts: mix([`It has ${M(g)} of gross loans.`, `Its allowance is ${M(a)}.`, `Loans that have stopped paying total ${M(np)}.`]),
    parts: [
      L('Net loans?', 'M', g - a, 'The balance sheet shows what the bank expects to collect, not what it is owed.', 'Net loans = gross loans - allowance', `Take ${M(a)} off ${M(g)}.`, [`${M(g)} - ${M(a)} = ${M(g - a)}.`], [[g - np, 'netnpl', 'That takes off the loans that stopped paying. Net loans takes off the allowance.'], [g + a, 'netsignx', 'That adds the allowance. It comes off gross loans.'], cv !== 100 ? [g - a - np, 'netboth', 'That takes off both. The allowance is already there to cover the bad loans.'] : null]),
      L('Allowance as a percent of loans?', '%', a0, 'It tells you how much the bank has set aside for every hundred dollars it lent.', 'Reserve ratio = allowance / gross loans', `Divide ${M(a)} by ${M(g)}.`, [`${M(a)} / ${M(g)} = ${a0}%.`], cv !== 100 ? [[np / g * 100, 'nplratio', 'That is the share of loans that stopped paying. This one wants the allowance.']] : []),
      L('How much of the troubled loans does the allowance cover, in percent?', '%', cv, 'If every troubled loan were a total loss, how much is already set aside?', 'Coverage = allowance / loans that stopped paying', `Divide ${M(a)} by ${M(np)}.`, [`${M(a)} / ${M(np)} = ${cv}%.`], cv !== 100 ? [[np / a * 100, 'covflip', 'That is upside down. Put the allowance on top.']] : [])],
    traps: [tr(`It charged off ${M(R([15, 25, 35, 45]))} during the year.`, 'Those loans are already off the books and out of the allowance.'), tr(`It has ${M(rg(3000, 9000, 1000))} of deposits.`, 'Deposits fund the loans. They are not part of these ratios.'), tr(`Its loans pay ${R([6, 7, 8])}% on average.`, 'The yield is about income, not reserves.')] };
});

T('fig-nco', 'fig.pro', 3, () => {
  const l0 = rg(1000, 8000, 500), l1 = l0 + R([200, 400, 500, 1000, 2000]), av = (l0 + l1) / 2, rt = R([1, 2, 3, 4, 5]), n = av * rt / 100, r = R([5, 10, 15, 20, 30]), c = n + r;
  if (!okM(l1) || !okM(av) || !okM(n) || !okM(c)) return;
  return { lead: `What share of its loans is ${low(bk())} losing each year?`, facts: [`Loans were ${M(l0)} at the start of the year and ${M(l1)} at the end.`, `Charge-offs were ${M(c)}.`, `Recoveries on old loans were ${M(r)}.`],
    parts: [
      L('Net charge-offs?', 'M', n, 'Some money the bank gave up on came back, so the true loss is smaller.', 'Net charge-offs = charge-offs - recoveries', `Take ${M(r)} off ${M(c)}.`, [`${M(c)} - ${M(r)} = ${M(n)}.`], [[c, 'ncorec', 'That skips the recoveries.'], [c + r, 'ncosign', 'That adds the recoveries. They lower the loss.']]),
      L('Net charge-offs as a percent of average loans?', '%', rt, 'The losses happened all year long, so compare them with the average loan balance.', 'Net charge-off rate = net charge-offs / average loans', `Average loans are halfway between ${M(l0)} and ${M(l1)}.`, [`Average loans: ${M(av)}.`, `${M(n)} / ${M(av)} = ${rt}%.`], [[n / l1 * 100, 'ncoend', 'That uses year-end loans. Use the average.'], [n / l0 * 100, 'ncobeg', 'That uses loans at the start. Use the average.'], [c / av * 100, 'ncorec', 'That skips the recoveries.']])],
    traps: [w1(n + R([10, 20, 30, 40].filter(q => q !== r && q !== 2 * r)), z => tr(`The provision was ${M(z)}.`, 'The provision is what it set aside. Charge-offs are what it really lost.', [1, z / av * 100, 'ncoprov', 'That uses the provision. The rate measures what was really lost.'])), tr(`The allowance is ${M(rg(100, 400, 50))}.`, 'The allowance is the balance left, not this year\'s losses.'), tr(`Its loans pay ${R([6, 7, 8])}% on average.`, 'You compare losses with the yield afterward.')] };
});

T('fig-cetp', 'fig.pro', 5, () => {
  const t = R([25, 25, 25, 20, 40]), rw = rg(1000, 9000, 500), r0 = R([9, 10, 11, 12, 13, 14, 15]), d = R([1, 2]), c0 = rw * r0 / 100, h = rw * d / 100, x = h * 100 / (100 - t);
  if (![c0, h, x, c0 - h].every(okM)) return;
  return { lead: `${bk()} braces for loan losses.`, facts: [`It has ${M(c0)} of CET1 capital.`, `It has ${M(rw)} of risk-weighted assets, which do not change.`, `It books a ${M(x)} provision.`, DED(t)],
    parts: [
      L('CET1 ratio before the provision?', '%', r0, 'How much cushion does it have for each dollar of risk it is taking?', 'CET1 ratio = CET1 capital / risk-weighted assets', `Divide ${M(c0)} by ${M(rw)}.`, [`${M(c0)} / ${M(rw)} = ${r0}%.`]),
      C('Change in CET1 capital?', -h, 'Capital falls by whatever earnings lose, and earnings get a tax break.', 'Change in CET1 = -provision x (1 - tax rate)', `Take ${t}% tax off ${M(x)}.`, [`${M(x)} x ${100 - t}% = down ${M(h)}.`], [[-x, 'cettax', 'That takes out the full provision. Part of it comes back as lower tax.'], [-x * t / 100, 'taxpiece', 'That is the tax saved. Capital loses the other part.'], [0, 'cetnone', 'A provision lowers earnings, and earnings are part of capital.']]),
      L('CET1 ratio after the provision?', '%', r0 - d, 'The risk is the same size, but the cushion is thinner.', 'CET1 ratio = new CET1 capital / risk-weighted assets', `CET1 is now ${M(c0)} minus ${M(h)}.`, [`${M(c0 - h)} / ${M(rw)} = ${r0 - d}%.`], [[(c0 - x) / rw * 100, 'cettax', 'That takes out the full provision. Use the after-tax hit.'], [r0, 'cetsame', 'The cushion got smaller, so the ratio falls.'], [r0 + d, 'cetup', 'That raises the ratio. A loss lowers capital.']])],
    traps: [w1(rg(100, 400, 50), z => tr(`Its allowance was ${M(z)} before this.`, 'The allowance is for expected losses. It is not part of CET1.', [0, (c0 + z) / rw * 100, 'cetallow', 'That adds the allowance to capital. The allowance is for losses it already expects.'])), w1(rw + R([1000, 2000]), z => tr(`Its total assets are ${M(z)}.`, 'The ratio uses risk-weighted assets, because some assets are safer than others.', [0, c0 / z * 100, 'cetassets', 'That divides by total assets. The ratio uses risk-weighted assets.'], [2, (c0 - h) / z * 100, 'cetassets', 'That divides by total assets. The ratio uses risk-weighted assets.'])), w1(R([10, 20, 30, 40, 50]), z => tr(`It charged off ${M(z)} of loans against the allowance this quarter.`, 'Those losses were already expensed, so they do not touch capital.', [1, -h - z, 'cocet', 'That takes the charge-offs out of capital too. The allowance already covered them.'], [1, -(x + z) * (100 - t) / 100, 'coexp', 'That expenses the charge-offs too. Only the provision is an expense.']))] };
});

T('fig-ppnr', 'fig.pro', 4, () => {
  const [t, b] = TX(), ni0 = rg(200, 900, 50), f = rg(50, 400, 50), x = rg(150, 800, 50), pr = rg(20, 200, 10), pp = ni0 + f - x, p = pp - pr, ni = p * (100 - t) / 100, co0 = R([15, 25, 35, 45, 55]);
  if (pp < 100 || p <= 0 || p % b) return;
  return { lead: `Here are this year's numbers for ${low(bk())}.`, facts: [['Net interest income', M(ni0)], ['Fee income', M(f)], ['Operating expenses', M(x)], ['Provision for loan losses', M(pr)], ['Tax rate', pc(t)]],
    parts: [
      L('Pre-tax profit before setting anything aside for loan losses?', 'M', pp, 'It shows what the bank earns from its everyday business, before any view on bad loans.', 'Pre-provision net revenue = net interest income + fees - operating expenses', `Revenue is ${M(ni0)} + ${M(f)}.`, [`${M(ni0 + f)} - ${M(x)} = ${M(pp)}.`], [[p, 'ppnrprov', 'That already takes out the provision. This one comes before it.'], [ni0 - x, 'ppnrfee', 'That leaves out the fee income.'], [ni0 + f, 'ppnropex', 'That leaves out operating expenses.']]),
      L('Net income?', 'M', ni, 'The provision is an expense like any other, and it comes before tax.', 'Net income = (pre-provision profit - provision) x (1 - tax rate)', `Pre-tax income is ${M(pp)} minus ${M(pr)}.`, [`${M(p)} x ${100 - t}% = ${M(ni)}.`], [[pp * (100 - t) / 100, 'provskip', 'That skips the provision.'], [p, 'tax', 'That is before tax.'], [pp * (100 - t) / 100 - pr, 'provafter', 'That takes the provision out after tax. It comes out first.']])],
    traps: [tr(['Charge-offs against the allowance', M(co0)], kCO + ' Using it up is not a new expense.', [1, (p - co0) * (100 - t) / 100, 'coexp', 'That expenses the charge-offs. The provision is the expense, and charge-offs use up the reserve.']), tr(['Deposits', M(rg(3000, 9000, 1000))], 'Deposits are on the balance sheet. Their cost is already in net interest income.'), tr(['Common dividends', M(co0 + 5)], 'Dividends come out of net income after it is figured.', [1, ni - co0 - 5, 'divexp', 'That subtracts dividends. They come out after net income.'])] };
});

T('fig-over', 'fig.pro', 2, () => {
  const [t, b] = TX(), a = rg(20, 200, 10), sh = b * R([1, 2, 3]), l = a + sh, k = R([0, 0, 1]) * b, p = sh + k, ni = -p * (100 - t) / 100;
  return { lead: `${bk()} gets hit by a loss bigger than anything it planned for.`, facts: [`The allowance is ${M(a)}.`, `It has to charge off ${M(l)} of loans.`, k ? `It wants ${M(k)} in the allowance afterward.` : 'It is fine with an empty allowance afterward.', DED(t)],
    parts: [
      L('How big a new provision does it need?', 'M', p, 'The reserve covers what it can. Whatever it cannot cover has to come from earnings.', 'Provision = charge-offs + target allowance - beginning allowance', `The reserve covers ${M(a)} of the ${M(l)}.`, [`Shortfall: ${M(l)} - ${M(a)} = ${M(sh)}.`, ...(k ? [`Plus ${M(k)} to keep in reserve = ${M(p)}.`] : [])], [[l, 'overall', 'That provides for the whole loss. The reserve already covers part of it.'], k ? [sh, 'overtarget', 'That leaves the allowance empty. It wants some left.'] : null, [a, 'overres', 'That is what the reserve covers. Earnings have to cover the rest.']]),
      C('Change in net income?', ni, 'Only the part the reserve did not cover is a new expense.', 'Change in net income = -new provision x (1 - tax rate)', `Take ${t}% tax off ${M(p)}.`, [`${M(p)} x ${100 - t}% = down ${M(ni)}.`], [[-p, 'tax', pre], [-l * (100 - t) / 100, 'coexp', 'That expenses the whole loss. The reserve covered part of it.'], [0, 'overzero', 'The reserve was too small, so part of the loss hits earnings.']])],
    traps: [tr(`It charged off ${M(R([15, 25, 35]))} last year.`, 'Last year is already in the numbers.'), ...bkbg()] };
});

// ---- capital ----
T('fig-cet', 'fig.cap', 5, () => {
  const rw = rg(1000, 9000, 500), r = R([8, 9, 10, 11, 12, 13, 14, 15]), c = rw * r / 100, gw = rg(50, 500, 50), it = R([0, 20, 30, 40, 50]), eq = c + gw + it, sb = rg(100, 500, 50), pf = R([60, 80, 110, 130]);
  if (!okM(c) || !okM(eq) || it === gw) return;
  return { lead: `Regulators want to know how much real cushion ${low(bk())} has. Ignore other small adjustments.`, facts: [`Common equity is ${M(eq)}.`, `Goodwill is ${M(gw)}${it ? `, and other intangibles are ${M(it)}` : ''}.`, `Risk-weighted assets are ${M(rw)}.`],
    parts: [
      L('CET1 capital?', 'M', c, 'In a crisis you cannot sell goodwill to pay depositors, so it does not count.', 'CET1 = common equity - goodwill - other intangibles', `Take ${M(gw)} of goodwill off ${M(eq)}.`, [`${M(eq)} - ${M(gw)}${it ? ` - ${M(it)}` : ''} = ${M(c)}.`], [[eq, 'cetgw', it ? 'That is all of common equity. Regulators take out goodwill and other intangibles.' : 'That counts goodwill, which regulators take out.'], it ? [eq - gw, 'cetint', 'That leaves in the other intangibles.'] : null]),
      L('CET1 ratio?', '%', r, 'Measure the cushion against how risky the assets are, not just how big they are.', 'CET1 ratio = CET1 capital / risk-weighted assets', `Divide ${M(c)} by ${M(rw)}.`, [`${M(c)} / ${M(rw)} = ${r}%.`], [[eq / rw * 100, 'cetgw', 'That uses equity with goodwill still in it.']])],
    traps: [tr(`It has ${M(sb)} of subordinated debt.`, 'It counts toward total capital, not CET1.', [0, c + sb, 'cetsub', 'That adds subordinated debt. CET1 is only common equity.']), tr(`It has ${M(pf)} of preferred stock on top of the common equity.`, 'Preferred stock is a lower tier of capital, not CET1.', [0, c + pf, 'cetpref', 'That adds preferred stock. CET1 is only common equity.']), w1(R([70, 120, 140, 160, 220]), z => tr(`Its allowance for loan losses is ${M(z)}.`, 'The allowance is for losses it already expects.', [0, c + z, 'cetallow', 'That adds the allowance to capital. The allowance is for losses it already expects.'])), w1(rw + R([1000, 2000, 3000]), z => tr(`Total assets are ${M(z)}.`, 'The ratio uses risk-weighted assets.', [1, c / z * 100, 'cetassets', 'That divides by total assets. The ratio uses risk-weighted assets.']))] };
});

T('fig-rwa', 'fig.cap', 4, () => {
  const a = rg(500, 3000, 100), m = rg(500, 4000, 200), l = rg(500, 5000, 100), w = m / 2 + l, k = R([10, 12]), n = w * k / 100;
  if (!okM(w) || !okM(n) || !okM(m / 2)) return;
  return { lead: `${bk()} holds three kinds of assets, and regulators see some as safer than others.`, facts: [`${M(a)} of cash and Treasuries, with a 0% risk weight.`, `${M(m)} of home mortgages, with a 50% risk weight.`, `${M(l)} of business loans, with a 100% risk weight.`],
    parts: [
      L('Risk-weighted assets?', 'M', w, 'A dollar in Treasuries is not as risky as a dollar lent to a business, so it should not need the same cushion.', 'Risk-weighted assets = sum of (asset x risk weight)', `Treasuries count for nothing. Mortgages count for half of ${M(m)}.`, [`Mortgages ${M(m / 2)} + business loans ${M(l)} = ${M(w)}.`], [[a + m + l, 'rwatotal', 'That is total assets. Apply the risk weights.'], [m + l, 'rwahalf', 'That counts mortgages in full. They have a 50% weight.'], [a + w, 'rwacash', 'That counts the cash and Treasuries. Their weight is zero.']]),
      L(`How much CET1 does it need for a ${k}% ratio?`, 'M', n, 'The riskier the assets, the more of its own money the bank has to hold.', 'CET1 needed = target ratio x risk-weighted assets', `Take ${k}% of ${M(w)}.`, [`${M(w)} x ${k}% = ${M(n)}.`], [[(a + m + l) * k / 100, 'rwatotal', 'That uses total assets. Use risk-weighted assets.']])],
    traps: [tr(`Customers have ${M(rg(3000, 9000, 1000))} in deposits.`, 'Deposits are a liability. Risk weights go on assets.'), tr(`The business loans pay ${R([7, 8, 9])}%.`, 'The yield does not change the risk weight.'), w1(R([60, 80, 90, 110]), z => tr(`Its allowance is ${M(z)}.`, 'Risk weights go on gross loans, before the allowance.', [0, w - z, 'rwaallow', 'That takes off the allowance. Risk weights go on loans before the allowance.']))] };
});

T('fig-excess', 'fig.cap', 4, () => {
  const rw = rg(1000, 9000, 500), k = R([9, 10, 11]), r = k + R([1, 2, 3]), c = rw * r / 100, need = rw * k / 100, x = c - need;
  if (![c, need, x].every(okM)) return;
  return { lead: `${bk()} may have more capital than it needs.`, facts: [`CET1 capital is ${M(c)}.`, `Risk-weighted assets are ${M(rw)}.`, `It wants to run at a ${k}% CET1 ratio.`],
    parts: [
      L('CET1 ratio today?', '%', r, 'The ratio shows how big the cushion is next to the risk the bank takes.', 'CET1 ratio = CET1 capital / risk-weighted assets', `Divide ${M(c)} by ${M(rw)}.`, [`${M(c)} / ${M(rw)} = ${r}%.`]),
      L('How much could it spend on buybacks and still hit its target?', 'M', x, 'Anything above the target is sitting idle. Buybacks come straight out of capital.', 'Excess capital = CET1 - target ratio x risk-weighted assets', `At ${k}% it needs ${k}% of ${M(rw)}.`, [`Needed: ${M(need)}.`, `${M(c)} - ${M(need)} = ${M(x)}.`], [[need, 'excneed', 'That is what it needs to keep. The rest is extra.'], [c * (r - k) / 100, 'excbase', 'That applies the gap to capital. Apply it to risk-weighted assets.']])],
    traps: [w1(R([5, 7]), z => tr(`Regulators would let it go as low as ${z}%.`, 'It is managing to its own target, which is higher.', [1, c - rw * z / 100, 'excmin', 'That goes all the way down to what regulators allow. It wants to stay at its own target.'])), tr(`Its stock trades at ${X(R([1.5, 2]))} tangible book.`, 'The price tells you if buybacks are a good idea, not how much it can afford.'), tr(`It earned ${M(Math.round(c * .12 / 10) * 10 || 10)} last year, already in its capital.`, 'Last year\'s earnings are already in CET1.')] };
});

T('fig-stress', 'fig.cap', 3, () => {
  const t = R([25, 20]), rw = rg(1000, 9000, 500), k = R([7, 8, 9, 10]), r = k + R([1, 2, 3, 4]), c = rw * r / 100, x = rw * (r - k) / 100, l = x * 100 / (100 - t);
  if (![c, x, l].every(okM)) return;
  return { lead: `How bad could things get before ${low(bk())} is in trouble?`, facts: [`CET1 capital is ${M(c)}.`, `Risk-weighted assets are ${M(rw)}, and assume they do not change.`, `Regulators want a CET1 ratio of at least ${k}%.`, `${tt(t)} Losses are deductible. Its allowance does not cover these losses, and ignore this year\'s earnings.`],
    parts: [
      L('How much CET1 can it lose before it hits the minimum?', 'M', x, 'Find the least capital it can have, then see how far away it is.', 'Room = CET1 - minimum ratio x risk-weighted assets', `The minimum is ${k}% of ${M(rw)}.`, [`Minimum: ${M(rw * k / 100)}.`, `${M(c)} - ${M(rw * k / 100)} = ${M(x)}.`], [[rw * k / 100, 'excneed', 'That is the least it can have. The room is what sits above it.'], [c, 'stressall', 'That is all of its capital. It has to keep some.']]),
      L('How big a new loan loss, before tax, would use that up?', 'M', l, 'Losses save tax, so it takes a bigger loss before tax to burn through that much capital.', 'Pre-tax loss = capital room / (1 - tax rate)', `Each dollar lost costs only ${100 - t} cents of capital.`, [`${M(x)} / ${100 - t}% = ${M(l)}.`], [[x, 'stresstax', 'That skips the tax saving. A pre-tax loss costs less than its full size.'], [x * (100 - t) / 100, 'stressflip', 'That multiplies by one minus the tax rate. Divide, because you are going back to before tax.']])],
    traps: [tr(`It earns ${M(Math.round(c * .12 / 10) * 10 || 10)} a year.`, 'Future earnings would help, but the question is about the loss itself.'), tr(`Its stock is worth ${M(c * 2)}.`, 'Regulators look at capital on the books, not the stock price.'), tr(`Uninsured deposits are ${R([20, 30, 40])}% of the total.`, 'That is about the risk of a run, not about capital.')] };
});

T('fig-grow', 'fig.cap', 3, () => {
  const rw = rg(1000, 9000, 500), g = R([4, 5, 10, 20]), k = R([10, 12]), dr = rw * g / 100, need = dr * k / 100, ni = Math.round(rw * k / 100 * R([.1, .12, .15, .2]) / 10) * 10;
  if (![dr, need, ni].every(okM) || need < 5 || ni - need === need || ni <= need) return;
  return { lead: `${bk()} is growing its loans and wants to keep its capital ratio steady.`, facts: [`Risk-weighted assets are ${M(rw)} and will grow ${g}% this year.`, `It holds its CET1 ratio at exactly ${k}%.`, `It will earn ${M(ni)}.`],
    parts: [
      L('How much new CET1 does the growth need?', 'M', need, 'Every new loan needs a slice of the bank\'s own money behind it.', 'New capital = growth in risk-weighted assets x target ratio', `Risk-weighted assets grow by ${g}% of ${M(rw)}.`, [`Growth: ${M(dr)}.`, `${M(dr)} x ${k}% = ${M(need)}.`], [[dr, 'growrwa', 'That is the growth in assets. Only a slice of it has to be capital.'], [(rw + dr) * k / 100, 'growall', 'That is all of the capital it needs. It already has most of it.']]),
      L('How much can it pay out in dividends and buybacks?', 'M', ni - need, 'For a bank, what it earns is not all free. It pays out only what growth does not use.', 'Payout = net income - new capital needed', `Take ${M(need)} off ${M(ni)}.`, [`${M(ni)} - ${M(need)} = ${M(ni - need)}.`], [[ni, 'growfree', 'That pays out everything. Growth needs some of it.'], [ni - dr, 'growrwa', 'That holds back all of the asset growth. Only a slice of it has to be capital.']])],
    traps: [tr(`Deposits will grow ${M(rg(200, 900, 100))}.`, 'Deposits fund most of the loans, but they are not capital.'), tr(`It has ${M(rw * k / 100)} of CET1 today.`, 'It already backs the loans it has now.'), tr(`Its cost of equity is ${R([9, 11, 13])}%.`, 'That matters for valuing the dividends, not for how big they are.')] };
});

T('fig-levr', 'fig.cap', 2, () => {
  const ta = rg(2000, 20000, 1000), lr = R([5, 6, 8, 10]), t1 = ta * lr / 100, rr = R([10, 12, 15, 16, 20]), rw = t1 * 100 / rr;
  if (!okM(t1) || !okM(rw) || rw >= ta || rw < ta * .4) return;
  return { lead: `Two tests of the same cushion at ${low(bk())}. One cares how risky the assets are, and one does not.`, facts: mix([`Tier 1 capital is ${M(t1)}.`, `Total assets are ${M(ta)}.`, `Risk-weighted assets are ${M(rw)}.`]),
    parts: [
      L('Tier 1 leverage ratio?', '%', lr, 'This is the blunt test. Every asset counts the same, however safe it is.', 'Leverage ratio = Tier 1 capital / total assets', `Divide ${M(t1)} by ${M(ta)}.`, [`${M(t1)} / ${M(ta)} = ${lr}%.`], [[rr, 'levrisk', 'That uses risk-weighted assets. This test uses everything.']]),
      L('Tier 1 risk-based ratio?', '%', rr, 'This test gives the bank credit for holding safe assets.', 'Risk-based ratio = Tier 1 capital / risk-weighted assets', `Divide ${M(t1)} by ${M(rw)}.`, [`${M(t1)} / ${M(rw)} = ${rr}%.`], [[lr, 'levtotal', 'That uses total assets. This test uses risk-weighted assets.']])],
    traps: [tr(`Its loans are ${M(ta / 2)}.`, 'Both tests use assets as a whole.'), tr(`Its market value is ${M(t1 * 1.5)}.`, 'Regulators use capital on the books.'), tr(`It has ${M(R([200, 300, 400]))} of long-term debt.`, 'Debt is not Tier 1 capital.')] };
});

T('fig-lcr', 'fig.cap', 1, () => {
  const o = rg(200, 2000, 100), r = R([80, 90, 110, 120, 125, 150]), h = o * r / 100, d = h - o;
  if (!okM(h) || !okM(d)) return;
  return { lead: `Could ${low(bk())} survive a month of customers pulling their money out?`, facts: [`It has ${M(h)} of assets it could sell right away.`, `In a bad month, ${M(o)} of cash would leave, net of what comes in.`],
    parts: [
      L('Liquidity coverage ratio?', '%', r, 'Can what it could sell today cover what would walk out the door?', 'Liquidity coverage ratio = liquid assets / stressed net outflows', `Divide ${M(h)} by ${M(o)}.`, [`${M(h)} / ${M(o)} = ${r}%.`], [[o / h * 100, 'lcrflip', 'That is upside down. Put the liquid assets on top.']]),
      C('Cushion or shortfall against the 100% minimum?', d, 'At 100%, liquid assets exactly match the outflows.', 'Cushion = liquid assets - stressed net outflows', `Compare ${M(h)} with ${M(o)}.`, [`${M(h)} - ${M(o)} = ${sgn(d)}.`], [], { lab: ['Cushion', 'Shortfall', 'Exactly met'] })],
    traps: [tr(`Its business loans total ${M(rg(3000, 9000, 1000))}.`, 'Loans cannot be sold overnight, so they do not count.'), tr(`Its CET1 ratio is ${R([10, 11, 12])}%.`, 'Capital covers losses. This test is about cash.'), tr(`It has ${M(rg(4000, 9000, 1000))} of total deposits.`, 'Only what would leave in a bad month counts.')] };
});

T('fig-aoci', 'fig.cap', 3, () => {
  const v = rg(400, 4000, 100), d = R([2, 3, 4, 5]), u = R([1, 2, -1]), l = -v * d * u / 100, eq = l * .75;
  if (!okM(l) || !okM(eq)) return;
  return { lead: `${bk()} holds bonds it could sell but has not. Then interest rates ${u > 0 ? 'rise' : 'fall'}.`, facts: [`The bonds are worth ${M(v)} and are available for sale.`, `Their duration is ${d}.`, `Rates go ${u > 0 ? 'up' : 'down'} ${Math.abs(u)} percentage point${Math.abs(u) > 1 ? 's' : ''}.`, 'The tax rate is 25%, and the tax effect is recorded too.'],
    parts: [
      C('Change in the value of the available-for-sale bonds?', l, 'When rates move, old bonds are worth more or less. Duration tells you how much.', 'Change in value = -duration x change in rates x value', `The price moves by ${d} x ${Math.abs(u)}%.`, [`${d} x ${Math.abs(u)}% = ${d * Math.abs(u)}% of ${M(v)}.`, `Value ${ud(l)}.`], [[-v * u / 100, 'durskip', 'That moves the bonds by the change in rates. Multiply by duration.']]),
      C('Change in net income?', 0, 'Gains and losses on this kind of bond reach earnings only when the bank sells.', 'Unrealized changes on available-for-sale bonds go to other comprehensive income', 'Ask whether the bonds were sold.', ['Nothing was sold, so earnings do not move.'], [[eq, 'afsni', 'That runs it through earnings. For available-for-sale bonds it goes straight to equity until they are sold.'], [l, 'afsni2', 'That runs the whole change through earnings. It goes straight to equity until the bonds are sold.']]),
      C('Change in tangible book value?', eq, 'It skips earnings, but it does not skip equity. The bonds changed in value, and that change belongs to shareholders.', 'Change in tangible book = change in bond value x (1 - tax rate)', `Take 25% tax off ${M(l)}.`, [`${M(l)} x 75% = ${ud(eq)}.`], [[l, 'afstax', 'That skips the tax effect.'], [0, 'afsbook', 'It skips earnings, but it still goes into equity.']])],
    traps: [w1(rg(200, 900, 100), z => tr(`It holds ${M(z)} of other bonds that it plans to keep until they mature.`, 'Those stay on the books at cost, so rates do not change their recorded value.', [0, -(v + z) * d * u / 100, 'htm', 'That moves the held-to-maturity bonds too. They stay on the books at cost.'])), tr(`The bonds pay ${R([3, 4])}%.`, 'The coupon is already in the duration.'), tr(`Its loans total ${M(rg(3000, 9000, 1000))}.`, 'Loans are not marked to market here.')] };
});

// ---- NIM and profitability ----
T('fig-nim', 'fig.nim', 5, () => {
  const a = rg(1000, 10000, 500), y = R([5, 6, 7, 8]), [fp, c] = R([[75, 4], [50, 2], [50, 4], [50, 2], [60, 5], [60, 0], [75, 0]].filter(z => z[1] && z[1] < y - 1)) || [50, 2], f = a * fp / 100, n = a * y / 100 - f * c / 100, m = n / a * 100;
  if (![f, a * y / 100, f * c / 100, n].every(okM) || !Number.isInteger(m)) return;
  const fe = R([30, 45, 55, 65]);
  return { lead: `${bk()} borrows at one rate and lends at another.`, facts: [`It has ${M(a)} of loans and bonds that earn ${y}%.`, `It funds them with ${M(f)} of deposits and debt that cost ${c}%. The rest is free checking accounts and equity.`],
    parts: [
      L('Net interest income?', 'M', n, 'A bank buys money and sells it for more. This is its version of gross profit.', 'Net interest income = interest earned - interest paid', `It earns ${y}% of ${M(a)}.`, [`Earned: ${M(a * y / 100)}. Paid: ${M(f * c / 100)}.`, `${M(a * y / 100)} - ${M(f * c / 100)} = ${M(n)}.`], [[a * y / 100, 'nimcost', 'That is only what it earns. It has to pay for its funding.'], [a * (y - c) / 100, 'nimall', 'That charges the funding rate on all of the assets. Part of its funding is free.']]),
      L('Net interest margin?', '%', m, 'Compare what it keeps with the assets it took to earn it.', 'Net interest margin = net interest income / earning assets', `Divide ${M(n)} by ${M(a)}.`, [`${M(n)} / ${M(a)} = ${pc(m)}.`], [[y - c, 'nimspread', 'That is the gap between the two rates. The margin also gets a boost from the free funding.'], [n / f * 100, 'nimfund', 'That divides by the funding. Divide by the earning assets.'], [n / (a * y / 100) * 100, 'nimrev', 'That divides by interest earned. Divide by the assets.']])],
    traps: [tr(`It also earns ${M(fe)} of fees.`, 'Fees are not interest, so they stay out of the margin.', [0, n + fe, 'nimfee', 'That adds fees. Net interest income is only interest.']), tr(`It set aside ${M(fe - 5)} for loan losses.`, 'The provision comes later on the income statement.', [0, n - fe + 5, 'nimprov', 'That takes off the provision. It comes after net interest income.']), w1(R([100, 200, 300, 500]), z => tr(`It has ${M(z)} of buildings and other assets that earn nothing.`, 'The margin uses only assets that earn interest.', [1, n / (a + z) * 100, 'nimtotal', 'That adds in assets that earn nothing. The margin uses only earning assets.']))] };
});

T('fig-eff', 'fig.nim', 4, () => {
  const rv = rg(200, 2000, 100), fe = rv * R([.2, .3, .4]), e = R([55, 60, 65, 70]), x = rv * e / 100, tg = e - R([5, 10]), cut = rv * (e - tg) / 100, pr = R([15, 25, 35, 45]);
  if (![fe, rv - fe, x, cut].every(okM)) return;
  return { lead: `How lean is ${low(bk())}?`, facts: mix([`Net interest income is ${M(rv - fe)}.`, `Fee income is ${M(fe)}.`, `Operating expenses are ${M(x)}.`]),
    parts: [
      L('Efficiency ratio?', '%', e, 'How many cents does it spend to bring in a dollar? Lower is better.', 'Efficiency ratio = operating expenses / (net interest income + fees)', `Total revenue is ${M(rv - fe)} + ${M(fe)}.`, [`${M(x)} / ${M(rv)} = ${e}%.`], [[x / (rv - fe) * 100, 'effee', 'That leaves fees out of revenue.'], [100 - e, 'efflip', 'That is what it keeps. The ratio is what it spends.']]),
      L(`How much cost does it have to cut to reach ${tg}%?`, 'M', cut, 'Revenue stays the same, so work out what it is allowed to spend.', 'Cost cut = current expenses - target ratio x revenue', `At ${tg}% it can spend ${tg}% of ${M(rv)}.`, [`Allowed: ${M(rv * tg / 100)}.`, `${M(x)} - ${M(rv * tg / 100)} = ${M(cut)}.`], [[x * (e - tg) / 100, 'effbase', 'That applies the gap to expenses. Apply it to revenue.'], [rv * tg / 100, 'efftarget', 'That is what it can spend. The question asks how much to cut.']])],
    traps: [tr(`The provision for loan losses is ${M(pr)}.`, 'The provision is not an operating expense, so it stays out of this ratio.', [0, (x + pr) / rv * 100, 'effprov', 'That counts the provision as an operating expense. It is kept separate.']), tr(`It paid ${M(R([50, 70, 80, 110]))} of interest to depositors.`, 'It is already taken out of net interest income.'), tr(`It has ${N(R([500, 800, 1000]))} employees.`, 'Headcount is behind the expenses, not part of the ratio.')] };
});

T('fig-roa', 'fig.nim', 4, () => {
  const a = rg(1000, 20000, 1000), ra = R([1, 1, 2]), ni = a * ra / 100, m = R([8, 10, 12, 15]), eq = a / m, r = ra * m;
  if (!okM(eq) || !okM(ni) || !okNum('%', r)) return;
  return { lead: `${bk()} earns a tiny slice on a huge pile of assets.`, facts: mix([`Net income is ${M(ni)}.`, `Total assets are ${M(a)}.`, `Common equity is ${M(eq)}.`]),
    parts: [
      L('Return on assets?', '%', ra, 'Banks earn very little on each dollar of assets, so expect a small number.', 'Return on assets = net income / total assets', `Divide ${M(ni)} by ${M(a)}.`, [`${M(ni)} / ${M(a)} = ${ra}%.`], [[r, 'roaequity', 'That divides by equity. Use total assets.']]),
      L('How many dollars of assets does it have for each dollar of equity?', 'x', m, 'This is how a tiny return turns into a decent one for shareholders.', 'Leverage = total assets / equity', `Divide ${M(a)} by ${M(eq)}.`, [`${M(a)} / ${M(eq)} = ${m}x.`], [[(a - eq) / eq, 'levdebt', 'That uses only the borrowed money. Use all of the assets.']]),
      L('Return on equity?', '%', r, 'Small return, lots of borrowed money. Multiply the two.', 'Return on equity = return on assets x leverage', `Multiply the ${ra}% return on assets by the leverage.`, [`${ra}% x ${m} = ${r}%.`], [[ra, 'roeassets', 'That is the return on assets. Shareholders put in only a slice of the money.']])],
    traps: [tr(`Deposits are ${M(a * .8)}.`, 'Deposits explain where the leverage comes from. You do not need them here.'), tr(`Revenue is ${M(ni * 4)}.`, 'Returns are measured against assets and equity.'), tr(`It paid out ${R([30, 40, 50])}% of its earnings.`, 'The payout does not change what it earned.')] };
});

T('fig-beta', 'fig.nim', 3, () => {
  const l = rg(1000, 9000, 500), d = rg(1000, 9000, 500), b = R([20, 40, 50, 60]), u = R([1, 2, -1]), li = l * u / 100, dc = d * u * b / 10000, n = li - dc;
  if (![li, dc, n].every(okM) || Math.abs(n) < 5 || same(li, n)) return;
  return { lead: `The Fed ${u > 0 ? 'raises' : 'cuts'} rates by ${Math.abs(u)} percentage point${Math.abs(u) > 1 ? 's' : ''}. See what that does to ${low(bk())}.`, facts: [`It has ${M(l)} of loans whose rates move with the Fed.`, `It has ${M(d)} of deposits that pay interest.`, `It passes ${b}% of any rate move on to the depositors who earn interest. Everything else has a fixed rate.`],
    parts: [
      C('Change in yearly interest earned on loans?', li, 'These loans follow the Fed all the way.', 'Change = floating loans x change in rates', `Loans move by the full ${Math.abs(u)}%.`, [`${M(l)} x ${Math.abs(u)}% = ${ud(li)}.`], [[li * b / 100, 'betaloan', 'That applies the depositors\' share to the loans. The loans move the whole way.']]),
      C('Change in yearly interest paid to depositors?', dc, 'Banks do not pass on the whole move. The share they pass on is called the deposit beta.', 'Change = deposits x change in rates x deposit beta', `The deposit rate moves by ${b}% of ${Math.abs(u)}%.`, [`${M(d)} x ${Math.abs(u)}% = ${M(d * u / 100)}. ${b}% of that = ${ud(dc)}.`], [[d * u / 100, 'betafull', 'That passes on the whole move. Depositors get only part of it.'], [d * u * (100 - b) / 10000, 'betakeep', 'That is the share it does not pass on. Use the share it does.']]),
      C('Change in net interest income?', n, 'Net it out: what it earns minus what it pays.', 'Change in net interest income = change in interest earned - change in interest paid', `Interest earned is ${ud(li)}, and interest paid is ${ud(dc)}.`, [`Net interest income ${ud(n)}.`], [[li + dc, 'betasum', 'That adds them. Interest paid to depositors is a cost.'], [li, 'betaskip', 'That skips what it pays depositors.']])],
    traps: [w1(rg(500, 2000, 500), z => tr(`It also has ${M(z)} of fixed-rate mortgages.`, 'Their rate is locked, so they do not move.', [0, (l + z) * u / 100, 'fixedfloat', 'That moves the fixed-rate mortgages too. Their rate is locked.'])), tr(`It has ${M(rg(500, 2000, 500))} of checking accounts that pay nothing.`, 'They pay nothing before and after.'), tr(`Its tax rate is ${R([20, 25])}%.`, 'Net interest income is before tax.')] };
});

T('fig-rotce', 'fig.nim', 5, () => {
  const tc = rg(200, 4000, 100), r = R([8, 10, 12, 15, 16, 18, 20]), nc = tc * r / 100, pf = R([0, 10, 20, 30]), gw = rg(50, 1000, 50), eq = tc + gw, re = nc / eq * 100;
  if (!okM(nc) || !okM(eq) || !Number.isInteger(re) || re >= r || !okM(nc + pf)) return;
  return { lead: `How good are the returns at ${low(bk())}?`, facts: [`Net income is ${M(nc + pf)}.`, ...(pf ? [`It pays ${M(pf)} of preferred dividends.`] : []), `Common equity is ${M(eq)}, which includes ${M(gw)} of goodwill and intangibles.`],
    parts: [
      L('Return on common equity?', '%', re, 'What do common shareholders earn on everything they have in the bank?', 'Return on common equity = earnings to common / common equity', pf ? `Earnings to common are ${M(nc + pf)} minus ${M(pf)}.` : `Divide ${M(nc)} by ${M(eq)}.`, [...(pf ? [`Earnings to common: ${M(nc)}.`] : []), `${M(nc)} / ${M(eq)} = ${pc(re)}.`], [pf ? [(nc + pf) / eq * 100, 'epspref', 'That skips the preferred dividends, which come out first.'] : null, [r, 'rotceearly', 'That already takes out goodwill. This one uses all of common equity.']]),
      L('Return on tangible common equity?', '%', r, 'Goodwill is the extra it paid above the value of what it bought. Take it out to see how well the bank itself runs.', 'Return on tangible common equity = earnings to common / (common equity - goodwill and intangibles)', `Tangible common equity is ${M(eq)} minus ${M(gw)}.`, [`${M(nc)} / ${M(tc)} = ${r}%.`], [[re, 'rotcegw', 'That still has goodwill in it.'], pf ? [(nc + pf) / tc * 100, 'epspref', 'That skips the preferred dividends.'] : null, [nc / (eq + gw) * 100, 'rotcesign', 'That adds the goodwill. Take it out.']])],
    traps: [tr(`Total assets are ${M(eq * 10)}.`, 'That is for return on assets.', [0, nc / (eq * 10) * 100, 'roeassets', 'That divides by assets. Shareholders only put in the equity.']), w1(R([15, 25, 35, 45, 50]), z => tr(`It paid ${M(z)} of common dividends.`, 'Common dividends go to the same shareholders. They do not lower the return.', [1, (nc - z) / tc * 100, 'divcommon', 'That takes off common dividends. Shareholders earned that money too.'])), tr(`Its cost of equity is ${R([9, 11, 13].filter(z => z !== re && z !== r))}%.`, 'You compare the return with it afterward.')] };
});

// ---- valuation ----
T('fig-tbv', 'fig.val', 5, () => {
  const n = R([20, 25, 50, 100, 200]), b = R([10, 20, 30, 40, 50]), m = R([1, 1.5, 2, .5, 2.5]), px = b * m, gw = rg(50, 1000, 50), pf = R([0, 0, 50, 100]), eq = b * n + gw + pf;
  if (!Number.isInteger(px) || !okM(eq) || m === 1 && Math.random() < .5) return;
  return { lead: `You want the main valuation multiple for ${low(bk())}.`, facts: [`Total equity is ${M(eq)}${pf ? `, including ${M(pf)} of preferred stock` : ''}.`, `Goodwill and intangibles are ${M(gw)}.`, `It has ${N(n)}M shares, trading at ${D(px)}.`],
    parts: [
      L('Tangible book value per share?', '$', b, `Strip out anything you could not sell${pf ? ' and anything that is not the common shareholders\'' : ''}.`, `Tangible book per share = (equity - ${pf ? 'preferred - ' : ''}goodwill and intangibles) / shares`, `Take ${M(gw)} of goodwill off ${M(eq)}${pf ? ', then the preferred' : ''}.`, [`${M(eq)} - ${M(gw)}${pf ? ` - ${M(pf)}` : ''} = ${M(b * n)}.`, `${M(b * n)} / ${N(n)}M = ${D(b)}.`], [[(b * n + gw) / n, 'tbvgw', 'That still has goodwill in it.'], pf ? [(b * n + pf) / n, 'tbvpref', 'That still has the preferred stock in it.'] : null]),
      L('Price to tangible book?', 'x', m, 'How much are investors paying for each dollar of real equity?', 'P/TBV = share price / tangible book per share', `Divide ${D(px)} by ${D(b)}.`, [`${D(px)} / ${D(b)} = ${X(m)}.`], [[px / ((b * n + gw) / n), 'tbvgw', 'That uses book value with goodwill still in it.'], [b / px, 'tbvflip', 'That is upside down. Put the price on top.']])],
    traps: [tr(`It earned ${M(R([30, 70, 90, 110]))} last year.`, 'Earnings go with P/E. This multiple uses book value.'), tr(`Deposits are ${M(rg(3000, 9000, 1000))}.`, 'Deposits belong to customers, not shareholders.'), tr(`Its allowance is ${M(R([40, 60, 80, 120]))}.`, 'The allowance has already come out of equity through past provisions.')] };
});

T('fig-ptbv', 'fig.val', 5, () => {
  const g = R([2, 3, 4, 5]), k = R([8, 9, 10, 11, 12]), m = R([.5, 1.5, 2, 2.5, 1]), r = g + m * (k - g), b = R([10, 20, 30, 40, 50]), px = m * b;
  if (!Number.isInteger(r) || r > 25 || r < 5 || !Number.isInteger(px)) return;
  return { lead: `What should ${low(bk())} trade at?`, facts: [`It earns ${r}% on its tangible common equity.`, `Investors want ${k}%.`, `Earnings grow ${g}% a year for the long run.`, `Tangible book value is ${D(b)} a share.`],
    parts: [
      L('What multiple of tangible book does that support?', 'x', m, 'If it earns exactly what investors want, it is worth exactly its book value. Earning more makes it worth more.', 'P/TBV = (return on tangible equity - growth) / (cost of equity - growth)', `The top is ${r}% - ${g}% = ${r - g}%.`, [`(${r}% - ${g}%) / (${k}% - ${g}%) = ${r - g}% / ${k - g}% = ${X(m)}.`], [[r / k, 'ptbvg', 'That leaves out growth. Take it off the top and the bottom.'], [(k - g) / (r - g), 'ptbvflip', 'That is upside down. What it earns goes on top.'], [(r + g) / (k + g), 'ptbvadd', 'That adds growth. Subtract it from both.']]),
      L('What share price does that give?', '$', px, 'Apply the multiple to one share\'s slice of book.', 'Price = P/TBV x tangible book per share', `Multiply ${D(b)} by ${m}.`, [`${N(m)} x ${D(b)} = ${D(px)}.`])],
    traps: [tr(`Its efficiency ratio is ${R([55, 60, 65])}%.`, 'It helps explain the return, which you already have.'), tr(`Similar banks trade at ${R([9, 11, 12])}x earnings.`, 'This method works from returns, not from peers.'), tr(`Loans grew ${g + R([4, 5, 6])}% last year.`, 'Use the long-run growth in earnings.')] };
});

T('fig-ptbvr', 'fig.val', 3, () => {
  const g = R([2, 3, 4, 5]), k = R([8, 9, 10, 11, 12]), m = R([.5, 1.5, 2, 2.5]), r = g + m * (k - g), b = R([10, 20, 30, 40]), px = m * b;
  if (!Number.isInteger(r) || r > 25 || r < 4 || !Number.isInteger(px)) return;
  return { lead: `You can work backward from the stock price of ${low(bk())} to see what investors expect.`, facts: [`The stock is at ${D(px)}, and tangible book is ${D(b)} a share.`, `Investors want ${k}%.`, `Long-run growth is ${g}%.`],
    parts: [
      L('Price to tangible book?', 'x', m, 'Start with what people are paying for each dollar of real equity.', 'P/TBV = share price / tangible book per share', `Divide ${D(px)} by ${D(b)}.`, [`${D(px)} / ${D(b)} = ${X(m)}.`], [[b / px, 'tbvflip', 'That is upside down. Put the price on top.']]),
      L('What return on tangible equity are investors counting on?', '%', r, 'The multiple tells you how the bank\'s return compares with what investors want, once growth is out of both.', 'Return = P/TBV x (cost of equity - growth) + growth', `Take growth off what investors want: ${k}% - ${g}% = ${k - g}%.`, [`${N(m)} x ${k - g}% = ${m * (k - g)}%.`, `Add back ${g}% of growth = ${r}%.`], [[m * k, 'ptbvg', 'That leaves out growth.'], [m * (k - g), 'ptbvaddback', 'That stops before adding growth back.']])],
    traps: [w1(R([6, 7, 13, 14].filter(z => z !== r && z !== m * (k - g) && z !== m * k && z !== k - g)), z => tr(`Its return on tangible equity was ${z}% last year.`, 'The question is what the price assumes, not what it did.', [1, z, 'ptbvact', 'That is what it earned last year. Work out what today\'s price assumes.'])), tr(`It has a ${R([10, 11, 12])}% CET1 ratio.`, 'Capital is not in this formula.'), tr(`Its efficiency ratio is ${R([55, 60, 65])}%.`, 'It helps explain the bank\'s return, but the price already reflects it.')] };
});

T('fig-ddm', 'fig.val', 3, () => {
  const rw = rg(1000, 9000, 500), g = R([2, 4, 5]), k = R([10, 12]), kp = rw * g * k / 10000, ke = g + R([4, 5, 8, 10]), v = rg(200, 5000, 100), d = v * (ke - g) / 100, ni = d + kp;
  if (![kp, d, ni].every(okM) || kp < 5 || ni / (rw * k / 100) > .3 || ni / (rw * k / 100) < .06) return;
  return { lead: `Value ${low(bk())} on what it can hand to shareholders.`, facts: [`It will earn ${M(ni)} next year.`, `Risk-weighted assets are ${M(rw)}, growing ${g}% a year.`, `It keeps CET1 at ${k}% of risk-weighted assets.`, `Investors want ${ke}%. Payouts also grow ${g}% a year forever.`],
    parts: [
      L('How much can it pay out next year?', 'M', d, 'A bank cannot pay out everything. Growth ties up some of its earnings as capital.', 'Payout = net income - growth in risk-weighted assets x target ratio', `Risk-weighted assets grow by ${g}% of ${M(rw)}, and ${k}% of that has to be capital.`, [`Growth: ${M(rw * g / 100)}. Capital for it: ${M(kp)}.`, `${M(ni)} - ${M(kp)} = ${M(d)}.`], [[ni, 'growfree', 'That pays out everything. Growth needs capital.'], [ni - rw * g / 100, 'growrwa', 'That holds back all of the asset growth. Only a slice of it has to be capital.']]),
      L('What is the equity worth?', 'M', v, 'It is a growing payment forever. Discount it at what shareholders want, and you land on equity directly.', 'Equity value = next payout / (cost of equity - growth)', `The gap is ${ke}% - ${g}% = ${ke - g}%.`, [`${M(d)} / ${ke - g}% = ${M(v)}.`], [[d * 100 / ke, 'nogrowth', 'That leaves out growth.'], [ni * 100 / (ke - g), 'growfree', 'That values all of the earnings. Only the payout reaches shareholders.']])],
    traps: [tr(`Its blended cost of capital is ${R([5, 6, 7])}%.`, 'For a bank you discount payouts at the cost of equity, because debt is part of the business.'), tr(`It owes depositors ${M(rg(3000, 9000, 1000))}.`, 'This method lands on equity directly, so you do not subtract deposits.'), tr(`Its book value is ${M(rw * k / 100)}.`, 'You can compare your answer with it, but it is not an input.')] };
});

T('fig-pepb', 'fig.val', 3, () => {
  const b = R([20, 25, 40, 50, 100]), r = R([8, 10, 12, 15, 16, 20]), e = b * r / 100, pe = R([5, 8, 10, 12, 15]), px = e * pe, m = px / b;
  if (!Number.isInteger(e) || !Number.isInteger(m * 2) || px > 200) return;
  return { lead: `Two bank multiples are really one story. Look at ${low(bk())}.`, facts: mix([`Tangible book value is ${D(b)} a share.`, `It earns ${r}% on tangible equity.`, `The stock is at ${D(px)}.`]),
    parts: [
      L('Earnings per share?', '$', e, 'If you know the return and what it is earned on, you know the profit.', 'EPS = return on tangible equity x tangible book per share', `Take ${r}% of ${D(b)}.`, [`${r}% x ${D(b)} = ${D(e)}.`]),
      L('P/E?', 'x', pe, 'How many years of earnings does one share cost?', 'P/E = share price / EPS', `Divide ${D(px)} by ${D(e)}.`, [`${D(px)} / ${D(e)} = ${pe}x.`], [[m, 'pepbswap', 'That is price to tangible book. P/E uses earnings.']]),
      L('Price to tangible book?', 'x', m, 'It is also the P/E times the return on tangible equity.', 'P/TBV = share price / tangible book per share', `Divide ${D(px)} by ${D(b)}.`, [`${D(px)} / ${D(b)} = ${X(m)}.`], [[pe, 'pepbswap2', 'That is the P/E. This one uses book value.']])],
    traps: [tr(`Book value with goodwill is ${D(b + R([5, 10]))} a share.`, 'The return and the multiple here are both on tangible book.'), tr(`It pays a ${D(1)} dividend.`, 'The dividend does not change either multiple.'), tr(`It has ${N(R([50, 100, 200]))}M shares.`, 'Everything here is already per share.')] };
});

T('fig-bb', 'fig.val', 3, () => {
  const n = R([50, 100, 110, 120, 150, 200]), k = R([10, 20, 25, 30, 40, 50]), b0 = R([10, 20, 24, 25, 30, 32, 35, 40, 45]), m = R([.5, 1.5, 2, 2.5]), px = b0 * m, sp = k * px, tb = n * b0, b1 = (tb - sp) / (n - k);
  if (k > n / 3 || b1 < b0 * .5 || b1 > b0 * 1.5 || !Number.isInteger(px) || !okM(sp) || !okM(tb) || !Number.isInteger(b1) || b1 < 4 || b1 === b0) return;
  return { lead: `${bk()} buys back its own stock at ${m > 1 ? 'more' : 'less'} than tangible book value.`, facts: [`Tangible book is ${M(tb)}, or ${D(b0)} a share on ${N(n)}M shares.`, `The stock is at ${D(px)}.`, `It spends ${M(sp)}.`],
    parts: [
      L('How many shares does it buy, in millions?', 'sh', k, 'It buys at the market price, so a higher price means fewer shares.', 'Shares bought = money spent / share price', `Divide ${M(sp)} by ${D(px)}.`, [`${M(sp)} / ${D(px)} = ${N(k)}M.`], [[sp / b0, 'bbbook', 'That divides by book value. It pays the market price.']]),
      L('New tangible book per share?', '$', b1, m > 1 ? 'It paid more than each share\'s book value, so the holders who stay give something up.' : 'It paid less than each share\'s book value, so the holders who stay come out ahead.', 'New tangible book per share = (tangible book - money spent) / remaining shares', `Tangible book falls to ${M(tb)} minus ${M(sp)}.`, [`${M(tb - sp)} / ${N(n - k)}M = ${D(b1)}.`], [[tb / (n - k), 'bbcash', 'That forgets the money it spent, which came out of equity.'], [(tb - sp) / n, 'bbshares', 'That forgets the shares are gone.'], [b0, 'bbsame', 'It would stay the same only if it paid exactly book value.']])],
    traps: [tr(`It earned ${M(R([70, 90, 110, 130]))} last year, already in book value.`, 'Those earnings are already counted.'), tr(`Its goodwill is ${M(rg(100, 500, 100))}.`, 'Tangible book already leaves it out.'), tr(`Its CET1 ratio is ${R([11, 12, 13])}%.`, 'The ratio tells you if it can afford the buyback, not what happens to book per share.')] };
});

T('fig-am', 'fig.val', 2, () => {
  const a = rg(10000, 100000, 10000), b = R([25, 50, 75, 100]), rv = a * b / 10000, mg = R([20, 25, 30, 40]), e = rv * mg / 100, x = R([10, 12, 15]);
  if (![rv, e, e * x].every(okM)) return;
  return { lead: 'An asset manager earns fees on other people\'s money. It works like a normal company, not like a bank.', facts: [`It manages ${M(a)}.`, `Its average fee is ${b} basis points.`, `Its EBITDA margin is ${mg}%.`, `Similar firms trade at ${x}x EBITDA.`],
    parts: [
      L('Yearly revenue at today\'s level of assets?', 'M', rv, 'A hundred basis points is one percent. The firm keeps a small slice of what it manages.', 'Revenue = assets managed x fee rate', `One percent of ${M(a)} is ${M(a / 100)}. ${b === 100 ? 'A hundred basis points is exactly that.' : `The fee is ${{ 25: 'a quarter', 50: 'half', 75: 'three quarters' }[b]} of one percent.`}`, [`${b === 100 ? 'The fee is' : `${{ 25: 'A quarter', 50: 'Half', 75: 'Three quarters' }[b]} of ${M(a / 100)} is`} ${M(rv)}.`], [[a * b / 100, 'bpct', 'That treats basis points as percent. A hundred basis points is one percent.'], [a * b / 1000, 'bpct2', `That treats ${b} basis points as ${N(b / 10)}%. A hundred basis points is one percent.`]]),
      L('Value of the firm?', 'M', e * x, 'No loans and no deposits means the usual tools work.', 'Enterprise value = revenue x EBITDA margin x multiple', `EBITDA is ${mg}% of ${M(rv)}.`, [`EBITDA: ${M(e)}.`, `${M(e)} x ${x} = ${M(e * x)}.`], [[rv * x, 'ammargin', 'That puts the multiple on revenue. It goes on EBITDA.']])],
    traps: [tr(`Clients added ${M(R([1000, 2000, 5000]))} last month, already counted.`, 'It is already in the total.'), tr(`Banks trade at ${X(1.5)} tangible book.`, 'This firm earns fees, not a spread, so bank multiples do not fit.'), tr(`The market rose ${R([5, 10])}% this year.`, 'It helps explain the total, which you already have.')] };
});

// ---- bank deals ----
T('fig-dil', 'fig.deal', 4, () => {
  const s = R([50, 80, 90, 100, 150, 160, 180, 200]), n = R([10, 20, 25, 40, 50]), b0 = R([10, 20, 25, 30, 40, 50]), dl = R([1, 2, 3, 4, 5]), b1 = b0 - dl, px = b0 * R([1.5, 2]), pr = n * px, mk = R([20, 40, 50, 60, 80, 100, 120, 150]), tt0 = b1 * (s + n) - s * b0 + mk, y = R([2, 3, 4]), sv = dl / y;
  if (n > s / 2 || tt0 < 80 || !okM(tt0) || !okM(pr) || !Number.isInteger(px) || pr < tt0 || dl / b0 * 100 % 1 || dl / b0 > .2 || !okM(s * b0)) return;
  const e = R([1, 2]), yr = dl / e; if (!Number.isInteger(yr) || yr > 5) return;
  return { lead: 'Bank A buys Bank B with stock. Ignore the core deposit intangible.', facts: [`Bank A has ${N(s)}M shares and ${D(b0)} of tangible book per share.`, `It issues ${N(n)}M new shares.`, `Bank B has ${M(tt0)} of tangible book.`, `Deal costs and write-downs on B's loans take ${M(mk)} after tax.`],
    parts: [
      L('Tangible book per share after the deal?', '$', b1, 'Put both banks\' real equity in one pile, take out what the deal burned, and split it across everyone.', 'New tangible book per share = (A + B - deal costs) / all shares', `Bank A brings ${N(s)}M x ${D(b0)} = ${M(s * b0)}.`, [`${M(s * b0)} + ${M(tt0)} - ${M(mk)} = ${M(b1 * (s + n))}.`, `Split across ${N(s + n)}M shares: ${D(b1)}.`], [[(s * b0 + tt0) / (s + n), 'dilcost', 'That skips the deal costs and write-downs.'], [(s * b0 + tt0 - mk) / s, 'newshares', 'That leaves out the new shares.'], [b0, 'tbvold', 'That is the old number.']]),
      C('Change in tangible book per share, in percent?', -dl / b0 * 100, 'Measure it against where Bank A\'s holders started.', 'Dilution = (new - old) / old', `It went from ${D(b0)} to ${D(b1)}.`, [`${D(dl)} / ${D(b0)} = down ${pc(dl / b0 * 100)}.`], [[-dl / b1 * 100, 'dilbase', 'That divides by the new number. Divide by the old one.']], { u: '%' }),
      L(`The deal adds ${D(e)} a year to earnings per share. How many years to earn back the dilution, the simple way?`, 'yr', yr, 'It is a payback question: what you gave up, over what you get each year.', 'Earnback = dilution per share / yearly EPS gain', `It gave up ${D(dl)} a share.`, [`${D(dl)} / ${D(e)} = ${yr} year${yr === 1 ? '' : 's'}.`])],
    traps: [tr(`Bank A's stock is at ${D(px)}.`, 'You already know how many shares it issues.'), tr(`Bank B has ${M(R([50, 100, 150, 200]))} of goodwill from an old deal, not in its tangible book.`, 'Tangible book already leaves it out.'), tr(`Bank B has ${M(rg(2000, 6000, 1000))} of deposits.`, 'Deposits come with the deal, but they are not equity.')] };
});

T('fig-gw', 'fig.deal', 3, () => {
  const t = 25, b = rg(200, 1500, 100), mk = 40 * R([1, 2, 3, 4, 5]), cd = 40 * R([1, 2, 3, 4, 5]), fv = b - mk * .75 + cd * .75, pr = rg(300, 2500, 100), g = pr - fv;
  if (mk === cd || g < 50 || pr < b * 1.1 || pr > b * 2 || !okM(fv) || !okM(g)) return;
  return { lead: 'One bank buys another and has to restate what it bought at today\'s values.', facts: [`It pays ${M(pr)}.`, `The target has ${M(b)} of tangible book.`, `Its loans, net of the allowance, get marked down ${M(mk)}.`, `Its loyal, cheap deposits are worth ${M(cd)}, recorded as a new intangible.`, 'The tax rate is 25% on both adjustments.'],
    parts: [
      L('Fair value of the net assets it is getting?', 'M', fv, 'Bad loans make the bank worth less, and sticky deposits make it worth more. Each one has a tax effect.', 'Fair value = tangible book - loan mark after tax + deposit intangible after tax', `The loan mark after tax is ${M(mk)} x 75%.`, [`${M(b)} - ${M(mk * .75)} + ${M(cd * .75)} = ${M(fv)}.`], [[b - mk + cd, 'gwtax', 'That skips the tax on both adjustments.'], [b + mk * .75 - cd * .75, 'gwflip', 'That has them backward. The loan mark lowers value, and the deposits add to it.'], [b - mk * .75, 'gwcdi', 'That leaves out the deposits.'], [b + cd * .75, 'gwmark', 'That leaves out the loan mark.']]),
      L('Goodwill created?', 'M', g, 'Goodwill is what it paid above the fair value of what it got.', 'Goodwill = price - fair value of net assets', `Compare ${M(pr)} with ${M(fv)}.`, [`${M(pr)} - ${M(fv)} = ${M(g)}.`], [[pr - b, 'gwbook', 'That uses tangible book as it was. Adjust it to fair value first.']])],
    traps: [tr(`The target's allowance was ${M(R([30, 50, 70, 90]))}.`, 'The markdown you were given is already measured after the allowance.'), tr(`The deal should save ${M(R([20, 25, 35]))} a year in costs.`, 'Savings are why it paid up. They sit inside goodwill.'), tr(`The target earned ${M(R([60, 70, 110]))} last year.`, 'Earnings are not part of the price allocation.')] };
});

T('fig-saves', 'fig.deal', 3, () => {
  const t = R([25, 20]), x = rg(100, 1000, 50), p = R([20, 25, 30, 40]), sv = x * p / 100, sa = sv * (100 - t) / 100, tn = rg(20, 200, 10), a = rg(100, 900, 50), tot = a + tn + sa, sh = R([50, 100, 120, 125, 150, 200]), e = tot / sh;
  if (!okM(sv) || !okM(sa) || !okM(tot) || !Number.isInteger(e) || e < 2) return;
  return { lead: 'Bank A buys Bank B down the street and will close overlapping branches.', facts: [`Bank A earns ${M(a)}.`, `Bank B earns ${M(tn)} and spends ${M(x)} a year to run itself.`, `The deal cuts ${p}% of Bank B's costs.`, `The combined bank will have ${N(sh)}M shares.`, tt(t)],
    parts: [
      L('Cost savings before tax?', 'M', sv, 'Bankers quote savings as a share of the target\'s costs, because that is where the cuts happen.', 'Savings = target\'s expense base x percent cut', `Take ${p}% of ${M(x)}.`, [`${M(x)} x ${p}% = ${M(sv)}.`]),
      L('Combined net income in a normal year, with the savings?', 'M', tot, 'Savings turn into profit, and profit is taxed.', 'Combined income = A + B + savings x (1 - tax rate)', `Savings after tax are ${M(sv)} x ${100 - t}%.`, [`Savings after tax: ${M(sa)}.`, `${M(a)} + ${M(tn)} + ${M(sa)} = ${M(tot)}.`], [[a + tn + sv, 'syntax', 'That adds the savings before tax.'], [a + tn, 'synskip', 'That leaves out the savings.']]),
      L('Combined earnings per share?', '$', e, 'Split it across everyone after the deal.', 'EPS = combined income / combined shares', `Divide ${M(tot)} by ${N(sh)}M.`, [`${M(tot)} / ${N(sh)}M = ${D(e)}.`])],
    traps: [w1(x * R([2, 3]), z => tr(`Bank A spends ${M(z)} a year itself.`, 'The savings are quoted on Bank B\'s costs.', [0, (x + z) * p / 100, 'saveall', 'That cuts both banks\' costs. The savings are a share of Bank B\'s costs only.'])), w1(R([40, 60, 80, 90]), z => tr(`One-time merger costs will be ${M(z)}, booked at closing.`, 'They hit once. This is about a normal year.', [1, tot - z, 'saveone', 'That takes off the one-time merger costs. They do not repeat.'])), tr(`Bank B has ${M(rg(2000, 6000, 1000))} of loans.`, 'The loans are already behind its earnings.')] };
});

T('fig-dealm', 'fig.deal', 3, () => {
  const x = R([.5, 1.5, 2]), px = R([20, 30, 40, 50, 60]), of = x * px, m = R([1.5, 2, 2.5, 1]), b = of / m, n = R([10, 20, 40, 50, 100]), eps = R([1, 2, 3, 4, 5]), pe = of / eps;
  if (b === px || !Number.isInteger(of) || !Number.isInteger(b) || !okM(of * n) || !Number.isInteger(pe * 2) || pe < 7 || pe > 20) return;
  return { lead: 'Bank A buys Bank B in an all-stock deal. Work out how rich the price is.', facts: [x === .5 ? 'Each Bank B share gets half of a Bank A share.' : `Each Bank B share gets ${N(x)} Bank A shares.`, `Bank A's stock is at ${D(px)}.`, `Bank B has ${N(n)}M shares.`, `Bank B has ${D(b)} of tangible book per share.`],
    parts: [
      L('Offer value per Bank B share?', '$', of, 'B\'s holders are being paid in pieces of A, so price those pieces.', 'Offer value = exchange ratio x buyer\'s share price', `Each share gets ${N(x)} times ${D(px)}.`, [`${N(x)} x ${D(px)} = ${D(of)}.`], [[px, 'exprice', 'That is one full Bank A share. Apply the ratio.'], [px / x, 'exflip', 'That divides by the ratio. Multiply by it.']]),
      L('Total deal value?', 'M', of * n, 'Every Bank B share gets the same offer.', 'Deal value = offer value per share x target\'s shares', `Multiply ${D(of)} by ${N(n)}M.`, [`${D(of)} x ${N(n)}M = ${M(of * n)}.`]),
      L('Price to tangible book paid?', 'x', m, 'This is the number every bank deal gets compared on.', 'P/TBV paid = offer value per share / target\'s tangible book per share', `Divide ${D(of)} by ${D(b)}.`, [`${D(of)} / ${D(b)} = ${X(m)}.`], [[b / of, 'tbvflip', 'That is upside down. Put the price on top.']])],
    traps: [tr(`Bank A trades at ${X(R([1.5, 2, 2.5, 3]))} its own tangible book.`, 'That is Bank A\'s multiple, not what it is paying.'), tr(`Bank B earns ${D(eps)} a share.`, 'That is for the P/E paid.', [2, pe, 'dealpe', 'That is the P/E paid. This one uses tangible book.']), tr(`Bank B's CET1 ratio is ${R([10, 11, 12])}%.`, 'Its capital ratio does not set the price.')] };
});

// ---- insurance ----
T('ins-comb', 'fig.ins', 4, () => {
  const e = rg(200, 2000, 100), l = R([55, 60, 65, 70, 75, 80]), x = R([20, 25, 30, 35]), cr = l + x, lo = e * l / 100, ex = e * x / 100, u = e - lo - ex, iv = R([20, 30, 40, 50, 60, 80, 100]);
  if (![lo, ex, u].every(okM) || cr === 100) return;
  return { lead: `${R(['A home insurer', 'A car insurer', 'A small business insurer', 'A boat insurer'])} collects premiums and pays claims. Treat premiums written and earned as the same.`, facts: [`Premiums are ${M(e)}.`, `Claims cost ${M(lo)}.`, `Commissions and running costs are ${M(ex)}.`],
    parts: [
      L('Combined ratio?', '%', cr, 'Out of every dollar of premium, how much goes back out the door?', 'Combined ratio = (claims + expenses) / premiums', `Claims alone are ${M(lo)} / ${M(e)} = ${l}%.`, [`Claims ${l}% + expenses ${x}% = ${cr}%.`], [[l, 'combexp', 'That is only claims. Add the expenses.'], [100 - cr, 'comblip', 'That is what it keeps. The ratio is what it spends.']]),
      C('Pre-tax profit or loss from insurance alone?', u, 'Under 100% it makes money on the insurance itself. Over 100% it loses.', 'Underwriting result = premiums x (100% - combined ratio)', `Compare 100% with ${cr}%.`, [`${M(e)} - ${M(lo)} - ${M(ex)} = ${sgn(u)}.`], [[e - lo, 'combexp', 'That leaves out the expenses.']], PL)],
    traps: [tr(`It earned ${M(iv)} investing the premiums.`, 'Investment income is separate. These numbers are about the insurance itself.', [1, u + iv, 'combinv', 'That adds investment income. This part is only the insurance.']), tr(`It has ${M(e * 2)} of claims reserves.`, 'Reserves are the balance set aside. The ratio uses this year\'s claims.'), tr(`Its tax rate is ${R([20, 25])}%.`, 'The ratio and the insurance profit are both before tax.')] };
});

T('ins-float', 'fig.ins', 3, () => {
  const [t, b] = TX(), e = rg(400, 2000, 100), cr = R([90, 95, 105, 110]), u = e * (100 - cr) / 100, fl = rg(500, 5000, 500), y = R([4, 5, 6]), iv = fl * y / 100, p = u + iv, ni = p * (100 - t) / 100;
  if (![u, iv, ni].every(okM) || p <= 0 || p % b) return;
  return { lead: `${R(['A car insurer', 'A home insurer', 'A business insurer'])} holds premiums for months before paying claims, and invests the money in the meantime.`, facts: [`Premiums are ${M(e)}.`, `Its combined ratio is ${cr}%.`, `It has ${M(fl)} invested, earning ${y}%.`, tt(t)],
    parts: [
      C('Pre-tax profit or loss from insurance alone?', u, 'A combined ratio over 100% means it pays out more than it takes in.', 'Underwriting result = premiums x (100% - combined ratio)', `Compare 100% with ${cr}%.`, [`${M(e)} x ${Math.abs(100 - cr)}% = a ${u > 0 ? 'profit' : 'loss'} of ${M(u)}.`], [[e * cr / 100, 'combspend', 'That is everything it spent. Compare it with premiums.']], PL),
      L('Pre-tax income with the investments?', 'M', p, 'Many insurers lose a little on the insurance and make it back on the money they hold.', 'Pre-tax income = underwriting result + investment income', `Investments earn ${y}% of ${M(fl)}.`, [`Investment income: ${M(iv)}.`, `${M(iv)} ${u < 0 ? '-' : '+'} ${M(u)} = ${M(p)}.`], [[iv, 'floatuw', 'That leaves out the insurance result.'], [iv - u, 'floatsign', 'That has the insurance result backward.']]),
      L('Net income?', 'M', ni, 'Both kinds of income get taxed.', 'Net income = pre-tax income x (1 - tax rate)', `Take ${t}% off ${M(p)}.`, [`${M(p)} x ${100 - t}% = ${M(ni)}.`], [[iv * (100 - t) / 100, 'floatuw', 'That leaves out the insurance result.']])],
    traps: [tr(`Its investments are ${R([80, 90])}% bonds.`, 'The mix explains the yield, which you already have.'), tr(`It has ${M(rg(300, 900, 100))} of equity.`, 'Equity is for the return, which was not asked.'), tr(`Its stock trades at ${X(1.5)} book value.`, 'The multiple does not affect income.')] };
});

T('ins-prem', 'fig.ins', 3, () => {
  const w = rg(200, 1000, 100), k = R([40, 50, 60, 80]), cm = R([10, 20]), e = w * k / 100, ex = e * cm / 100, p = e - ex, t = R([25, 20]), ni = p * (100 - t) / 100, un = w - e, dac = un * cm / 100;
  if (![e, ex, p, ni, un, dac].every(okM) || e === un) return;
  return { lead: `${R(['A home insurer', 'A travel insurer', 'A car insurer'])} sells one-year policies partway through the year.`, facts: [`Customers pay ${M(w)} up front. Look only at these policies.`, `By year end, ${k}% of the coverage has been used.`, `It pays ${cm}% commissions in cash when it sells the policies, and expenses them as the coverage is used. Ignore claims.`, tt(t)],
    parts: [
      L('Premium revenue this year?', 'M', e, 'It earns the premium as the coverage is used, not when the check arrives.', 'Earned premium = premiums collected x share of coverage used', `Take ${k}% of ${M(w)}.`, [`${M(w)} x ${k}% = ${M(e)}.`], [[w, 'premwritten', 'That is everything collected. Only part of the coverage has been used.'], [un, 'premunearned', 'That is the part still to be earned.']]),
      C('Change in the unearned premium liability?', un, 'It owes customers the rest of their coverage.', 'Unearned premiums = collected - earned', `It collected ${M(w)} and has earned ${M(e)}.`, [`${M(w)} - ${M(e)} = up ${M(un)}.`], [[w, 'premliab', 'That is everything collected. Part of it has been earned.'], [-un, 'defsign', 'That goes the wrong way. Collecting early creates a liability.']]),
      C('Change in net income?', ni, 'Commissions get spread out to match the revenue they brought in.', 'Net income = (earned premium - commissions on the earned part) x (1 - tax rate)', `Commissions on the earned part are ${cm}% of ${M(e)}.`, [`${M(e)} - ${M(ex)} = ${M(p)} pre-tax.`, `After ${t}% tax: up ${M(ni)}.`], [[(e - w * cm / 100) * (100 - t) / 100, 'dac', 'That expenses all of the commissions now. The part for unused coverage waits on the balance sheet.'], [e * (100 - t) / 100, 'premcomm', 'That leaves out the commissions.'], [p, 'tax', pre]])],
    traps: [tr(`It has sold policies for ${R([20, 30, 50])} years.`, 'Its history does not change the accounting for these policies.'), tr(`It holds ${M(rg(1000, 3000, 500))} of bonds.`, 'Investments are separate from these policies.'), tr(`Its older policies had a ${R([90, 95])}% combined ratio.`, 'The question is only about these new policies.')] };
});

T('ins-res', 'fig.ins', 2, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4]), ni = -x * (100 - t) / 100, r0 = rg(500, 3000, 100), s = R([1, 1, -1]);
  return { lead: `${R(['A car insurer', 'A malpractice insurer', 'A workers\' compensation insurer'])} finds out that old claims will cost ${s > 0 ? 'more' : 'less'} than it thought.`, facts: [`It ${s > 0 ? 'adds' : 'releases'} ${M(x)} ${s > 0 ? 'to' : 'from'} its claims reserves. No claims have been paid yet.`, `${tt(t)} Assume the change counts for tax right away.`],
    parts: [
      C('Change in net income?', s * ni, 'A claims reserve works like a bank\'s loan loss reserve. Changing your mind about the future hits earnings today.', 'Change in net income = -reserve increase x (1 - tax rate)', `Pre-tax income goes ${s > 0 ? 'down' : 'up'} ${M(x)}. Take ${t}% tax off that.`, [`${M(x)} x ${100 - t}% = ${ud(s * ni)}.`], [[-s * x, 'tax', pre], [0, 'resnone', 'Changing the reserve runs through earnings right away, even before any claim is paid.']]),
      C('Change in cash?', s * x * t / 100, 'No claims were paid. Only the tax bill moves.', 'Change in cash = change in net income + reserve increase', `Net income is ${ud(s * ni)}. Reverse the ${M(x)} that was not cash.`, [`Cash ${ud(s * x * t / 100)}, which is just the tax.`], [[s * ni, 'addback', 'That treats the reserve change as cash. No claim was paid.'], [-s * x, 'provcash', 'That treats it as claims paid. Nothing has gone out.']])],
    traps: [tr(`Reserves were ${M(r0)} before this.`, 'The question is about the change.'), tr(`It wrote ${M(rg(500, 2000, 100))} of new policies this year.`, 'New policies are separate from old claims.'), tr(`Its rival did the same thing last year.`, 'What a rival did does not change the numbers.')] };
});

T('fig-spl', 'fig.nim', 2, () => {
  const a = rg(500, 5000, 500), y = R([10, 12, 15, 18, 20, 25]), f = R([4, 5, 6]), l = R([2, 3, 4, 5, 6]), o = R([2, 3, 4, 5]), sp = y - f - l - o, t = R([25, 20]), p = a * sp / 100, ni = p * (100 - t) / 100, eq = a * R([10, 20, 25]) / 100, r = ni / eq * 100;
  if (sp < 2 || sp > 10 || ![p, ni, eq].every(okM) || !Number.isInteger(r) || r > 40 || new Set([f, l, o]).size < 3) return;
  return { lead: `${R(['A credit card lender', 'A used car lender', 'A personal loan company', 'An equipment lender'])} charges high rates because more of its borrowers stop paying.`, facts: [`It has ${M(a)} of loans that yield ${y}%.`, ...mix([`Funding costs ${f}% of loans.`, `Loan losses run ${l}% of loans a year, fully expensed.`, `Running the business costs ${o}% of loans.`]), `It has ${M(eq)} of equity. ${tt(t)}`],
    parts: [
      L('Pre-tax profit as a percent of loans?', '%', sp, 'A high rate looks great until you take out what it costs to earn it.', 'Pre-tax margin = yield - funding - losses - operating costs', `Start with ${y}% and take off ${f}% for funding.`, [`${y}% - ${f}% - ${l}% - ${o}% = ${sp}%.`], [[y - f, 'splspread', 'That stops at the spread. Losses and operating costs come out too.'], [y - f - o, 'splloss', 'That leaves out loan losses.'], [y - f - l, 'splopex', 'That leaves out the cost of running the business.'], [y - l - o, 'splfund', 'That leaves out funding.']]),
      L('Net income?', 'M', ni, 'Turn the percent into dollars, then pay the tax.', 'Net income = loans x pre-tax margin x (1 - tax rate)', `Take ${sp}% of ${M(a)}.`, [`Pre-tax: ${M(p)}.`, `${M(p)} x ${100 - t}% = ${M(ni)}.`], [[p, 'tax', 'That is before tax.']]),
      L('Return on equity?', '%', r, 'It only put up a slice of the money itself, so its return is bigger than the return on the loans.', 'Return on equity = net income / equity', `Divide ${M(ni)} by ${M(eq)}.`, [`${M(ni)} / ${M(eq)} = ${r}%.`], [[ni / a * 100, 'roeassets', 'That divides by the loans. Shareholders only put in the equity.'], [p / eq * 100, 'tax', 'That uses profit before tax.']])],
    traps: [tr(`Its customers have an average credit score of ${N(R([580, 600, 620]))}.`, 'It explains the losses, which you already have.'), tr(`It spends ${M(R([25, 35, 45, 55]))} on ads, already in its operating costs.`, 'It is already counted.'), tr(`It trades at ${R([6, 7, 8, 9])}x earnings.`, 'The multiple does not affect returns.')] };
});
