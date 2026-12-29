// ==================== AEROSPACE AND DEFENSE ====================
const DF = ['A missile maker', 'A shipbuilder', 'A radar company', 'A drone maker', 'A satellite builder', 'An armored vehicle maker', 'A munitions supplier', 'A military electronics company'], dfc = () => R(DF);
const GV = ['A government IT firm', 'A defense engineering firm', 'An intelligence contractor', 'A base support contractor'], gvc = () => R(GV);
const kB = 'Backlog is a bucket of signed work. New orders fill it, and doing the work drains it.', fB = 'Ending backlog = beginning backlog + new orders - revenue';

T('adg-btb', 'adg.bkl', 5, () => {
  const r = rg(200, 2000, 100), b = R([1, 1.5, 2, .5, 1.5, 2]), o = r * b, s = r * R([1, 1.5, 2, 2.5, 3]), e = s + o - r, y = e / r, pl = rg(1000, 5000, 500);
  if (b === 1 && Math.random() < .6 || !okM(o) || !okM(s) || !okM(e) || !Number.isInteger(y * 2) || y < 1) return;
  return { lead: `${dfc()} reports its year.`, facts: mix([`Backlog started at ${M(s)}.`, `It won ${M(o)} of new orders.`, `Revenue was ${M(r)}.`]),
    parts: [
      L('Book-to-bill?', 'x', b, 'For every dollar of work it finished, how many dollars of new work did it sign?', 'Book-to-bill = new orders / revenue', `Divide ${M(o)} by ${M(r)}.`, [`${M(o)} / ${M(r)} = ${X(b)}.`], [b !== 1 ? [r / o, 'btbflip', 'That is upside down. Orders go on top.'] : null, [s / r, 'btbback', 'That uses backlog. Book-to-bill uses this year\'s new orders.']]),
      L('Backlog at the end of the year?', 'M', e, kB, fB, `Start with ${M(s)} and add ${M(o)} of orders.`, [`${M(s)} + ${M(o)} - ${M(r)} = ${M(e)}.`], [[s + o, 'blrev', 'That skips revenue. Finished work leaves the backlog.'], b !== 1 ? [s - o + r, 'blflip', 'That has them backward. Orders add to backlog, and revenue comes out.'] : null, [s - r, 'blord', 'That skips the new orders.']]),
      L('How many years of revenue is that?', 'yr', y, 'It tells you how long the company could run without winning anything new.', 'Years of coverage = backlog / yearly revenue', `Divide ${M(e)} by ${M(r)}.`, [`${M(e)} / ${M(r)} = ${N(y)} year${y === 1 ? '' : 's'}.`], [[s / r, 'blbeg', 'That uses the backlog at the start of the year.']])],
    traps: [tr(`It has ${M(pl)} of bids out that it has not won yet.`, 'A bid is not an order. Only signed work counts.', [1, e + pl, 'blpipe', 'That adds bids it has not won. Only signed orders go into backlog.'], [0, (o + pl) / r, 'btbpipe', 'That counts bids as orders. Only signed work counts.']), tr(`EBITDA was ${M(r / 10)}.`, 'Backlog is about work signed, not profit.'), tr(`Customers paid ${M(rg(150, 450, 100))} up front.`, 'Cash up front does not change how much work is signed.')] };
});

T('adg-ord', 'adg.bkl', 4, () => {
  const r = rg(200, 2000, 100), b = R([.5, 1.5, 2, 1]), o = r * b, s = rg(500, 5000, 100), e = s + o - r, un = R([50, 60, 70]);
  if (!okM(o) || !okM(e) || !okM(s) || e < 200 || s === e && Math.random() < .5) return;
  return { lead: `${dfc()} does not tell you its new orders, but you can work them out.`, facts: [`Backlog went from ${M(s)} to ${M(e)} during the year.`, `Revenue was ${M(r)}.`],
    parts: [
      L('How much did it win in new orders?', 'M', o, kB + ' You know where it started and ended.', 'New orders = ending backlog - beginning backlog + revenue', `Without new orders, backlog would have dropped to ${M(s)} minus ${M(r)}.`, [`${M(e)} - ${M(s)} + ${M(r)} = ${M(o)}.`], [e > s ? [e - s, 'ordrev', 'That is only the growth in backlog. It also had to replace the work it finished.'] : null, b !== 2 ? [r, 'ordeq', 'That would only keep backlog flat.'] : null, e < s ? [r + s - e, 'ordsign', 'That has the change in backlog backward. Backlog shrank, so orders fell short of revenue.'] : null].filter(z => z && z[0] !== o)),
      L('Book-to-bill?', 'x', b, 'Above one, the bucket is filling. Below one, it is draining.', 'Book-to-bill = new orders / revenue', `Divide ${M(o)} by ${M(r)}.`, [`${M(o)} / ${M(r)} = ${X(b)}.`], b !== 1 ? [[r / o, 'btbflip', 'That is upside down. Orders go on top.']] : [])],
    traps: [tr(`${un}% of the backlog has funding approved by Congress.`, 'The funded share tells you how safe the backlog is, not how it moved.'), tr(`It has ${N(R([5000, 8000, 10000]))} employees.`, 'Headcount does not move backlog.'), tr(`It has ${M(rg(300, 900, 100))} of debt.`, 'Debt has nothing to do with orders.')] };
});

T('adg-fund', 'adg.bkl', 3, () => {
  const b = rg(1000, 9000, 500), f = R([20, 25, 30, 40, 50, 60, 75, 80]), fb = b * f / 100, r = rg(200, 2000, 100), y = b / r, y2 = fb / r;
  if (!okM(fb) || !Number.isInteger(y * 2) || !Number.isInteger(y2 * 2) || y > 8 || y2 < .5 || f === 50 && Math.random() < .5) return;
  return { lead: `How solid is the backlog at ${low(dfc())}?`, facts: [`Total backlog is ${M(b)}.`, `Congress has approved the money for ${M(fb)} of it.`, `Revenue runs at ${M(r)} a year.`],
    parts: [
      L('What percent of the backlog is funded?', '%', f, 'A signed contract is good. A signed contract with the money already approved is better.', 'Funded share = funded backlog / total backlog', `Divide ${M(fb)} by ${M(b)}.`, [`${M(fb)} / ${M(b)} = ${f}%.`], f !== 50 ? [[100 - f, 'fundflip', 'That is the part still waiting for money.']] : []),
      L('How many years of revenue does the funded part cover?', 'yr', y2, 'Count only the work where the money is already there.', 'Funded coverage = funded backlog / yearly revenue', `Divide ${M(fb)} by ${M(r)}.`, [`${M(fb)} / ${M(r)} = ${N(y2)} year${y2 === 1 ? '' : 's'}.`], [[y, 'fundall', 'That uses the whole backlog. Use only the funded part.']])],
    traps: [tr(`It is bidding on another ${M(rg(1000, 4000, 500))}.`, 'Bids are not backlog.'), tr(`New orders were ${X(R([1, 1.5]))} revenue this year.`, 'It tells you which way backlog is going, not how much is funded.'), tr(`Its margin is ${R([8, 10, 12])}%.`, 'The margin does not change coverage.')] };
});

T('adg-burn', 'adg.bkl', 3, () => {
  const b = rg(1000, 9000, 500), p = R([20, 25, 30, 40, 50]), a = b * p / 100, n = rg(100, 1000, 50), rv = a + n, m = R([8, 10, 12, 15, 20]), e = rv * m / 100;
  if (![a, rv, e].every(okM) || n >= a) return;
  return { lead: `You are forecasting next year for ${low(dfc())}, starting from work it already has.`, facts: [`Backlog is ${M(b)}, and ${p}% of it will be done next year.`, `You expect ${M(n)} of revenue from orders it has not won yet.`, `You expect a ${m}% EBITDA margin.`],
    parts: [
      L('Next year\'s revenue?', 'M', rv, 'Most of a defense company\'s next year is already signed. That is why its forecast is easier to trust.', 'Revenue = backlog x share done next year + revenue from new orders', `Work already signed gives you ${p}% of ${M(b)}.`, [`Signed: ${M(a)}. New: ${M(n)}.`, `Total: ${M(rv)}.`], [[a, 'burnnew', 'That leaves out revenue from new orders.'], [b + n, 'burnall', 'That does the whole backlog in one year. Only part of it gets done.']]),
      ...(Number.isInteger(a / rv * 100) ? [L('What percent of that is already signed?', '%', a / rv * 100, 'The higher this is, the less you have to guess.', 'Share covered = revenue from backlog / total revenue', `Divide ${M(a)} by ${M(rv)}.`, [`${M(a)} / ${M(rv)} = ${pc(a / rv * 100)}.`], [[n / rv * 100, 'burnflip', 'That is the part it still has to win.']])] : []),
      L('Next year\'s EBITDA?', 'M', e, 'Apply the margin to all of next year\'s sales.', 'EBITDA = revenue x margin', `Take ${m}% of ${M(rv)}.`, [`${M(rv)} x ${m}% = ${M(e)}.`], [[a * m / 100, 'burnnew', 'That uses only the signed work.']])],
    traps: [tr(`The defense budget is set to grow ${R([3, 4, 5])}%.`, 'It helps over many years. Next year mostly comes from work already signed.'), tr(`It has ${M(rg(1000, 4000, 500))} of open bids.`, 'You already have your own estimate for new wins.'), tr(`Revenue this year was ${M(rv - R([50, 100]))}.`, 'You are building next year from the backlog, not from this year.')] };
});

T('adg-recomp', 'adg.bkl', 3, () => {
  const r = rg(200, 2000, 100), s = R([20, 25, 30, 40, 50]), up = r * s / 100, w = R([50, 60, 75, 80, 90]), ls = up * (100 - w) / 100, m = R([10, 20]), e = ls * m / 100;
  if (![up, ls, r - ls].every(okM) || ls < 10 || w === 50 && Math.random() < .5) return;
  return { lead: `${gvc()} has to win some of its contracts all over again next year.`, facts: [`Revenue is ${M(r)}.`, `${s}% of its revenue comes from contracts up for rebid.`, `It usually wins ${w}% of its rebids. Assume no other changes.`],
    parts: [
      L('How much revenue is up for rebid?', 'M', up, 'Everything on the table could be lost, so size it first.', 'Revenue at risk = revenue x share up for rebid', `Take ${s}% of ${M(r)}.`, [`${M(r)} x ${s}% = ${M(up)}.`]),
      L('How much revenue would you expect to have after the rebids?', 'M', r - ls, 'It keeps everything that is not up for rebid, plus whatever it wins back.', 'Expected revenue = revenue - revenue at risk x (1 - win rate)', `It loses ${100 - w}% of the ${M(up)} at risk.`, [`Expected loss: ${M(ls)}.`, `${M(r)} - ${M(ls)} = ${M(r - ls)}.`], [[r * w / 100, 'recompall', 'That applies the win rate to all of the revenue. Only part is up for rebid.'], [r - up, 'recompnone', 'That loses every rebid.'], w !== 50 ? [r - up * w / 100, 'recompflip', 'That loses the share it wins.'] : null])],
    traps: [tr(`Its margin is ${m}%.`, 'The question is about revenue.'), tr(`${R([60, 70, 80])}% of its people have security clearances.`, 'It helps explain why it wins, which is already in the win rate.'), tr(`It has bid on ${M(rg(200, 900, 100))} of brand new work.`, 'You were told to assume no other changes.')] };
});

// ---- contracts ----
T('adg-cpff', 'adg.con', 5, () => {
  const c = rg(100, 1000, 50), f = c * R([10, 20]) / 100, o = c * R([5, 10, 20, 25, 30]) / 100, n = c + o, pr = c + f;
  if (![f, o, n, pr].every(okM) || o === f) return;
  return { lead: `${dfc()} signs two contracts that look the same on day one.`, facts: [`Each one is expected to cost ${M(c)} and earn ${M(f)}.`, `On the first, the government covers all of its costs, whatever they are, plus a fixed fee.`, `The second pays one fixed price, set at the expected cost plus the expected profit.`, `Both end up costing ${M(n)}.`],
    parts: [
      L('Revenue on the first contract?', 'M', n + f, 'When the government covers costs, a cost overrun shows up in revenue too.', 'Cost-plus revenue = actual cost + fixed fee', `It gets back the full ${M(n)} it spent.`, [`${M(n)} + ${M(f)} = ${M(n + f)}.`], [[pr, 'cpold', 'That is the original plan. The government pays the actual cost.'], [n, 'cpfee', 'That leaves out the fee.']]),
      C('Profit or loss on the first contract?', f, 'The fee was fixed on day one. Spending more does not raise it or lower it.', 'Cost-plus profit = fixed fee', `Costs went up ${M(o)}, and the government pays for that. Ask what is left.`, [`Profit is still the ${M(f)} fee.`], [[f - o, 'cpeats', 'That makes the contractor eat the overrun. On this contract the government pays it.'], [f + o, 'cpmore', 'That adds the overrun to profit. It only gets paid back.']], PL),
      C('Profit or loss on the second contract?', f - o, 'The price does not move, so every extra dollar of cost comes out of the contractor\'s pocket.', 'Fixed-price profit = price - actual cost', `The price is ${M(c)} + ${M(f)} = ${M(pr)}.`, [`${M(pr)} - ${M(n)} = ${sgn(f - o)}.`], [[f, 'ffpfee', 'That keeps the planned profit. On a fixed price, the overrun is the contractor\'s problem.'], [-o, 'ffpprofit', 'That forgets the profit built into the price, which absorbs part of the overrun.']], PL)],
    traps: [tr(`Its backlog is ${M(rg(1000, 5000, 500))}.`, 'Backlog is future work, not the result on these two contracts.'), tr(`It spent ${M(R([25, 35, 45, 55]))} of its own money on research.`, 'That is separate from both contracts.'), tr(`Its cost of capital is ${R([8, 9, 10])}%.`, 'It does not change the profit on a contract.')] };
});

T('adg-poc', 'adg.con', 4, () => {
  const c = rg(200, 2000, 100), m = R([10, 20, 25]), v = c * (100 + m) / 100, k = R([20, 25, 30, 40, 50, 60, 75]), i = c * k / 100, rv = v * k / 100, gp = rv - i;
  if (![v, i, rv, gp].every(okM)) return;
  const bl = R([10, 20, 30, 40]);
  return { lead: `${R(['A shipbuilder', 'A satellite builder', 'A submarine parts maker'])} works on one big contract for years and books revenue as it goes.`, facts: [`The fixed price is ${M(v)}.`, `It expects to spend ${M(c)} in total.`, `It has spent ${M(i)} so far. Progress is measured by cost.`],
    parts: [
      L('What percent complete is it?', '%', k, 'The job is as far along as the spending. Compare what it has spent with what it expects to spend in total.', 'Percent complete = cost so far / total expected cost', `Divide ${M(i)} by ${M(c)}.`, [`${M(i)} / ${M(c)} = ${k}%.`], [[i / v * 100, 'pocprice', 'That divides by the price. Progress is measured against total cost.']]),
      L('How much revenue has it booked so far?', 'M', rv, 'It earns the price at the same pace as it does the work.', 'Revenue so far = percent complete x contract price', `Take ${k}% of ${M(v)}.`, [`${M(v)} x ${k}% = ${M(rv)}.`], [[i, 'poccost', 'That is what it has spent. Revenue is a share of the price.'], [v, 'pocall', 'That books the whole contract. It is only partly done.']]),
      L('How much profit has it booked so far?', 'M', gp, 'Profit builds up at the same pace too.', 'Profit so far = revenue so far - cost so far', `Take ${M(i)} off ${M(rv)}.`, [`${M(rv)} - ${M(i)} = ${M(gp)}.`], [[v - c, 'pocgpall', 'That is the profit on the whole contract. Only part has been earned.'], [v - i, 'pocgpmix', 'That takes cost so far off the whole price.']])],
    traps: [w1(rv + R([-50, -20, 20, 50]), z => tr(`It has billed the customer ${M(z)} so far.`, 'Billing follows the payment schedule. Revenue follows the work.', [1, z, 'pocbill', 'That is what it billed. Revenue follows the work, not the invoices.'])), tr(`It is ${R([3, 4])} years into a ${R([8, 10])}-year job.`, 'Progress here is measured by cost, not by time.'), tr(`The customer has an option to order another one for ${M(v)}.`, 'An option is not an order.')] };
});

T('adg-loss', 'adg.con', 3, () => {
  const v = rg(400, 3000, 100), pr = rg(40, 400, 20), k = R([25, 40, 50, 60, 75]), bk0 = pr * k / 100, l = rg(20, 300, 10), x = bk0 + l, t = 25;
  if (![v - pr, bk0, x, v + l].every(okM) || x % 40 || bk0 === l || pr > v * .25) return;
  return { lead: `A fixed-price program at ${low(dfc())} goes bad.`, facts: [`The price is ${M(v)}.`, `It planned to earn ${M(pr)} on this program. The work is ${k}% done, and it has booked ${k}% of that profit.`, `Now it thinks total cost will be ${M(v + l)}.`, `${tt(t)} Assume the charge is deductible now.`],
    parts: [
      L('Total loss it now expects on the program?', 'M', l, 'The price is locked, so compare it with the new cost.', 'Expected loss = total expected cost - contract price', `Compare ${M(v + l)} with ${M(v)}.`, [`${M(v + l)} - ${M(v)} = ${M(l)}.`], [[l + pr, 'lossswing', 'That is the whole swing from planned profit to loss. The loss itself is cost over price.']]),
      L('How big a pre-tax charge does it take right away?', 'M', x, 'Once you know you will lose money, you book all of it now. And the profit you already booked never existed, so it comes back out.', 'Charge = full expected loss + profit booked so far', `It has already booked ${k}% of the ${M(pr)} planned profit.`, [`Reverse ${M(bk0)} of past profit.`, `Add the full ${M(l)} loss = ${M(x)}.`], [[l, 'lossrev', 'That skips the profit it already booked, which has to be reversed.'], [l * k / 100 + bk0, 'losspoc', 'That books the loss a bit at a time. An expected loss is booked in full right away.'], [l + pr, 'lossplan', 'That reverses all of the planned profit. Only part of it was ever booked.']]),
      C('Change in net income?', -x * .75, 'The charge lowers the tax bill too.', 'Change in net income = -charge x (1 - tax rate)', `Take ${t}% tax off ${M(x)}.`, [`${M(x)} x 75% = down ${M(x * .75)}.`], [[-x, 'tax', pre], [-x * .25, 'taxpiece', txo]])],
    traps: [tr(`Its other programs earned ${M(rg(100, 500, 50))}.`, 'Profits elsewhere do not shrink this charge.'), tr(`The customer has paid ${M(rg(200, 900, 100))} so far.`, 'What has been paid does not change the expected loss.'), tr(`Its backlog is ${M(rg(3000, 9000, 1000))}.`, 'The backlog does not cover the loss.')] };
});

T('adg-fpi', 'adg.con', 1, () => {
  const c = rg(200, 1000, 100), tp = c * R([10, 15]) / 100, o = c * R([10, 20]) / 100, sh = R([20, 30, 40, 50]), hit = o * sh / 100, p = tp - hit;
  if (![tp, o, hit, p].every(okM) || p <= 0 || hit === p) return;
  return { lead: `${dfc()} has a contract where it and the government split any cost overrun.`, facts: [`The target cost is ${M(c)}, and the target profit is ${M(tp)}.`, `The contractor pays ${sh}% of any overrun, and the government pays the rest.`, `The job ends up costing ${M(c + o)}. No price ceiling is reached.`],
    parts: [
      L('Contractor\'s share of the overrun?', 'M', hit, 'It is a middle ground between a fixed price and full cost coverage. Both sides feel some pain.', 'Contractor\'s share = overrun x contractor\'s percent', `The overrun is ${M(c + o)} minus ${M(c)}.`, [`${M(o)} x ${sh}% = ${M(hit)}.`], [[o, 'fpifull', 'That puts the whole overrun on the contractor.'], sh !== 50 ? [o * (100 - sh) / 100, 'fpiflip', 'That is the government\'s share.'] : null]),
      L('Contractor\'s final profit?', 'M', p, 'Its share of the overrun comes out of its profit.', 'Final profit = target profit - contractor\'s share of the overrun', `Take its share off ${M(tp)}.`, [`${M(tp)} - ${M(hit)} = ${M(p)}.`], [[tp, 'fpiskip', 'That keeps the full target profit. It has to give up its share of the overrun.'], [tp + hit, 'fpiup', 'That raises profit. Overruns lower it.']])],
    traps: [tr(`It has done ${R([5, 10, 20])} contracts like this.`, 'Past contracts do not change the split.'), tr(`Its last job came in ${M(R([15, 25, 35]))} under budget.`, 'That was a different contract.'), tr(`The contract lasts ${R([3, 4, 5])} years.`, 'The length does not change the split.')] };
});

T('adg-cmix', 'adg.con', 2, () => {
  const r = rg(500, 5000, 100), s = R([20, 25, 40, 50, 60, 75, 80]), a = r * s / 100, b = r - a, m = R([5, 8, 10]), n = R([12, 15, 20]), e = a * m / 100 + b * n / 100, bl = e / r * 100;
  if (![a, b, a * m / 100, b * n / 100, e].every(okM) || !Number.isInteger(bl) || bl === (m + n) / 2) return;
  return { lead: `${dfc()} has two kinds of contracts with very different margins.`, facts: [`Revenue is ${M(r)}.`, `${s}% of revenue comes from contracts where the government covers its costs, at a ${m}% margin.`, `The rest of the revenue is fixed price, at a ${n}% margin.`],
    parts: [
      L('Total operating profit?', 'M', e, 'Lower risk means a lower margin. Work out each piece on its own.', 'Profit = sum of (revenue x margin)', `The first kind brings in ${s}% of ${M(r)}, which is ${M(a)}.`, [`${M(a)} x ${m}% = ${M(a * m / 100)}.`, `${M(b)} x ${n}% = ${M(b * n / 100)}.`, `Total: ${M(e)}.`], [[r * (m + n) / 200, 'mixavg', 'That averages the margins. The two pieces are different sizes.'], [a * n / 100 + b * m / 100, 'mixswap', 'That has the margins swapped.']]),
      L('Overall margin?', '%', bl, 'The bigger piece pulls the average toward itself.', 'Overall margin = total profit / total revenue', `Divide ${M(e)} by ${M(r)}.`, [`${M(e)} / ${M(r)} = ${bl}%.`], [[(m + n) / 2, 'mixavg', 'That is a simple average. The two pieces are different sizes.']])],
    traps: [tr(`It has ${M(rg(2000, 9000, 1000))} of backlog.`, 'Backlog is future work. The margin is on this year\'s revenue.'), tr(`Interest is ${M(R([25, 35, 45]))}.`, 'Operating profit comes before interest.'), tr(`Its tax rate is ${R([20, 25])}%.`, 'Operating profit is before tax.')] };
});

// ---- statement effects ----
T('adg-adv', 'adg.stm', 4, () => {
  const x = rg(50, 900, 50), c = x * R([6, 7, 8]) / 10;
  return { lead: `The Pentagon pays ${low(dfc())} up front, before any work is done.`, facts: [`The payment is ${M(x)}. Look only at the day it arrives, and ignore tax on it.`],
    parts: [
      C('Change in net income?', 0, 'Getting paid and earning the money are two different things.', 'Revenue = work done so far', 'Ask how much work has been done.', ['No work yet, so no revenue.'], [[x, 'defrev', 'That books revenue on day one. No work has been done.'], [x - c, 'advprofit', 'That books the profit already. It gets earned as the work gets done.']]),
      C('Change in cash?', x, 'The check cleared.', 'Change in cash = advance received', `The government sent ${M(x)}.`, [`Cash up ${M(x)}.`], [[0, 'nocash', 'The money did arrive, even though it is not revenue yet.']]),
      C('Change in operating working capital?', -x, 'The government is funding the work, so the company needs less of its own money. The advance is a liability.', 'Change in working capital = change in operating assets - change in operating liabilities', `Customer advances, a liability, go up ${M(x)}.`, [`Liabilities up ${M(x)}, so working capital down ${M(x)}.`], [[x, 'advwc', 'That goes the wrong way. A bigger operating liability lowers working capital.'], [0, 'advwcnone', 'The advance is an operating liability, so working capital does change.']])],
    traps: [tr(`The work this payment covers will cost ${M(c)}.`, 'None of that has been spent yet.', [1, x - c, 'costearly2', 'That takes out costs that have not happened yet.']), tr(`The full contract is worth ${M(x * R([3, 4, 5]))}.`, 'The rest has not been paid or earned.'), tr(`It will take ${R([2, 3, 4])} years to finish.`, 'Timing matters later. The question is about the day the money arrives.')] };
});

T('adg-unb', 'adg.stm', 4, () => {
  const [t, b] = TX(), p = b * R([1, 2, 3]), c = rg(50, 500, 50), r = c + p, ni = p * (100 - t) / 100, k = ni - r;
  if (!okM(r) || !okM(k)) return;
  return { lead: `${gvc()} does a month of work but has not sent the bill.`, facts: [`The work is worth ${M(r)} of revenue.`, `It paid its people ${M(c)} in cash to do it.`, `${tt(t)} It pays the tax right away.`],
    parts: [
      C('Change in net income?', ni, 'The work is done, so it counts, bill or no bill.', 'Change in net income = (revenue - cost) x (1 - tax rate)', `Pre-tax profit is ${M(r)} minus ${M(c)}.`, [`${M(p)} x ${100 - t}% = up ${M(ni)}.`], [[-c * (100 - t) / 100, 'unbrev', 'That books only the cost. The revenue is earned when the work is done.'], [p, 'tax', pre], [0, 'cashbasis', 'The work is done, so the revenue counts, even without a bill.']]),
      C('Change in cash?', k, 'It paid its people and its taxes, and nobody has paid it yet.', 'Change in cash = net income - increase in unbilled receivables', `Net income is up ${M(ni)}, but none of the ${M(r)} has come in.`, [`Net income up ${M(ni)}, unbilled receivables up ${M(r)}.`, `Cash down ${M(k)}.`], [[ni, 'ar', 'That treats the work as paid. It has not even been billed.'], [-c, 'taxcash', 'That is only what it paid its people. It paid tax too.']]),
      C('Change in total assets?', ni, 'Cash went down, but it now holds a claim on the government.', 'Change in total assets = change in cash + change in unbilled receivables', `Cash is down ${M(k)}. The unbilled work is an asset.`, [`Cash down ${M(k)}, unbilled receivables up ${M(r)}.`, `Total assets up ${M(ni)}.`], [[k, 'onlycash', 'That is cash alone. The unbilled work is an asset too.'], [r, 'onlyar', 'That is the unbilled work alone. Cash went down.']])],
    traps: [tr(`The government usually pays ${R([30, 45, 60])} days after it gets a bill.`, 'That tells you when cash comes, not what happens today.'), tr(`It has ${M(rg(500, 2000, 100))} left to do on the contract.`, 'Work not done yet is backlog.'), ...bg().slice(0, 3)] };
});

T('adg-rd', 'adg.stm', 3, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4]), ni = -x * (100 - t) / 100, cf = R([20, 30, 60, 70, 90]);
  if (cf === x) return;
  return { lead: `${dfc()} pays for research on a new system with its own money, hoping to win a contract later.`, facts: [`It spends ${M(x)} in cash.`, `${tt(t)} Assume the spending is expensed and deductible now, and none of it is billed to the government.`],
    parts: [
      C('Change in net income?', ni, 'Research is an expense when it happens, even if it might pay off for years.', 'Change in net income = -research x (1 - tax rate)', `Take ${t}% tax off ${M(x)}.`, [`${M(x)} x ${100 - t}% = down ${M(ni)}.`], [[-x, 'tax', pre], [0, 'rdcap', 'That treats it like equipment. Research is expensed right away.']]),
      C('Change in cash?', ni, 'It was paid in cash, and it did lower the tax bill.', 'Change in cash = change in net income + non-cash charges', `Net income is down ${M(ni)}. Look for anything non-cash.`, [`Nothing to add back. Cash down ${M(ni)}.`], [[-x, 'taxcash', 'That forgets the tax saved.'], [x * t / 100, 'noncash', 'That adds the spending back as if it were non-cash. It was paid in cash.']])],
    traps: [tr(`It also did ${M(cf)} of research that the government fully paid for, at no profit.`, 'The government covered it, so revenue and cost cancel.', [0, -(x + cf) * (100 - t) / 100, 'rdcust', 'That adds the research the government paid for. Its revenue and cost cancel.']), tr(`The program could be worth ${M(rg(1000, 5000, 500))} if it wins.`, 'Winning later does not change today\'s expense.'), ...bg().slice(0, 3)] };
});

T('adg-lead', 'adg.stm', 3, () => {
  const iv = rg(100, 800, 50), pp = rg(50, 600, 50), ap = R([0, 20, 30, 40, 50, 60]), d = iv - pp - ap;
  if (d < 20 || pp === iv || ap === d || pp === ap || pp === d) return;
  return { lead: `${R(['An engine maker', 'A shipbuilder', 'A helicopter maker', 'A satellite builder'])} takes years to deliver, so it has to buy parts early.`, facts: [`It builds up ${M(iv)} of parts and half-finished work.`, `Its customer pays ${M(pp)} as the work moves along.`, ap ? `It still owes suppliers ${M(ap)} for some of the parts.` : 'It has paid its suppliers in full.', 'It books revenue only when it delivers, and nothing has been delivered yet.'],
    parts: [
      C('Change in operating working capital?', d, 'Parts tie up money. Customers and suppliers can cover part of it.', 'Change = increase in inventory - customer payments - increase in payables', `Start with ${M(iv)} tied up. The customer covers ${M(pp)}.`, [`${M(iv)} - ${M(pp)}${ap ? ` - ${M(ap)}` : ''} = up ${M(d)}.`], [[iv, 'leadpp', `That is only the parts. ${ap ? 'The customer and suppliers cover some of it.' : 'The customer covers some of it.'}`], [iv + pp - ap, 'leadsign', 'That adds the customer\'s payments. They are owed back in finished work, so they lower working capital.'], ap ? [iv - pp, 'leadap', 'That skips what it still owes suppliers.'] : null]),
      C('Change in net income?', 0, 'Revenue and its costs wait until the customer gets the product.', 'Revenue and cost of goods sold are booked at delivery', 'Ask what has been delivered so far.', ['No delivery, so no revenue and no cost of goods sold.'], [[pp, 'leadrev', 'That books the customer\'s payments as revenue. Nothing has been delivered.'], [-iv, 'invexp2', 'That expenses the parts. They stay on the balance sheet until delivery.']]),
      C('Effect of the working capital change on cash flow?', -d, 'Whatever working capital soaks up comes out of cash.', 'Cash effect = -(change in working capital)', `Working capital is up ${M(d)}.`, [`Cash down ${M(d)}.`], [[-iv, 'leadpp', 'That is the cost of all the parts. The customer and suppliers covered some of it.'], [0, 'wcnoeffect', 'It does matter. Money tied up in parts is money not in the bank.']])],
    traps: [tr(`The finished product will sell for ${M(iv * 3)}.`, 'The sale comes at delivery.'), tr(`Its backlog is ${M(rg(2000, 9000, 1000))}.`, 'Backlog is signed work. It does not tie up cash by itself.'), tr(`It plans to add ${N(R([200, 500, 800]))} workers.`, 'Hiring plans are not on the balance sheet.')] };
});

// ---- valuation and deals ----
T('adg-sotp', 'adg.val', 4, () => {
  const a = rg(50, 500, 50), b = rg(50, 400, 50), m = R([10, 11, 12, 13, 14]), n = R([16, 18, 20, 22, 24]), d = rg(200, 3000, 100), s = R([50, 100, 200]), ev = a * m + b * n, p = (ev - d) / s;
  if (a === b || !Number.isInteger(p) || p < 10 || p > 100) return;
  return { lead: 'An aerospace and defense company has two businesses that investors value very differently.', facts: [`Its defense business earns ${M(a)} of EBITDA. Similar ones trade at ${m}x.`, `Its aircraft spare parts business earns ${M(b)} of EBITDA. Similar ones trade at ${n}x.`, `Net debt is ${M(d)}.`, `It has ${N(s)}M diluted shares.`],
    parts: [
      L('What are the two businesses worth together?', 'M', ev, 'Spare parts get a richer multiple because planes need them for decades. Price each business on its own peers.', 'Total value = sum of (EBITDA x its own multiple)', `Defense is worth ${M(a)} x ${m}.`, [`${M(a * m)} + ${M(b * n)} = ${M(ev)}.`], [[(a + b) * m, 'sotplow', 'That uses the defense multiple for both.'], [(a + b) * n, 'sotphigh', 'That uses the spare parts multiple for both.'], [(a + b) * (m + n) / 2, 'sotpavg', 'That averages the multiples. The businesses are different sizes.']]),
      L('What is that per share?', '$', p, 'Lenders get paid first. Shareholders split what is left.', 'Price = (total value - net debt) / shares', `Take ${M(d)} off ${M(ev)}.`, [`${M(ev - d)} / ${N(s)}M = ${D(p)}.`], [[ev / s, 'bridgeskip', 'That skips the net debt.'], [(ev + d) / s, 'bridgeflip', 'That adds net debt. It comes off.']])],
    traps: [tr(`Its backlog is ${M(rg(3000, 9000, 1000))}.`, 'Backlog makes the EBITDA easier to trust. You do not add it to the value.'), tr(`The whole company trades at ${m + 1}x today.`, 'That is what you compare your answer with.', [0, (a + b) * (m + 1), 'sotpcur', 'That uses today\'s multiple for the whole company.']), tr(`It gets ${R([60, 70, 80])}% of its revenue from the government.`, 'It explains the defense multiple, which you already have.')] };
});

T('adg-cs', 'adg.val', 4, () => {
  const c = R([10, 15, 20, 25, 30]), x = R([.5, 1, 1.5]), px = R([20, 30, 40, 50, 60]), v = c + x * px, s = R([20, 50, 100, 200]), d = rg(200, 1500, 100), k = rg(100, 500, 100), ev = v * s + d - k, m = R([8, 9, 10, 11, 12, 14, 15, 16]), e = ev / m, dp = R([-10, 10, 4, -4]), v2 = c + x * (px + dp);
  if (![v, v2].every(Number.isInteger) || !okM(e) || !okM(v * s) || d === k || c === x * px) return;
  return { lead: `A space company buys ${R(['a satellite operator', 'a radar company', 'a rocket engine maker', 'an antenna maker'])} with a mix of cash and stock.`, facts: [`Each target share gets ${D(c)} in cash plus ${x === .5 ? 'half of a buyer share' : x === 1 ? 'one buyer share' : `${N(x)} buyer shares`}.`, `The buyer's stock is at ${D(px)}.`, `The target has ${N(s)}M shares, ${M(d)} of debt and ${M(k)} of cash.`, `The target earns ${M(e)} of EBITDA.`],
    parts: [
      L('Offer value per target share?', '$', v, 'Add up what lands in a target shareholder\'s pocket: cash plus a piece of the buyer.', 'Offer value = cash + exchange ratio x buyer\'s share price', `The stock piece is ${N(x)} x ${D(px)}.`, [`${D(c)} + ${D(x * px)} = ${D(v)}.`], [[x * px, 'mixcash', 'That leaves out the cash.'], [c, 'mixstock', 'That leaves out the stock.'], x !== 1 ? [c + px, 'exprice', 'That counts one full buyer share. Apply the ratio.'] : null]),
      L('What enterprise value is the buyer paying?', 'M', ev, 'The buyer pays the shareholders, takes on the debt, and gets the cash.', 'Purchase enterprise value = offer value x shares + debt - cash', `The shares cost ${D(v)} x ${N(s)}M.`, [`${M(v * s)} + ${M(d)} - ${M(k)} = ${M(ev)}.`], [[v * s, 'bridgeskip', 'That is only the shares. Add the debt and take off the cash.'], [v * s - d + k, 'brflip', 'That runs the bridge backward.']]),
      L('Multiple of EBITDA paid?', 'x', m, 'This is what everyone will compare the deal on.', 'Multiple = purchase enterprise value / EBITDA', `Divide ${M(ev)} by ${M(e)}.`, [`${M(ev)} / ${M(e)} = ${m}x.`], [[v * s / e, 'eqebitda', 'That uses only the price of the shares. EBITDA goes with the whole business.']]),
      L(`If the buyer's stock moves to ${D(px + dp)} before closing, what is the offer worth per share?`, '$', v2, 'The cash is locked. The number of shares is locked. Only the price of those shares moves.', 'New value = cash + exchange ratio x new share price', `Reprice only the stock piece at ${D(px + dp)}.`, [`${D(c)} + ${D(x * (px + dp))} = ${D(v2)}.`], [[v, 'exfixed', 'That is the value at signing. The stock piece moves with the buyer\'s price.'], x !== 1 ? [v + dp, 'mixmove', `That moves the offer by the full change in the stock. Each target share gets ${x < 1 ? 'only half of a buyer share, so it moves half as much' : `${N(x)} buyer shares, so it moves more`}.`] : null])],
    traps: [tr(`The target traded at ${D(v - R([5, 10]))} before the deal.`, 'It tells you the premium, which was not asked.'), tr(`The buyer has ${N(s * 4)}M shares.`, 'It matters for who owns what afterward.'), tr(`Regulators may take ${R([9, 12, 15])} months to approve it.`, 'The wait adds risk, but it does not change the math.')] };
});

T('adg-ipo', 'adg.val', 4, () => {
  const b = R([40, 50, 80, 100, 150]), n = R([10, 20, 25, 50]), s2 = R([5, 10, 15, 20]), px = R([10, 12, 15, 16, 18, 20, 24, 25, 30]), raise = n * px, d = raise + rg(100, 600, 50), mc = (b + n) * px;
  if (s2 === n || ![raise, d, mc, s2 * px].every(okM) || n > b) return;
  return { lead: `${R(['A drone maker', 'A satellite company', 'A military software company', 'A space parts maker'])} goes public. Ignore fees.`, facts: [`It has ${N(b)}M shares before the offering.`, `The company sells ${N(n)}M new shares.`, `Early investors sell ${N(s2)}M of their own shares.`, `Everything sells at ${D(px)}.`, `The company uses all the money it raises to pay down its ${M(d)} of debt. It has no cash.`],
    parts: [
      L('How much money does the company raise?', 'M', raise, 'Only new shares put money in the company. When an early investor sells, the investor gets paid.', 'Company proceeds = new shares x IPO price', `Count only the ${N(n)}M new shares.`, [`${N(n)}M x ${D(px)} = ${M(raise)}.`], [[(n + s2) * px, 'iposec', 'That counts the shares sold by early investors. That money goes to them.'], [s2 * px, 'iposwap', 'That is what the early investors get.']]),
      L('At the IPO price, what are all of its shares worth after the offering?', 'M', mc, 'New shares join the count. Old shares that changed hands were already in it.', 'Market value = (old shares + new shares) x price', `The share count is ${N(b)}M + ${N(n)}M.`, [`${N(b + n)}M x ${D(px)} = ${M(mc)}.`], [[(b + n + s2) * px, 'ipodouble', 'That counts the early investors\' shares twice. They were already in the original count.'], [b * px, 'iponew', 'That leaves out the new shares.']]),
      L('Enterprise value after the offering, at the IPO price?', 'M', mc + d - raise, 'Take what shareholders own, and add the debt that is still there.', 'Enterprise value = market value + remaining debt', `Debt left is ${M(d)} minus ${M(raise)}.`, [`${M(mc)} + ${M(d - raise)} = ${M(mc + d - raise)}.`], [[mc + d, 'ipodebt', 'That uses the old debt. The offering paid part of it off.'], [mc, 'bridgeskip', 'That skips the debt.']])],
    traps: [tr(`Investors wanted ${N(R([5, 8, 10]))} times as many shares as were sold.`, 'Strong demand helps the price. It does not change the number of shares.'), tr(`The stock closed at ${D(px + R([2, 3, 5]))} on its first day.`, 'These questions use the price the company sold at.'), tr(`Its early investors paid ${D(R([2, 3, 4, 5]))} a share years ago.`, 'What they paid does not matter now.')] };
});

T('adg-svc', 'adg.val', 3, () => {
  const e = rg(100, 500, 50), ev = e * R([10, 12]), ca = e * R([5, 10, 20]) / 100, cb = e * R([30, 40, 50, 60]) / 100, ma = ev / (e - ca), mb = ev / (e - cb);
  if (![ca, cb, ev].every(okM) || !Number.isInteger(mb * 2) || !Number.isInteger(((e - ca) / e) * 100) || mb > 40) return;
  const pa = (e - ca) / e * 100, pb = (e - cb) / e * 100;
  return { lead: 'A government services firm and a defense manufacturer look identical on EBITDA. The services firm sells people\'s time. The manufacturer runs factories.', facts: [`Each company earns ${M(e)} of EBITDA and has an enterprise value of ${M(ev)}.`, `The services firm spends ${M(ca)} a year on CapEx.`, `The manufacturer spends ${M(cb)} a year on CapEx.`],
    parts: [
      L('What percent of the services firm\'s EBITDA is left after CapEx?', '%', pa, 'A business that sells people\'s time does not need much equipment.', 'Cash conversion = (EBITDA - CapEx) / EBITDA', `Take ${M(ca)} off ${M(e)}.`, [`${M(e - ca)} / ${M(e)} = ${pc(pa)}.`], [[100 - pa, 'convflip', 'That is the share CapEx eats. Give what is left.']]),
      L('What percent of the manufacturer\'s EBITDA is left?', '%', pb, 'Factories eat cash that EBITDA never shows.', 'Cash conversion = (EBITDA - CapEx) / EBITDA', `Take ${M(cb)} off ${M(e)}.`, [`${M(e - cb)} / ${M(e)} = ${pc(pb)}.`], pb !== 50 ? [[100 - pb, 'convflip', 'That is the share CapEx eats. Give what is left.']] : []),
      L('What multiple of EBITDA after CapEx does the manufacturer trade at?', 'x', mb, 'The same EBITDA multiple can hide a much higher price for the cash you really get.', 'Multiple = enterprise value / (EBITDA - CapEx)', `Divide ${M(ev)} by ${M(e - cb)}.`, [`${M(ev)} / ${M(e - cb)} = ${X(mb)}.`], [[ev / e, 'svceb', 'That is the plain EBITDA multiple. Take CapEx off first.'], [ma, 'svcswap', 'That is the services firm.']])],
    traps: [tr(`The services firm has ${N(R([2000, 5000, 8000]))} employees.`, 'Headcount explains the business model, not the math.'), tr(`The manufacturer has ${M(rg(500, 2000, 100))} of PP&E.`, 'What matters is what it spends each year.'), tr(`The services firm has to rebid ${R([20, 30, 40])}% of its contracts next year.`, 'It is the main risk in that business, but it is not in these numbers.')] };
});

T('adg-port', 'adg.val', 3, () => {
  const e = rg(200, 1000, 50), l = R([3, 3.5, 4, 4.5, 5]), d = e * l, a = rg(50, 300, 50), k = R([8, 9, 10, 11, 12, 14]), pr = a * k, d1 = d - pr, e1 = e - a, l1 = d1 / e1;
  if (![d, pr, d1].every(okM) || d1 <= 0 || !Number.isInteger(l1 * 2) || l1 < .5 || a > e / 2 || l1 === l) return;
  return { lead: 'A defense company sells a business it does not need and uses all of the money to pay down debt. Ignore taxes.', facts: [`It has ${M(e)} of EBITDA and ${M(d)} of debt.`, `The business it is selling earns ${M(a)} of the company's EBITDA.`, `That business sells for ${k}x its EBITDA.`],
    parts: [
      L('How much debt is left?', 'M', d1, 'Work out what the sale brings in, then send all of it to the lenders.', 'Remaining debt = old debt - sale price', `The sale brings in ${M(a)} x ${k}.`, [`${M(d)} - ${M(pr)} = ${M(d1)}.`], [[d - a, 'portmult', 'That pays down one year of EBITDA. It sold for a multiple of that.'], [pr, 'portsale', 'That is the sale price.']]),
      L('Debt to EBITDA after the sale?', 'x', l1, 'Both numbers shrink. If the sale multiple is higher than debt to EBITDA, leverage goes down.', 'New leverage = remaining debt / remaining EBITDA', `EBITDA is now ${M(e)} minus ${M(a)}.`, [`${M(d1)} / ${M(e1)} = ${X(l1)}.`], [[d1 / e, 'portebitda', 'That still counts the EBITDA it sold.'], [l, 'portold', 'That is the old leverage.'], [d / e1, 'portdebt', 'That still counts the debt it paid off.']])],
    traps: [tr(`Years ago, it paid ${M(pr + R([-200, 100, 200]))} for the business it is selling.`, 'What it once paid does not affect the debt today.'), tr(`The business it sells has ${M(a * 6)} of revenue.`, 'It sold on EBITDA.'), tr(`Its lenders cap debt at ${X(l + 1)} EBITDA.`, 'It tells you how much room it has, not where it lands.')] };
});

// ---- aftermarket and build rates ----
T('adg-ship', 'adg.aft', 4, () => {
  const c = R([1, 2, 3, 4, 5]), m = R([5, 10, 20, 25, 30, 40, 50]), u = m * 12, rv = u * c, m2 = m + R([5, 10]), add = (m2 - m) * 12 * c, mg = R([10, 20, 25, 30]);
  if (![rv, add, u, add * mg / 100].every(okM) || m2 === m) return;
  return { lead: 'A supplier makes parts for a passenger jet. Every plane that gets built needs its parts.', facts: [`It sells ${M(c)} of parts for each plane.`, `The plane maker builds ${m} aircraft a month.`, `The plane maker plans to go to ${m2} aircraft a month.`],
    parts: [
      L('Yearly revenue at today\'s build rate?', 'M', rv, 'Parts sales follow planes built. Go from a month to a year first.', 'Revenue = parts per plane x planes per month x 12 months', `${m} aircraft a month is ${N(u)} aircraft a year.`, [`${N(u)} aircraft x ${M(c)} = ${M(rv)}.`], [[m * c, 'shipmonth', 'That is one month. The question asks for a year.']]),
      C('Change in yearly revenue at the higher build rate?', add, 'Only the extra planes bring in extra revenue.', 'Change = extra planes per month x 12 months x parts per plane', `The extra planes are ${m2} - ${m} = ${m2 - m} a month.`, [`${m2 - m} x 12 months x ${M(c)} = up ${M(add)}.`], [[rv + add, 'shiplevel', 'That is the new total. The question asks for the change.'], [(m2 - m) * c, 'shipmonth', 'That is one month. The question asks for a year.']])],
    traps: [tr(`Airlines are flying ${R([5, 10])}% more hours this year.`, 'Flying drives spare parts. Parts for new planes follow the build rate.'), tr(`The plane sells for ${M(R([100, 120, 150]))}.`, 'The supplier only gets paid for its own parts.'), tr(`The supplier's operating margin is ${mg}%.`, 'The question is about revenue.', [0, rv * mg / 100, 'shipmargin', 'That is profit. The question asks for revenue.'])] };
});

T('adg-razor', 'adg.aft', 3, () => {
  const l = R([2, 3, 4, 5, 6, 8, 10]), y = R([1, 2]), be = l / y, n = R([20, 25, 30]), q = R([10, 20, 50, 100]), tot = (y * n - l) * q;
  if (!Number.isInteger(be) || be < 2 || !okM(tot)) return;
  return { lead: 'A jet engine maker sells engines at a loss and makes it back on parts and repairs. Ignore the time value of money.', facts: [`It loses ${M(l)} on each engine.`, `Each engine then brings in ${M(y)} of profit a year from parts and repairs.`, `An engine flies for ${n} years.`],
    parts: [
      L('How many years until one engine breaks even?', 'yr', be, 'Think of razors. You sell the razor cheap and make the money on blades. The engine is the razor.', 'Years to break even = loss on the engine / yearly parts profit', `Divide ${M(l)} by ${M(y)}.`, [`${M(l)} / ${M(y)} = ${be} years.`]),
      L(`Lifetime profit on ${q} engines?`, 'M', tot, 'Work out one engine over its whole life, then multiply.', 'Lifetime profit = (yearly profit x years - loss) x engines', `One engine earns ${M(y)} x ${n} over its life, before the loss up front.`, [`One engine: ${M(y * n)} - ${M(l)} = ${M(y * n - l)}.`, `x ${q} = ${M(tot)}.`], [[y * n * q, 'razorloss', 'That forgets the loss on selling the engine.'], [y * n - l, 'razorone', 'That is one engine.'], [(y * n + l) * q, 'razorsign', 'That adds the loss. It comes off.']])],
    traps: [tr(`A new engine costs ${M(R([15, 20, 30]))} to build.`, 'You already have the loss on each sale.'), tr(`Its rival prices engines ${R([5, 10])}% higher.`, 'The rival\'s price does not change these numbers.'), tr(`Airlines pay their bills in ${R([60, 90])} days.`, 'Payment timing affects cash, not lifetime profit.')] };
});

T('adg-price', 'adg.aft', 3, () => {
  const r = rg(200, 2000, 100), p = R([2, 4, 5, 10]), up = r * p / 100, e = rg(100, 900, 50), m = R([10, 12, 14, 15, 16, 18, 20]), v = up * m;
  if (!okM(up) || !okM(v) || e > r * .6 || e < r * .25) return;
  return { lead: 'A company makes spare parts that nobody else makes, so airlines have to buy them.', facts: [`Spare parts revenue is ${M(r)}.`, `It raises prices ${p}% and sells the same number of parts. Costs do not change.`, `EBITDA was ${M(e)} before the increase.`, `It trades at ${m}x EBITDA.`],
    parts: [
      L('New EBITDA?', 'M', e + up, 'When price goes up and nothing else moves, every extra dollar is profit.', 'New EBITDA = old EBITDA + revenue x price increase', `The price increase brings in ${p}% of ${M(r)}.`, [`Extra revenue: ${M(up)}, all profit.`, `${M(e)} + ${M(up)} = ${M(e + up)}.`], [[e * (100 + p) / 100, 'priceeb', 'That grows EBITDA by the same percent as the price. All of the extra revenue is profit, which is much more.']]),
      C('Change in enterprise value at the same multiple?', v, 'A small price increase gets multiplied twice: once into profit, and again by the multiple.', 'Change in value = change in EBITDA x multiple', `EBITDA is up ${M(up)}.`, [`${M(up)} x ${m} = up ${M(v)}.`], [[up, 'pricenomult', 'That is the change in EBITDA. The market pays a multiple of it.'], [(e + up) * m, 'pricelevel', 'That is the new total value. The question asks for the change.']])],
    traps: [tr(`It also has ${M(rg(100, 500, 50))} of revenue from parts for new planes, with no price change.`, 'Those prices did not change.'), tr(`Inflation is ${R([2, 3])}%.`, 'You were told its costs do not change.'), tr(`Net debt is ${M(rg(300, 1200, 100))}.`, 'Debt does not change enterprise value.')] };
});

T('adg-amix', 'adg.aft', 3, () => {
  const a = rg(200, 2000, 100), b = rg(100, 1500, 100), m = R([10, 15]), n = R([30, 40, 50]), ea = a * m / 100, eb = b * n / 100, e = ea + eb, sh = eb / e * 100, mg = e / (a + b) * 100;
  if (![ea, eb, e, a + b].every(okM) || !Number.isInteger(sh) || a === b || sh === 50 || sh > 35 && sh % 5) return;
  return { lead: 'A company sells parts for new planes and spare parts for planes already flying.', facts: [`Parts for new planes bring in ${M(a)} at a ${m}% EBITDA margin.`, `Spare parts bring in ${M(b)} at a ${n}% EBITDA margin.`],
    parts: [
      L('Total EBITDA?', 'M', e, 'Spare parts earn a much better margin, so work out each piece on its own.', 'EBITDA = sum of (revenue x margin)', `New planes: ${m}% of ${M(a)}.`, [`${M(ea)} + ${M(eb)} = ${M(e)}.`], [[(a + b) * (m + n) / 200, 'mixavg', 'That averages the margins. The two pieces are different sizes.'], [a * n / 100 + b * m / 100, 'mixswap', 'That has the margins swapped.']]),
      L('What percent of EBITDA comes from spare parts?', '%', sh, 'The share of profit can look very different from the share of sales. That is why the mix matters so much for the multiple.', 'Share = spare parts EBITDA / total EBITDA', `Divide ${M(eb)} by ${M(e)}.`, [`${M(eb)} / ${M(e)} = ${sh}%.`], [[b / (a + b) * 100, 'mixrev', 'That is the share of revenue. The question asks about EBITDA.'], [100 - sh, 'mixflip', 'That is the share from new planes.']])],
    traps: [tr(`Airlines keep planes for about ${R([20, 25])} years.`, 'It is why spare parts are steady, but it is not in the math.'), tr(`CapEx is ${M(R([25, 35, 45]))}.`, 'EBITDA is before CapEx.'), tr(`Its backlog for new planes is ${M(rg(2000, 9000, 1000))}.`, 'Backlog is future work.')] };
});

T('adg-hours', 'adg.aft', 2, () => {
  const f = R([100, 200, 400, 500]), h = R([1000, 2000, 3000]), c = R([100, 200, 500]), rv = f * h * c / 1e6, g = R([10, 20]), add = rv * g / 100;
  if (!okM(rv) || !okM(add) || rv < 20) return;
  return { lead: 'A company gets paid by the hour to keep an airline\'s engines running.', facts: [`It covers ${N(f)} engines.`, `Each engine flies ${N(h)} hours a year.`, `It charges ${D(c)} for every hour flown.`, `Flying is expected to grow ${g}% next year.`],
    parts: [
      L('Revenue this year?', 'M', rv, 'The meter runs only when the planes fly.', 'Revenue = engines x hours per engine x price per hour', `One engine brings in ${N(h)} x ${D(c)} a year.`, [`${N(f)} engines x ${N(h)} hours x ${D(c)} = ${M(rv)}.`]),
      C('Change in revenue next year?', add, 'If the price stays the same, revenue grows as fast as flying does.', 'Change = revenue x growth in hours', `Take ${g}% of ${M(rv)}.`, [`${M(rv)} x ${g}% = up ${M(add)}.`], [[rv + add, 'shiplevel', 'That is the new total. The question asks for the change.']])],
    traps: [tr(`The plane maker is building ${R([5, 10])}% fewer planes.`, 'This revenue follows flying, not new planes.'), tr(`Jet fuel is up ${R([10, 15, 20])}%.`, 'The airline pays for fuel.'), tr(`Its contracts run for ${R([10, 15])} years.`, 'The length makes it steady, but it does not change this year.')] };
});

T('adg-fcfc', 'adg.val', 3, () => {
  const ni = rg(100, 1000, 50), da = rg(50, 400, 10), cx = rg(50, 400, 10), wc = R([-1, 1]) * rg(20, 300, 10), f = ni + da - cx - wc, k = f / ni * 100;
  if (da === cx || !okM(f) || f <= 0 || !Number.isInteger(k) || k % 5 || k === 100 || k < 50 || k > 150) return;
  return { lead: `How much of the profit at ${low(dfc())} turned into cash this year?`, facts: [`Net income is ${M(ni)}.`, ...mix([`D&A is ${M(da)}.`, `CapEx is ${M(cx)}.`, wc > 0 ? `Working capital went up ${M(wc)} as it built parts ahead of delivery.` : `Working capital went down ${M(wc)} because the government paid early.`])],
    parts: [
      L('Free cash flow?', 'M', f, 'Start with profit, put back what was not cash, and take out what profit does not show.', 'Free cash flow = net income + D&A - CapEx - increase in working capital', `Add ${M(da)} of D&A to ${M(ni)}.`, [`${M(ni)} + ${M(da)} - ${M(cx)} ${wc > 0 ? '-' : '+'} ${M(wc)} = ${M(f)}.`], [[f + 2 * wc, 'wcsign', wc > 0 ? 'That has working capital backward. When it goes up, cash goes down.' : 'That has working capital backward. When it goes down, cash goes up.'], [f - da, 'addback', 'That leaves out D&A, which is not cash.'], [f + cx, 'capexskip', 'That leaves out CapEx.'], [f + wc, 'wcskip', 'That leaves out working capital.']]),
      L('Free cash flow as a percent of net income?', '%', k, 'Defense companies often quote this. At 100%, every dollar of profit showed up in the bank.', 'Cash conversion = free cash flow / net income', `Divide ${M(f)} by ${M(ni)}.`, [`${M(f)} / ${M(ni)} = ${k}%.`], [[ni / f * 100, 'fcfflip', 'That is upside down. Put free cash flow on top.']])],
    traps: [tr(`It paid ${M(R([35, 45, 55, 65]))} of dividends.`, 'Dividends come out of free cash flow. They are not part of it.'), tr(`Its backlog is ${M(rg(2000, 9000, 1000))}.`, 'Backlog is future work, not cash.'), tr(`It borrowed ${M(R([100, 200, 300]))} during the year.`, 'Borrowing is financing. It is not part of free cash flow.')] };
});

T('adg-org', 'adg.val', 3, () => {
  const r0 = rg(200, 2000, 100), g = R([5, 10, 15, 20, 25]), aq = R([5, 10, 15, 20, 25]), o = r0 * g / 100, a = r0 * aq / 100, r1 = r0 + o + a;
  if (![o, a, r1].every(okM) || o === a) return;
  return { lead: `${gvc()} says it is growing fast, but it also bought a competitor.`, facts: [`Revenue went from ${M(r0)} to ${M(r1)}.`, `The business it bought added ${M(a)} of this year's revenue.`],
    parts: [
      L('Total revenue growth, in percent?', '%', g + aq, 'Start with the headline number.', 'Growth = (new revenue - old revenue) / old revenue', `Revenue grew by ${M(r1)} minus ${M(r0)}.`, [`${M(o + a)} / ${M(r0)} = ${g + aq}%.`], [(o + a) / r1 * 100 === g ? null : [(o + a) / r1 * 100, 'orgbase', 'That divides by the new revenue. Divide by the old.']]),
      L('Organic growth, in percent?', '%', g, 'Buying revenue is not the same as winning it. Take out what came with the deal.', 'Organic growth = (new revenue - acquired revenue - old revenue) / old revenue', `Without the deal, revenue would be ${M(r1)} minus ${M(a)}.`, [`${M(r1 - a)} - ${M(r0)} = ${M(o)}.`, `${M(o)} / ${M(r0)} = ${g}%.`], [[g + aq, 'orgtotal', 'That still counts the revenue it bought.'], [aq, 'orgacq', 'That is the part it bought.']])],
    traps: [tr(`It paid ${M(a * 2)} for the business it bought.`, 'The price does not change where the growth came from.'), tr(`Its EBITDA margin is ${R([8, 10, 12])}%.`, 'The question is about revenue.'), tr(`Its book-to-bill was ${X(R([1, 1.5]))}.`, 'It hints at next year\'s growth, not last year\'s.')] };
});
