// ==================== MERGER MATH ====================
const PAIR = () => R([['A snack company', 'a smaller rival'], ['A software company', 'a competitor'], ['A bank software firm', 'a payments startup'], ['A tool maker', 'one of its suppliers'], ['A hotel operator', 'a resort chain'], ['A beverage company', 'an energy drink brand'], ['A drug distributor', 'a regional rival'], ['A trucking company', 'a warehouse operator'], ['A media company', 'a podcast network']]);
const accw = (e1, e0) => `${D(e1)} against ${D(e0)}: ${e1 > e0 ? 'up' : 'down'} ${pc((e1 / e0 - 1) * 100)}.`;
const ACCQ = 'How accretive or dilutive is it, in percent?';
const accp = (e1, e0, miss = []) => C(ACCQ, (e1 / e0 - 1) * 100, 'Did each of the buyer\'s old shareholders end up with more earnings per share or less?', 'Accretion = new EPS / old EPS - 1', `Compare ${D(e1)} with the old ${D(e0)}.`, [accw(e1, e0)], [[(e1 - e0) / e1 * 100, 'accbase', 'That divides by the new EPS. Compare with the old one.'], ...miss], { u: '%', ...AD });

T('mrg-stk', 'mrg.eps', 5, () => {
  const s = R([20, 40, 50, 80, 100, 200]), e0 = R([2, 4, 5, 10]), e1 = R([1, 2, 3, 4, 5, 6, 8, 9, 11, 12]), pe = R([10, 12, 15, 20, 25]), px = e0 * pe, n = R([5, 10, 20, 25, 40, 50, 100]), a = s * e0, b = e1 * (s + n) - a, pr = n * px, bp = pr / b, ch = (e1 / e0 - 1) * 100;
  if (n > s || b < 10 || b > a || !Number.isInteger(ch) || ch === 0 || Math.abs(ch) > 50 || bp < 5 || bp > 40 || !okM(a) || !okM(b) || !okM(pr)) return;
  const [x, y] = PAIR();
  return { lead: `${x} buys ${y}, paying entirely with its own stock.`, facts: [`The buyer has ${N(s)}M shares at ${D(px)} each.`, `The buyer earns ${M(a)}.`, `It pays ${M(pr)} for the target.`, `The target earns ${M(b)}. Ignore synergies.`],
    parts: [
      L('How many new shares does it issue, in millions?', 'sh', n, 'The buyer hands over stock worth the price. Its own share price tells you how many shares that takes.', 'New shares = purchase price / buyer\'s share price', `Divide ${M(pr)} by ${D(px)}.`, [`${M(pr)} / ${D(px)} = ${N(n)}M.`]),
      L('New earnings per share?', '$', e1, 'Add up everything both companies earn, then split it across everyone who now owns the buyer.', 'New EPS = (buyer\'s income + target\'s income) / (old shares + new shares)', `Combined income is ${M(a)} + ${M(b)}.`, [`${M(a + b)} / ${N(s + n)}M shares = ${D(e1)}.`], [[(a + b) / s, 'newshares', 'That leaves out the new shares.'], [a / (s + n), 'targetni', 'That leaves out what the target earns.'], [e0, 'epsold', 'That is the old EPS.']]),
      accp(e1, e0)],
    traps: [tr(`The target has ${N(R([15, 30, 60, 70]))}M shares of its own.`, 'The target\'s shares go away. Only the buyer\'s shares matter after the deal.'), tr(`The target has ${M(b * R([2, 2.5, 3]))} of EBITDA.`, 'EPS uses net income.'), tr(`The buyer has ${M(rg(100, 500, 50))} of cash.`, 'It is paying with stock, so the cash stays put.'), tr(`The target was worth ${M(pr - R([50, 100]))} before the offer.`, 'New shares depend on what the buyer pays, not the old value.')] };
});

T('mrg-debt', 'mrg.eps', 5, () => {
  const t = R([25, 25, 20]), s = R([20, 50, 100, 200]), e0 = R([2, 3, 4, 5, 10]), a = s * e0, d = R([-1, 1]), n = rg(20, 200, 10), i = R([5, 8, 10]), pr = rg(200, 2000, 100), int = pr * i / 100, c = int * (100 - t) / 100, cn = a + n - c, e1 = cn / s, ch = (e1 / e0 - 1) * 100;
  if (!Number.isInteger(e1) || e1 === e0 || !Number.isInteger(ch) || Math.abs(ch) > 50 || !okM(c) || !okM(int) || pr / n > 35 || pr / n < 5 || pr > a * 25 || cn <= 0) return;
  const [x, y] = PAIR();
  return { lead: `${x} buys ${y}, borrowing the whole price.`, facts: [`The buyer earns ${M(a)} and has ${N(s)}M shares.`, `The price is ${M(pr)}, borrowed at ${i}%.`, `The target earns ${M(n)}.`, `${tt(t)} Ignore synergies.`],
    parts: [
      L('Combined net income?', 'M', cn, 'You gain what the target earns, and you lose the interest, after its tax break.', 'Combined income = buyer + target - new interest x (1 - tax rate)', `Interest is ${i}% of ${M(pr)}, before the tax break.`, [`Interest ${M(int)}, after tax ${M(c)}.`, `${M(a)} + ${M(n)} - ${M(c)} = ${M(cn)}.`], [[a + n - int, 'inttax', 'That skips the tax saved on the interest.'], [a + n, 'intskip', 'That leaves out the interest on the new debt.'], [a - c, 'targetni', 'That leaves out what the target earns.']]),
      L('New earnings per share?', '$', e1, 'Nobody got new shares, so the share count does not move.', 'New EPS = combined income / buyer\'s shares', `Divide ${M(cn)} by ${N(s)}M.`, [`${M(cn)} / ${N(s)}M = ${D(e1)}.`], [[e0, 'epsold', 'That is the old EPS.']]),
      accp(e1, e0)],
    traps: [tr(`The buyer trades at ${R([12, 15, 18, 20])}x earnings.`, 'Its P/E only matters when it pays with stock.'), tr(`The target has ${N(R([10, 25, 40]))}M shares.`, 'The target\'s shares go away.'), tr(`The loan comes due in ${R([5, 7, 10])} years.`, 'The due date does not change this year\'s interest.'), tr(`The target has ${M(n * R([5, 10]))} of revenue.`, 'EPS uses net income.')] };
});

T('mrg-cash', 'mrg.eps', 3, () => {
  const t = R([25, 20]), s = R([20, 50, 100, 200]), e0 = R([2, 4, 5, 10]), a = s * e0, n = rg(20, 200, 10), i = R([2, 4, 5]), pr = rg(200, 2000, 100), int = pr * i / 100, c = int * (100 - t) / 100, cn = a + n - c, e1 = cn / s, ch = (e1 / e0 - 1) * 100;
  if (pr > a * 12 || !Number.isInteger(e1) || e1 === e0 || !Number.isInteger(ch) || Math.abs(ch) > 50 || !okM(c) || !okM(int) || pr / n > 35 || pr / n < 6) return;
  const [x, y] = PAIR(), kd = i + R([3, 4, 5]);
  return { lead: `${x} buys ${y} with money it already has in the bank.`, facts: [`The buyer earns ${M(a)} and has ${N(s)}M shares.`, `The price is ${M(pr)}.`, `That money was earning ${i}%.`, `The target earns ${M(n)}.`, `${tt(t)} Ignore synergies.`],
    parts: [
      L('After-tax income it gives up on the cash?', 'M', c, 'Cash is not free. It was earning something, and that income is gone.', 'Lost income = cash used x interest rate x (1 - tax rate)', `The cash was earning ${i}% of ${M(pr)} before tax.`, [`${M(pr)} x ${i}% = ${M(int)}.`, `After ${t}% tax: ${M(c)}.`], [[int, 'inttax', 'That is before tax. It was paying tax on that interest.'], [int * t / 100, 'taxpiece', 'That is the tax. Keep the other part.']]),
      L('New earnings per share?', '$', e1, 'Add the target\'s earnings, take off the lost interest, and keep the same share count.', 'New EPS = (buyer + target - lost interest after tax) / buyer\'s shares', `Combined income is ${M(a)} + ${M(n)} - ${M(c)}.`, [`${M(cn)} / ${N(s)}M = ${D(e1)}.`], [[(a + n) / s, 'cashfree', 'That treats the cash as free. It was earning interest.'], [e0, 'epsold', 'That is the old EPS.']]),
      accp(e1, e0)],
    traps: [tr(`A bank offered to lend the money at ${kd}%.`, 'It used its own cash, so the loan rate does not matter.', [0, pr * kd / 100 * (100 - t) / 100, 'loanrate', 'That uses the loan rate. It paid with its own cash.']), tr(`The buyer trades at ${R([12, 15, 18, 20])}x earnings.`, 'Its P/E only matters when it pays with stock.'), tr(`The target has ${M(n * R([5, 10]))} of revenue.`, 'EPS uses net income.')] };
});

T('mrg-mix', 'mrg.eps', 2, () => {
  const t = 25, s = R([40, 50, 80, 90, 100]), e0 = R([2, 4, 5, 10]), pe = R([10, 12, 15, 20]), px = e0 * pe, n = R([10, 20, 50]), hs = n * px, pr = hs * 2, i = R([4, 5, 8, 10]), int = hs * i / 100, c = int * .75, a = s * e0, e1 = R([2, 3, 4, 5, 6, 8, 9, 11, 12]), b = e1 * (s + n) - a + c, ch = (e1 / e0 - 1) * 100;
  if (n > s || !okM(c) || !okM(int) || !okM(b) || !okM(pr) || !okM(hs) || b < 20 || b > a * 1.2 || pr / b < 6 || pr / b > 35 || !Number.isInteger(ch) || !ch || Math.abs(ch) > 50 || e0 * s < 100) return;
  const [x, y] = PAIR();
  return { lead: `${x} buys ${y}, paying half in stock and half with new debt.`, facts: [`The buyer has ${N(s)}M shares at ${D(px)} and earns ${M(a)}.`, `The price is ${M(pr)}.`, `The debt costs ${i}%.`, `The target earns ${M(b)}.`, `${tt(t)} Ignore synergies.`],
    parts: [
      L('How many new shares does it issue, in millions?', 'sh', n, 'Only the stock half needs new shares.', 'New shares = stock part of the price / buyer\'s share price', `Half of ${M(pr)} is paid in stock.`, [`${M(hs)} / ${D(px)} = ${N(n)}M.`], [[pr / px, 'mixfull', 'That pays the whole price in stock. Only half is stock.']]),
      L('Combined net income?', 'M', a + b - c, 'Only the debt half costs interest.', 'Combined income = buyer + target - interest x (1 - tax rate)', `Interest is ${i}% of the borrowed ${M(hs)}.`, [`Interest ${M(int)}, after tax ${M(c)}.`, `${M(a)} + ${M(b)} - ${M(c)} = ${M(a + b - c)}.`], [[a + b - int, 'inttax', 'That skips the tax saved on the interest.'], [a + b - 2 * c, 'mixfull', 'That charges interest on the whole price. Only half is borrowed.'], [a + b, 'intskip', 'That leaves out the interest.']]),
      L('New earnings per share?', '$', e1, 'New income on top, and every share that exists after the deal underneath.', 'New EPS = combined income / (old shares + new shares)', `Total shares are ${N(s)}M + ${N(n)}M.`, [`${M(a + b - c)} / ${N(s + n)}M = ${D(e1)}.`], [[(a + b - c) / s, 'newshares', 'That leaves out the new shares.'], [e0, 'epsold', 'That is the old EPS.']])],
    traps: [tr(`The target has ${M(R([200, 250, 350, 450]))} of assets.`, 'Its assets do not change EPS.'), tr(`The buyer has ${M(R([50, 100, 150]))} of cash it is not using.`, 'It stays in the bank.'), tr(`The target grew ${R([5, 10, 15])}% last year.`, 'This is about earnings today.')] };
});

T('mrg-stksyn', 'mrg.eps', 3, () => {
  const t = R([25, 20]), s = R([20, 40, 50, 80, 100]), e0 = R([2, 4, 5, 10]), e1 = R([3, 5, 6, 8, 11, 12]), pe = R([10, 12, 15, 20]), px = e0 * pe, n = R([5, 10, 20, 25, 50]), a = s * e0, sy = (t === 25 ? 40 : 50) * R([1, 2, 3]), sa = sy * (100 - t) / 100, b = e1 * (s + n) - a - sa, pr = n * px, ch = (e1 / e0 - 1) * 100;
  if (n > s || b < 10 || b > a || !okM(b) || !okM(pr) || !okM(a) || !Number.isInteger(ch) || ch <= 0 || ch > 50 || sa > a || pr / b > 40 || pr / b < 5) return;
  const [x, y] = PAIR();
  return { lead: `${x} buys ${y} with stock and expects to cut overlapping costs.`, facts: [`The buyer has ${N(s)}M shares and earns ${M(a)}.`, `It issues ${N(n)}M new shares to pay for the target.`, `The target earns ${M(b)}.`, `Cost savings will be ${M(sy)} a year before tax.`, tt(t)],
    parts: [
      L('Combined net income, savings included?', 'M', a + b + sa, 'Savings are extra profit, and extra profit gets taxed.', 'Combined income = buyer + target + savings x (1 - tax rate)', `Take ${t}% tax off the ${M(sy)} of savings.`, [`Savings after tax: ${M(sa)}.`, `${M(a)} + ${M(b)} + ${M(sa)} = ${M(a + b + sa)}.`], [[a + b + sy, 'syntax', 'That adds the savings before tax.'], [a + b, 'synskip', 'That leaves out the savings.']]),
      L('New earnings per share?', '$', e1, 'Split the combined income across every share after the deal.', 'New EPS = combined income / (old shares + new shares)', `Total shares are ${N(s)}M + ${N(n)}M.`, [`${M(a + b + sa)} / ${N(s + n)}M = ${D(e1)}.`], [[(a + b + sa) / s, 'newshares', 'That leaves out the new shares.'], [e0, 'epsold', 'That is the old EPS.']]),
      accp(e1, e0)],
    traps: [tr(`The buyer's stock is at ${D(px)}.`, 'You already know how many shares it issues.'), tr(`They also hope to sell more to each other's customers, but put no number on it.`, 'A hope with no number is not in the math.'), tr(`The target has ${M(b * R([5, 10]))} of revenue.`, 'EPS uses net income.')] };
});

// ---- quick yield tests ----
const PEY = [[4, 25], [5, 20], [10, 10], [20, 5], [25, 4]];
T('mrg-pe', 'mrg.yld', 5, () => {
  const [pb, yb] = R(PEY.slice(1)), [pt, yt] = R(PEY), n = rg(20, 200, 10);
  if (pb === pt) return;
  const [x, y] = PAIR();
  return { lead: `${x} buys ${y}, paying entirely with stock.`, facts: [`The buyer trades at ${pb}x earnings.`, `It pays ${pt}x the target's earnings.`],
    parts: [
      L('What earnings yield does the buyer give up by paying in stock, as a percent?', '%', yb, 'Every dollar of its stock carries a slice of its own earnings. That slice is what it gives away.', 'Cost of stock = 1 / buyer\'s P/E', `Turn ${pb}x upside down.`, [`1 / ${pb} = ${yb}%.`], [[yt, 'peswap', 'That is the target\'s number. The cost comes from the buyer\'s own multiple.'], [pb, 'pepct', 'That is the multiple itself. Turn it upside down.']]),
      L('What does it earn on the price it pays, as a percent?', '%', yt, 'For every dollar it spends, how much profit does it get back each year?', 'Yield = 1 / purchase P/E', `Turn ${pt}x upside down.`, [`1 / ${pt} = ${yt}%.`, yt > yb ? `It gives up ${yb}% to get ${yt}%, so the deal adds to EPS.` : `It gives up ${yb}% to get ${yt}%, so the deal cuts EPS.`], [[yb, 'peswap2', 'That is the buyer\'s cost. This one comes from what it pays for the target.'], [pt, 'pepct', 'That is the multiple itself. Turn it upside down.']])],
    traps: [tr(`The buyer could borrow at ${R([6, 7, 8, 9])}%.`, 'It is paying with stock, so the loan rate does not matter.'), tr(`The target earns ${M(n)}.`, 'The size does not matter for this test, only the multiples.'), tr(`The target traded at ${pt - R([1, 2])}x before the offer.`, 'What counts is the multiple the buyer pays.')] };
});

T('mrg-costs', 'mrg.yld', 4, () => {
  const t = R([25, 20]), kd = R(t === 25 ? [4, 8, 12] : [5, 10]), kc = R(t === 25 ? [4] : [5]), ad = kd * (100 - t) / 100, y = R([4, 5, 7, 8, 9, 10, 12]), pr = rg(200, 2000, 100), n = pr * y / 100;
  if (!okM(n) || y === ad || y === kd) return;
  const [x, w] = PAIR();
  return { lead: `${x} wants to buy ${w} entirely with borrowed money. Will it help EPS?`, facts: [`The price is ${M(pr)}.`, `The target earns ${M(n)}.`, `The debt costs ${kd}%.`, tt(t)],
    parts: [
      L('What does it earn on the price, as a percent?', '%', y, 'Think of the target as an investment. What does it pay you each year on what you put in?', 'Yield = target\'s net income / purchase price', `Divide ${M(n)} by ${M(pr)}.`, [`${M(n)} / ${M(pr)} = ${y}%.`], [[pr / n, 'yieldflip', 'That is the P/E. Turn it upside down.']]),
      L('What does the debt cost after tax, as a percent?', '%', ad, 'Interest lowers the tax bill, so part of it comes back.', 'After-tax cost of debt = interest rate x (1 - tax rate)', `Take ${t}% off ${kd}%.`, [`${kd}% x ${100 - t}% = ${ad}%.`, y > ad ? `It earns ${y}% and pays ${ad}%, so the deal adds to EPS.` : `It earns ${y}% and pays ${ad}%, so the deal cuts EPS.`], [[kd, 'kdtax', 'That is before the tax saving.'], [kd * t / 100, 'taxpiece', 'That is the tax saved. The cost is the other part.']])],
    traps: [tr(`The buyer trades at ${R([12, 15, 18, 20, 25])}x earnings.`, 'Its P/E only matters when it pays with stock.'), tr(`Its cash earns ${R([1, 2, 3])}%.`, 'It is borrowing, not using its cash.'), tr(`The target has ${M(rg(100, 700, 100))} of book value.`, 'The yield uses the price paid.')] };
});

T('mrg-wtd', 'mrg.yld', 3, () => {
  const t = R([25, 20]), [pb, ys] = R([[4, 25], [5, 20], [10, 10], [20, 5]]), kd = R(t === 25 ? [4, 8, 12] : [5, 10]), kc = R(t === 25 ? [4] : [5]), ad = kd * (100 - t) / 100, ac = kc * (100 - t) / 100, w = R([[50, 50, 0], [50, 0, 50], [40, 60, 0], [60, 40, 0], [20, 80, 0], [0, 50, 50], [50, 25, 25], [40, 40, 20], [20, 40, 40], [80, 20, 0]]), p = [w[0] * ys / 100, w[1] * ad / 100, w[2] * ac / 100], k = p[0] + p[1] + p[2], [pt, yt] = R(PEY);
  if (!p.every(Number.isInteger) || k === yt || !Number.isInteger(k)) return;
  const [x, y] = PAIR(), nm = [['stock', ys], ['debt', ad], ['cash', ac]].map((z, i) => [...z, w[i], p[i]]).filter(z => z[2]);
  return { lead: `${x} pays for ${y} with a mix: ${nm.map(z => `${z[2]}% ${z[0]}`).join(', ')}.`, facts: [`It pays ${pt}x the target's earnings.`, ...(w[0] ? [`The buyer trades at ${pb}x earnings.`] : []), ...(w[1] ? [`New debt costs ${kd}%.`] : []), ...(w[2] ? [`Its cash earns ${kc}%.`] : []), tt(t)],
    parts: [
      L('What does the whole mix cost, as a percent after tax?', '%', k, 'Each way of paying has its own cost. Weight each one by how much of it you use.', 'Weighted cost = stock share x (1 / buyer\'s P/E) + (debt share x debt rate + cash share x cash rate) x (1 - tax rate)', `Get each cost first. ${w[0] ? `Stock costs 1 / ${pb} = ${ys}%.` : `Debt costs ${kd}% x ${100 - t}% = ${ad}%.`}`, [nm.map(z => `${cap(z[0])}: ${z[2]}% x ${z[1]}% = ${z[3]}%`).join('. ') + '.', `Total: ${k}%.`], [[p[0] + (w[1] * kd + w[2] * kc) / 100, 'kdtax', 'That uses the debt and cash rates before tax. Take the tax off first.'], [nm.reduce((q, z) => q + z[1], 0) / nm.length, 'waccavg', 'That is a simple average. Weight each piece by its share.']]),
      L('What does it earn on the price, as a percent?', '%', yt, 'Think of the price as an investment. How much profit does each dollar buy?', 'Yield = 1 / purchase P/E', `Turn ${pt}x upside down.`, [`1 / ${pt} = ${yt}%.`, yt > k ? `${yt}% beats ${k}%, so the deal adds to EPS.` : `${yt}% is below ${k}%, so the deal cuts EPS.`], [[pt, 'pepct', 'That is the multiple itself. Turn it upside down.']])],
    traps: [tr(`The target grew ${R([5, 10, 15])}% last year.`, 'The test compares today\'s cost with today\'s earnings.'), tr(`The buyer is ${R([5, 8, 10])} times bigger than the target.`, 'Size changes how much EPS moves, not which way.'), tr(`The target trades at ${R([4, 5, 6])}x EBITDA.`, 'EPS uses net income, not EBITDA.')] };
});

T('mrg-be', 'mrg.yld', 3, () => {
  const t = R([25, 25, 20, 40]), y = R([3, 4, 6, 8, 9, 12]), i = y * 100 / (100 - t), pr = rg(200, 2000, 100), n = pr * y / 100;
  if (!Number.isInteger(i) || !okM(n)) return;
  const [x, w] = PAIR();
  return { lead: `${x} is borrowing the full price of ${w}. How high can the interest rate go before the deal starts to hurt EPS?`, facts: [`The price is ${M(pr)}.`, `The target earns ${M(n)}.`, tt(t)],
    parts: [
      L('What does it earn on the price, as a percent?', '%', y, 'Treat the target as an investment and ask what it pays you each year.', 'Yield = target\'s net income / purchase price', `Divide ${M(n)} by ${M(pr)}.`, [`${M(n)} / ${M(pr)} = ${y}%.`], [[pr / n, 'yieldflip', 'That is the P/E. Turn it upside down.']]),
      L('What interest rate breaks even?', '%', i, 'The rate can be higher than the yield, because interest gets a tax break.', 'Breakeven rate = yield / (1 - tax rate)', `The after-tax cost has to equal ${y}%, and that is ${100 - t}% of the rate.`, [`${y}% / ${100 - t}% = ${i}%.`], [[y, 'betax', 'That is the after-tax cost. The rate before tax can be higher.'], [y * (100 - t) / 100, 'betaxflip', 'That multiplies by one minus the tax rate. Divide, because you are going from after tax to before tax.']])],
    traps: [tr(`The buyer trades at ${R([12, 15, 18, 20, 25])}x earnings.`, 'With all debt, its own P/E does not matter.'), tr(`The target has ${M(rg(200, 900, 100))} of revenue.`, 'The yield is on earnings.'), tr(`Its last loan was at ${i + R([-2, -1, 1])}%.`, 'The old rate does not set the breakeven.')] };
});

T('mrg-max', 'mrg.yld', 3, () => {
  const pe = R([8, 10, 12, 15, 20]), n = rg(20, 200, 10), t = R([25, 20]), sy = (t === 25 ? 40 : 50) * R([1, 2, 3]), sa = sy * (100 - t) / 100, s = R([10, 20, 25, 40, 50]), mx = pe * n, mx2 = pe * (n + sa);
  if (!okM(mx) || !okM(mx2)) return;
  const [x, y] = PAIR();
  return { lead: `${x} wants to buy ${y} with stock without hurting its EPS.`, facts: [`The buyer trades at ${pe}x earnings.`, `The target earns ${M(n)}.`, `It expects ${M(sy)} a year of cost savings before tax.`, tt(t)],
    parts: [
      L('The most it can pay before EPS drops, ignoring the savings?', 'M', mx, 'In a stock deal, you are fine as long as you do not pay a higher multiple than your own.', 'Highest price = buyer\'s P/E x target\'s net income', `Multiply ${M(n)} by the buyer\'s ${pe}x.`, [`${M(n)} x ${pe} = ${M(mx)}.`], [[pe * (n + sa), 'synearly', 'That counts the savings. This part leaves them out.']]),
      L('The most it can pay if the savings come through?', 'M', mx2, 'Savings add profit, so you can pay a higher price without paying a higher multiple.', 'Highest price = buyer\'s P/E x (target\'s net income + savings after tax)', `Savings after tax are ${M(sy)} x ${100 - t}%.`, [`Savings after tax: ${M(sa)}.`, `${M(n + sa)} x ${pe} = ${M(mx2)}.`], [[pe * (n + sy), 'syntax', 'That uses savings before tax.'], [mx + sa, 'syncap', 'That adds one year of savings. The buyer pays a multiple on them.']])],
    traps: [tr(`The target trades at ${pe - R([1, 2, 3])}x earnings today.`, 'Its own multiple is where bidding starts, not where it has to stop.'), tr(`The buyer could borrow at ${R([6, 7, 8])}%.`, 'It is paying with stock.'), tr(`The target has ${N(s)}M shares.`, 'The question is about the total price.')] };
});

// ---- synergies ----
T('mrg-synbe', 'mrg.syn', 4, () => {
  const t = R([25, 25, 20]), pe = R([8, 10, 12, 15]), a = rg(100, 500, 50), n = rg(20, 200, 10), need = (t === 25 ? 30 : 40) * R([1, 2, 3]), pr = pe * (n + need), pre2 = need * 100 / (100 - t), eq = a * pe;
  if (!okM(pr) || !okM(eq) || pr > eq || need > n * 1.5) return;
  const [x, y] = PAIR();
  return { lead: `${x} is paying a high price for ${y}, all in stock. It needs savings to keep EPS from falling.`, facts: [`The buyer's equity is worth ${M(eq)}, and it earns ${M(a)}.`, `It pays ${M(pr)}.`, `The target earns ${M(n)}.`, tt(t)],
    parts: [
      L('Buyer\'s P/E?', 'x', pe, 'This sets the bar. Paying a higher multiple than your own hurts EPS.', 'P/E = equity value / net income', `Divide ${M(eq)} by ${M(a)}.`, [`${M(eq)} / ${M(a)} = ${pe}x.`], [[pr / n, 'peswap', 'That is the multiple it pays for the target.']]),
      L('Extra after-tax profit needed to break even?', 'M', need, 'At the buyer\'s own multiple, how much would the target need to earn to be worth the price?', 'After-tax savings = price / buyer\'s P/E - target\'s net income', `At ${pe}x, a ${M(pr)} price needs ${M(pr)} / ${pe} of earnings.`, [`${M(pr)} / ${pe} = ${M(n + need)} needed.`, `${M(n + need)} - ${M(n)} = ${M(need)}.`], [[n + need, 'synall', 'That is the total earnings needed. The target already earns part of it.']]),
      L('Savings needed before tax?', 'M', pre2, 'The government takes a share of the savings, so you need more than you get to keep.', 'Pre-tax savings = after-tax savings / (1 - tax rate)', `${M(need)} is ${100 - t}% of the number you want.`, [`${M(need)} / ${100 - t}% = ${M(pre2)}.`], [[need, 'syntax', 'That is after tax. You need more before tax.'], [need * (100 - t) / 100, 'syntaxflip', 'That multiplies by one minus the tax rate. Divide, because you are going back to before tax.']])],
    traps: [tr(`The two companies share ${R([10, 20, 30])} office locations.`, 'It hints at where savings could come from, not how much is needed.'), tr(`The target has ${M(rg(300, 900, 100))} of revenue.`, 'Breaking even depends on profit.'), tr(`The buyer has ${M(R([50, 100, 150]))} of cash.`, 'It is paying with stock.')] };
});

T('mrg-syndebt', 'mrg.syn', 3, () => {
  const t = R([25, 20]), i = R([5, 8, 10]), pr = rg(200, 2000, 100), int = pr * i / 100, c = int * (100 - t) / 100, need = (t === 25 ? 30 : 40) * R([1, 2]), n = c - need, p2 = need * 100 / (100 - t);
  if (!okM(int) || !okM(c) || !okM(n) || n < 10) return;
  const [x, y] = PAIR();
  return { lead: `${x} borrows the full price of ${y}, and the interest is more than the target earns.`, facts: [`The price is ${M(pr)}, borrowed at ${i}%.`, `The target earns ${M(n)}.`, tt(t)],
    parts: [
      C('Change in the buyer\'s net income with no savings?', -need, 'Compare what the target brings in with what the debt costs after tax.', 'Change = target\'s net income - interest x (1 - tax rate)', `Interest is ${i}% of ${M(pr)}, before tax.`, [`Interest ${M(int)}, after tax ${M(c)}.`, `${M(n)} - ${M(c)} = down ${M(need)}.`], [[n - int, 'inttax', 'That skips the tax saved on the interest.'], [n, 'intskip', 'That leaves out the interest.']]),
      L('Pre-tax savings needed to break even?', 'M', p2, 'You need enough savings that what is left after tax fills the hole.', 'Pre-tax savings = shortfall / (1 - tax rate)', `The hole is ${M(need)} after tax, which is ${100 - t}% of the number you want.`, [`${M(need)} / ${100 - t}% = ${M(p2)}.`], [[need, 'syntax', 'That is after tax. You need more before tax.'], [need * (100 - t) / 100, 'syntaxflip', 'That multiplies by one minus the tax rate. Divide instead.']])],
    traps: [tr(`The buyer has ${N(R([50, 100, 200]))}M shares.`, 'No new shares are issued, so breaking even on profit is breaking even on EPS.'), tr(`The buyer trades at ${R([12, 15, 18])}x earnings.`, 'Its P/E only matters in a stock deal.'), tr(`The target has ${M(rg(300, 900, 100))} of revenue.`, 'It is about profit.')] };
});

T('mrg-synval', 'mrg.syn', 3, () => {
  const t = R([25, 20]), sy = (t === 25 ? 40 : 50) * R([1, 2, 3, 4]), sa = sy * (100 - t) / 100, m = R([8, 10, 12]), v = sa * m, cur = rg(500, 3000, 100), pr = R([20, 25, 30, 40]), prem = cur * pr / 100, net = v - prem, ic = R([20, 50, 60]);
  if (!okM(v) || !okM(prem) || !net || Math.abs(net) < 30) return;
  const [x, y] = PAIR();
  return { lead: `Is ${low(x)} overpaying for ${y}? Compare the premium with what the savings are worth.`, facts: [`The target was worth ${M(cur)} before the offer.`, `The buyer pays a ${pr}% premium, all in cash.`, `Savings are ${M(sy)} a year before tax.`, `Investors value after-tax profit at ${m}x.`, tt(t)],
    parts: [
      L('What are the savings worth?', 'M', v, 'Savings that last are extra profit every year, so investors pay a multiple for them.', 'Value of savings = savings x (1 - tax rate) x multiple', `After tax, the savings are ${M(sy)} x ${100 - t}%.`, [`${M(sa)} after tax x ${m} = ${M(v)}.`], [[sy * m, 'syntax', 'That uses savings before tax.'], [sa, 'syncap', 'That is one year. The savings last, so put a multiple on them.']]),
      C('Value created or lost for the buyer?', net, 'The premium hands value to the target\'s shareholders up front. The savings have to be worth more than that.', 'Value created = value of savings - premium paid', `The premium is ${pr}% of ${M(cur)}.`, [`Premium: ${M(prem)}.`, `${M(v)} - ${M(prem)} = ${sgn(net)}.`], [[v - cur - prem, 'premwhole', 'That takes off the whole price. The buyer gets a business worth its old value, so only the premium has to be earned back.'], [v, 'premskip', 'That skips the premium.']])],
    traps: [tr(`The buyer's own stock is worth ${M(cur * 4)}.`, 'The buyer\'s size does not change what this deal is worth.'), tr(`The target's EBITDA is ${M(R([100, 150, 200]))}.`, 'What it earned before is already in its old value.'), tr(`The deal should close in ${R([6, 9])} months.`, 'You are not asked to discount for the wait.')] };
});

// ---- price and goodwill ----
T('mrg-price', 'mrg.ppa', 4, () => {
  const p = R([10, 20, 25, 30, 40, 50, 60, 80]), pr = R([20, 25, 30, 40, 50]), op = p * (100 + pr) / 100, n = R([10, 20, 40, 50, 100]), eq = op * n, d = rg(100, 900, 50), c = rg(50, 400, 50);
  if (!Number.isInteger(op) || c === d || !okM(eq)) return;
  return { lead: `A buyer offers to take ${low(co())} private.`, facts: [`The stock was at ${D(p)} before the news.`, `The offer is a ${pr}% premium.`, ...mix([`There are ${N(n)}M diluted shares.`, `It has ${M(d)} of debt, which the buyer has to refinance.`, `It has ${M(c)} of cash.`])],
    parts: [
      L('Offer price per share?', '$', op, 'The premium goes on top of the price before anyone knew about the deal.', 'Offer price = price before the news x (1 + premium)', `${pr}% of ${D(p)} goes on top.`, [`${D(p)} + ${D(op - p)} = ${D(op)}.`], [[op - p, 'premonly', 'That is just the premium.'], [p * (100 - pr) / 100, 'premsign', 'That takes the premium off.']]),
      L('What does it cost to buy all the shares?', 'M', eq, 'Every shareholder gets the offer price.', 'Purchase equity value = offer price x diluted shares', `Multiply ${D(op)} by ${N(n)}M.`, [`${D(op)} x ${N(n)}M = ${M(eq)}.`], [[p * n, 'premskip', 'That uses the price before the news.']]),
      L('What enterprise value is the buyer paying, before fees?', 'M', eq + d - c, 'It has to deal with the debt, and it gets the cash.', 'Purchase enterprise value = purchase equity value + debt - cash', `Add ${M(d)} of debt to ${M(eq)}.`, [`${M(eq)} + ${M(d)} - ${M(c)} = ${M(eq + d - c)}.`], [[eq - d + c, 'brflip', 'That goes the wrong way. Going from the shares up to the whole business, debt goes on and cash comes off.'], [eq + d, 'brcash', 'That skips the cash the buyer gets.'], [eq + d + c, 'brcashx', 'That adds the cash. It lowers the true cost.']])],
    traps: [tr(`The stock hit ${D(p + R([5, 15]))} last year.`, 'The premium is measured from right before the news.'), tr(`Bankers and lawyers will cost ${M(R([20, 30, 45]))}.`, 'Fees are a cost of doing the deal, not part of what the business is worth.'), tr(`It has ${M(rg(200, 700, 100))} of book equity.`, 'The buyer pays the offer price, not book value.')] };
});

T('mrg-gw', 'mrg.ppa', 4, () => {
  const a = rg(300, 2000, 50), l = rg(100, 1200, 50), og = R([0, 0, 20, 40, 50, 60]), fv = a - l - og, up = R([0, 20, 40, 50, 60, 100]), pr = rg(300, 2500, 50), g = pr - fv - up;
  if (fv < 100 || g < 50 || g > pr * .8) return;
  const [x, y] = PAIR();
  return { lead: `${x} buys ${y}. Ignore deferred taxes.`, facts: [`It pays ${M(pr)} for all of the equity.`, `The target's books show ${M(a)} of assets and ${M(l)} of liabilities.`, og ? `Those assets include ${M(og)} of goodwill from an old deal.` : 'None of those assets are goodwill.', up ? `Its equipment is really worth ${M(up)} more than the books say. Everything else is worth what the books say.` : 'Everything is worth what the books say.'],
    parts: [
      L('Fair value of the net assets it is getting, not counting goodwill?', 'M', fv + up, 'Count only things you could point to, at what they are worth today. Old goodwill is not one of them.', 'Net identifiable assets = assets - old goodwill + write-ups - liabilities', `Book net assets are ${M(a)} minus ${M(l)}.`, [`${M(a)} - ${M(l)} = ${M(a - l)}.`, ...(og || up ? [`${og ? `- ${M(og)} of old goodwill` : ''}${og && up ? ' and ' : ''}${up ? `+ ${M(up)} of write-ups` : ''} = ${M(fv + up)}.`] : [])], [og ? [fv + up + og, 'oldgw', 'That keeps the old goodwill. It gets wiped out in a new deal.'] : null, up ? [fv, 'writeup', 'That skips the write-up on the equipment.'] : null, [a + up - og, 'ppaliab', 'That skips the liabilities.']]),
      L('Goodwill created?', 'M', g, 'Goodwill is whatever you paid that you cannot point to.', 'Goodwill = purchase price - fair value of net identifiable assets', `Compare ${M(pr)} with ${M(fv + up)}.`, [`${M(pr)} - ${M(fv + up)} = ${M(g)}.`], [[pr, 'gwall', 'That is the whole price. Take off what the assets are worth.'], [Math.max(pr - (a - l), 0) === g ? NaN : pr - (a - l), 'gwbook', 'That uses the books as they are. Adjust them to fair value first.']])],
    traps: [tr(`The target's stock was worth ${M(pr - R([50, 100, 150]))} before the deal.`, 'Goodwill compares the price paid with the assets, not with the old stock value.'), tr(`The target earned ${M(R([30, 45, 70]))} last year.`, 'Earnings help explain why the price is high, but they are not in the math.'), tr(`The deal will save ${M(R([10, 15, 25]))} a year.`, 'Savings are one reason to pay more. They sit inside goodwill.')] };
});

T('mrg-dtl', 'mrg.ppa', 3, () => {
  const t = R([25, 20]), up = (t === 25 ? 40 : 50) * R([1, 2, 3, 4, 5]), dt = up * t / 100, b = rg(200, 1500, 50), pr = rg(400, 3000, 50), g = pr - (b + up - dt);
  if (g < 50 || g > pr * .8 || !okM(g) || !okM(b + up - dt)) return;
  const [x, y] = PAIR();
  return { lead: `${x} buys the stock of ${y} and marks its assets up to what they are worth.`, facts: [`It pays ${M(pr)}.`, `The target's net assets are ${M(b)} on the books, with no old goodwill.`, `Assets get written up ${M(up)}. The write-up is not deductible for tax.`, tt(t)],
    parts: [
      L('Deferred tax liability created?', 'M', dt, 'The books will show extra depreciation that the tax return does not allow, so tax will be higher than it looks. That gap is owed later.', 'Deferred tax liability = write-up x tax rate', `Take ${t}% of ${M(up)}.`, [`${M(up)} x ${t}% = ${M(dt)}.`], [[up * (100 - t) / 100, 'taxrate', 'That multiplies by one minus the tax rate. The liability is the tax itself.'], [up, 'dtlfull', 'That is the whole write-up. The liability is only the tax on it.']]),
      L('Goodwill created?', 'M', g, 'Goodwill is the plug. More identifiable assets make it smaller, and a new liability makes it bigger.', 'Goodwill = price - (book net assets + write-up - deferred tax liability)', `Net assets are now ${M(b)} + ${M(up)} - ${M(dt)}.`, [`${M(b)} + ${M(up)} - ${M(dt)} = ${M(b + up - dt)}.`, `${M(pr)} - ${M(b + up - dt)} = ${M(g)}.`], [[pr - b - up, 'dtlskip', 'That skips the deferred tax liability, which raises goodwill.'], [pr - b, 'writeup', 'That uses the books as they are. Add the write-up and take off the deferred tax liability.'], [pr - b + dt, 'writeup2', 'That skips the write-up.'], [pr - b - up - dt, 'dtlsign', 'That treats the deferred tax as an asset. It is a liability, so it raises goodwill.']])],
    traps: [tr(`The assets have ${R([5, 10, 20])} years of life left.`, 'That sets the yearly depreciation later on. It does not change goodwill.'), tr(`The buyer borrowed ${M(R([100, 200, 300]))} for the deal.`, 'How it was paid for does not change goodwill.'), tr(`The target has ${M(R([150, 250, 350]))} of revenue.`, 'Revenue does not go into goodwill.')] };
});

T('mrg-da', 'mrg.ppa', 2, () => {
  const t = R([25, 20]), y = R([5, 10]), d = (t === 25 ? 40 : 50) * R([1, 2]), up = d * y, c = d * (100 - t) / 100, s = R([10, 15, 20, 30, 40, 60]), hit = c / s, gw = rg(200, 900, 100);
  if (!Number.isInteger(hit) || hit < 1) return;
  const [x, y2] = PAIR();
  return { lead: `${x} buys ${y2} and marks up its equipment and customer lists.`, facts: [`The write-up is ${M(up)}, spread evenly over ${y} years.`, `The combined company has ${N(s)}M shares.`, tt(t)],
    parts: [
      L('Extra pre-tax expense each year?', 'M', d, 'Marking assets up means more cost to spread over their life.', 'Extra depreciation and amortization = write-up / years', `Spread ${M(up)} over ${y} years.`, [`${M(up)} / ${y} = ${M(d)} a year.`], [[up, 'writeall', 'That expenses the whole write-up at once.'], [(up + gw) / y, 'gwamort', 'That spreads goodwill too. Goodwill is not amortized.']]),
      C('Change in earnings per share each year?', -hit, 'The extra expense lowers profit, after its tax effect, and every share feels it.', 'Change in EPS = -extra expense x (1 - tax rate) / shares', `After tax, the hit is ${M(d)} x ${100 - t}%.`, [`${M(d)} x ${100 - t}% = ${M(c)}.`, `${M(c)} / ${N(s)}M shares = down ${D(hit)}.`], [[-d / s, 'tax', 'That is before tax.'], [0, 'dacash', 'It is non-cash, but it still lowers reported earnings.']], { u: '$' })],
    traps: [tr(`Goodwill from the deal is ${M(gw)}.`, 'Goodwill is not amortized under U.S. GAAP. It is only checked for a drop in value.'), tr(`The buyer paid ${M(gw + up + 300)}.`, 'The yearly expense comes from the write-up, not the price.'), tr(`CapEx is ${M(R([50, 70, 90]))} a year.`, 'Normal CapEx is separate from the deal.')] };
});

// ---- the combined company ----
T('mrg-comb', 'mrg.com', 3, () => {
  const e = rg(500, 3000, 100), nd = rg(100, 900, 50), pe = rg(100, 1000, 100), pn = rg(50, 400, 50), w = R([100, 50, 0, 40, 60, 25, 75]), st = pe * w / 100, how = w === 100 ? 'entirely with stock' : w === 0 ? 'entirely with cash' : `${w}% with stock and ${100 - w}% with cash`;
  if (pe >= e || !okM(st)) return;
  const [x, y] = PAIR();
  return { lead: `${x} buys ${y}, paying ${how}. Ignore any market reaction.`, facts: [`The buyer's equity is worth ${M(e)}, and the whole buyer is worth ${M(e + nd)} including net debt.`, `The buyer pays ${M(pe)} for the target's equity.`, `Including the target's net debt, the whole target costs ${M(pe + pn)}. Value it at that price.`],
    parts: [
      L('Combined equity value?', 'M', e + st, 'Only new stock adds new owners. Paying with cash does not make the shareholders\' piece bigger.', 'Combined equity value = buyer\'s equity value + stock issued', `Work out how much of the ${M(pe)} is paid in stock.`, [`Stock issued: ${M(st)}.`, `${M(e)} + ${M(st)} = ${M(e + st)}.`], [w !== 100 ? [e + pe, 'combeq', 'That adds the whole price. Only the part paid in stock counts.'] : null, w !== 0 ? [e, 'combstock', 'That leaves out the new stock.'] : null, [e + pe + pn, 'combnd', 'That adds the whole cost of the target. Equity value only grows by the stock issued.']]),
      L('Combined value of the whole business?', 'M', e + nd + pe + pn, 'Put two businesses together and you have both, no matter how you paid.', 'Combined enterprise value = buyer\'s enterprise value + target\'s purchase enterprise value', `Add the two whole-business numbers.`, [`${M(e + nd)} + ${M(pe + pn)} = ${M(e + nd + pe + pn)}.`], [[e + nd + pe, 'combev', 'That adds only the target\'s equity. Count the whole target.'], w !== 100 ? [e + nd + st, 'combevstock', 'That adds only the stock issued. How it was paid for does not matter here.'] : null])],
    traps: [tr(`The target was worth ${M(pe - R([50, 60, 70]))} before the offer.`, 'Count the target at the price paid, not at its old value.'), tr(`The buyer has ${N(R([50, 100, 200]))}M shares.`, 'You already have total values.'), tr(`The target has ${M(R([40, 60, 80]))} of EBITDA.`, 'It matters for multiples, not for total value.')] };
});

T('mrg-cmult', 'mrg.com', 3, () => {
  const a = rg(50, 300, 50), pe = R([10, 12, 15, 20]), e = a * pe, eb = rg(100, 600, 50), m = R([6, 7, 8, 9, 10, 12]), ev = eb * m, n = rg(10, 150, 10), q = R([8, 10, 12, 15, 20, 25]), pq = n * q, tb = rg(20, 200, 10), tm = R([5, 6, 7, 8, 9, 10, 12, 14]), pv = tb * tm, c1 = (ev + pv) / (eb + tb), c2 = (e + pq) / (a + n);
  if (pv - pq > tb * 8 || n > tb * .6 || a > eb * .6 || ev < e || pv < pq || pq > e || !Number.isInteger(c1 * 2) || !Number.isInteger(c2 * 2) || pe === q || m === tm || [e, ev, pq, pv, ev + pv, e + pq].some(z => !okM(z))) return;
  const [x, y] = PAIR();
  return { lead: `${x} buys ${y}, paying entirely with stock. Ignore synergies.`, facts: [['Buyer\'s equity value', M(e)], ['Buyer\'s enterprise value', M(ev)], ['Buyer\'s net income', M(a)], ['Buyer\'s EBITDA', M(eb)], ['Price for the target\'s equity', M(pq)], ['Price including the target\'s net debt', M(pv)], ['Target\'s net income', M(n)], ['Target\'s EBITDA', M(tb)]],
    parts: [
      L('Combined multiple of EBITDA?', 'x', c1, 'Add up both businesses, add up both EBITDAs, then divide. Never average the multiples.', 'Combined EV / EBITDA = (buyer EV + target EV) / (buyer EBITDA + target EBITDA)', `Combined value is ${M(ev)} + ${M(pv)}.`, [`${M(ev + pv)} / ${M(eb + tb)} = ${X(c1)}.`], [[(m + tm) / 2, 'multavg', 'That averages the two multiples. The companies are different sizes, so add the totals first.'], [(e + pq) / (eb + tb), 'eqebitda', 'That uses equity value. EBITDA goes with the whole business.']]),
      L('Combined P/E?', 'x', c2, 'Shareholders\' value over shareholders\' earnings, for both companies together.', 'Combined P/E = (buyer equity + stock issued) / (buyer income + target income)', `Combined equity is ${M(e)} + ${M(pq)} of new stock.`, [`${M(e + pq)} / ${M(a + n)} = ${X(c2)}.`], [[(pe + q) / 2, 'multavg', 'That averages the two P/Es. Add the totals first.'], [e / (a + n), 'combstock', 'That leaves out the new stock.'], [(ev + pv) / (a + n), 'evni', 'That uses the whole business. Net income goes with equity.']])],
    traps: [tr(['Buyer\'s cash', M(R([50, 100, 150]))], 'It is already inside the enterprise value.'), tr(['Target\'s revenue', M(rg(200, 900, 100))], 'Neither multiple uses revenue.'), tr(['Buyer\'s CapEx', M(R([20, 40, 60]))], 'Neither multiple uses CapEx.')] };
});

T('mrg-prem', 'mrg.com', 2, () => {
  const s = R([50, 100, 200, 300]), p = R([10, 20, 30, 40, 50]), cur = rg(200, 2000, 100), pr = R([10, 20, 25, 30, 40, 50]), pm = cur * pr / 100, drop = pm / s, e = s * p;
  if (!Number.isInteger(drop) || drop < 1 || drop > p / 3 || cur + pm > e || !okM(pm)) return;
  const [x, y] = PAIR();
  return { lead: `${x} pays cash for ${y}, and investors think the premium was a waste.`, facts: [`The buyer has ${N(s)}M shares at ${D(p)}.`, `The target was worth ${M(cur)} before the deal.`, `The buyer pays a ${pr}% premium.`],
    parts: [
      L('How much premium did it pay?', 'M', pm, 'It is the extra over what the target was already worth.', 'Premium = old value x premium percent', `Take ${pr}% of ${M(cur)}.`, [`${M(cur)} x ${pr}% = ${M(pm)}.`], [[cur + pm, 'premwhole', 'That is the whole price. The premium is only the extra.']]),
      L('Buyer\'s stock price if that premium is worth nothing?', '$', p - drop, 'If the market thinks you burned money, your shareholders eat the whole loss.', 'New price = old price - premium / buyer\'s shares', `Spread ${M(pm)} across ${N(s)}M shares.`, [`${M(pm)} / ${N(s)}M = ${D(drop)} a share.`, `${D(p)} - ${D(drop)} = ${D(p - drop)}.`], [[p, 'premnohit', 'The buyer paid more than investors think it is worth, so its stock falls.'], [drop, 'premdrop', 'That is the drop. Take it off the stock price.'], [p + drop, 'premup', 'That raises the price. Overpaying hurts the buyer.'], [p - (cur + pm) / s, 'premwhole2', 'That takes off the whole price. The buyer got a business worth its old value in return.']])],
    traps: [tr(`The target has ${N(R([20, 40, 60]))}M shares.`, 'The loss lands on the buyer\'s shares.'), tr(`The buyer borrowed at ${R([5, 6, 7])}%.`, 'How it paid does not change how much it overpaid.'), tr(`The buyer earns ${M(rg(50, 250, 50))}.`, 'The drop comes from the premium, not from its earnings.')] };
});

T('mrg-own', 'mrg.com', 3, () => {
  const s = R([60, 75, 80, 90, 100, 120, 150, 160, 180, 200, 300]), o = R([10, 20, 25, 30, 40, 50]), n = s * o / (100 - o), px = R([10, 20, 25, 30, 40, 50]), pr = n * px, mult = R([5, 10, 20]);
  if (!okM(n) || !okM(pr) || n < 5) return;
  const [x, y] = PAIR();
  return { lead: `${x} and ${y} agree to an all-stock deal.`, facts: [`The buyer has ${N(s)}M shares at ${D(px)}.`, `It pays ${M(pr)} in new shares.`],
    parts: [
      L('How many new shares, in millions?', 'sh', n, 'The buyer\'s stock price tells you how many shares make up the price.', 'New shares = price / buyer\'s share price', `Divide ${M(pr)} by ${D(px)}.`, [`${M(pr)} / ${D(px)} = ${N(n)}M.`]),
      L('What percent of the combined company do the target\'s holders own?', '%', o, 'Look at the whole pie after the new shares are printed.', 'Ownership = new shares / (old shares + new shares)', `The whole pie is ${N(s)}M + ${N(n)}M.`, [`${N(n)}M / ${N(s + n)}M = ${o}%.`], [[n / s * 100, 'ownbase', 'That divides by the old shares. The pie now includes the new ones.'], [100 - o, 'ownflip', 'That is what the buyer\'s old holders keep.']])],
    traps: [tr(`The target had ${N(n * R([2, 3]))}M shares before the deal.`, 'Those shares go away. Only the new ones count.'), tr(`The target earns ${R([10, 15, 35, 45])}% of the combined profit.`, 'That tells you if the split is fair, not what the split is.'), tr(`The buyer trades at ${R([12, 15, 18])}x earnings.`, 'The multiple does not change the share count.')] };
});

T('mrg-exch', 'mrg.com', 3, () => {
  const x = R([.5, 1.5, 2, .5]), px = R([20, 30, 40, 50, 60, 80]), of = x * px, n = R([20, 40, 50, 80, 100, 200]), nw = x * n, mv = R([-10, 10, -4, 4, 20]), p2 = px + mv, cur = of - R([2, 4, 5, 10]);
  if (!Number.isInteger(of) || !Number.isInteger(nw) || !Number.isInteger(x * p2) || p2 < 10 || cur < 5 || of < 10) return;
  const [a, b] = PAIR();
  return { lead: `${a} buys ${b} with a fixed number of its own shares for each target share.`, facts: [x === .5 ? 'Each target share gets half of a buyer share.' : `Each target share gets ${N(x)} buyer shares.`, `The buyer's stock is at ${D(px)}.`, `The target has ${N(n)}M shares.`, `Before the deal closes, the buyer's stock moves to ${D(p2)}.`],
    parts: [
      L('What was the offer worth per target share when it was signed?', '$', of, 'The target\'s holders are getting pieces of the buyer, so price those pieces.', 'Offer value = exchange ratio x buyer\'s share price', `Each target share gets ${N(x)} times ${D(px)}.`, [`${N(x)} x ${D(px)} = ${D(of)}.`], [[px / x, 'exflip', 'That divides by the ratio. Multiply by it.'], [px, 'exprice', 'That is one full buyer share. Apply the ratio.']]),
      L('How many new shares does the buyer issue, in millions?', 'sh', nw, 'Every target share gets swapped at the same ratio.', 'New shares = exchange ratio x target\'s shares', `Multiply ${N(n)}M by ${N(x)}.`, [`${N(x)} x ${N(n)}M = ${N(nw)}M.`], [[n / x, 'exflip', 'That divides by the ratio. Multiply by it.'], x !== 1 ? [n, 'exone', 'That swaps one for one. Apply the ratio.'] : null]),
      L('What is the offer worth per target share at closing?', '$', x * p2, 'The ratio is locked, so the value moves with the buyer\'s stock.', 'Offer value at closing = exchange ratio x new share price', `Use the new price of ${D(p2)}.`, [`${N(x)} x ${D(p2)} = ${D(x * p2)}.`], [[of, 'exfixed', 'That is the value at signing. The number of shares is fixed, not the value.']])],
    traps: [tr(`The target traded at ${D(cur)} before the deal.`, 'It tells you the premium, not the offer.'), tr(`The buyer has ${N(n * R([3, 4, 5]))}M shares.`, 'That matters for ownership, which was not asked.'), tr(`The buyer pays a ${D(1)} dividend.`, 'The dividend does not change the exchange ratio.')] };
});
