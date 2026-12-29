// ==================== DCF AND WACC ====================
const RISK = ['a toll road', 'a parking garage', 'a rental building', 'a car wash', 'a music catalog', 'a small water utility', 'a storage facility', 'a billboard business'];
T('tv-perp', 'dcf.tvm', 4, () => {
  const r = R([5, 8, 10, 20, 25]), cf = rg(10, 400, 10), v = cf * 100 / r, ask = v + R([-1, 1]) * R([50, 100, 200]);
  if (ask < 50) return;
  return { lead: `You can buy ${R(RISK)} that earns the same cash every year, forever.`, facts: [`It brings in ${M(cf)} a year and never grows.`, `You want to earn ${r}% a year.`],
    parts: [L('What is it worth to you?', 'M', v, 'What price would make this yearly cash exactly the return you want?', 'Value = yearly cash flow / required return', `${M(cf)} has to be ${r}% of the price.`, [`${M(cf)} / ${r}% = ${M(v)}.`], [[cf * r / 100, 'perpflip', 'That multiplies by the return. Divide by it.'], [cf * 10, 'tenx', 'That uses ten years of cash flow. The price depends on the return you want.']])],
    traps: [tr(`The seller is asking for ${M(ask)}.`, 'The asking price does not change what it is worth to you.', [0, ask, 'askprice', 'That is the asking price. Work out what it is worth to you.']), tr(`The bank would lend at ${R([4, 6, 7])}%.`, 'Your required return is what matters, not the bank\'s rate.'), tr(`It cost ${M(v + 150)} to build.`, 'What it cost in the past does not matter.')] };
});

T('tv-gperp', 'dcf.tvm', 4, () => {
  const g = R([2, 3, 4, 5]), sp = R([4, 5, 8, 10]), r = g + sp, cf = rg(10, 400, 10), v = cf * 100 / sp;
  return { lead: `You are valuing ${R(RISK)} that grows a little every year, forever.`, facts: [`It will bring in ${M(cf)} next year.`, `After next year, its cash grows ${g}% a year.`, `You want to earn ${r}% a year.`],
    parts: [L('What is it worth today?', 'M', v, 'Growth gives you part of your return, so the yearly cash does not have to cover all of it.', 'Value = next year\'s cash flow / (required return - growth)', `The gap between the return and growth is ${r}% - ${g}%.`, [`${r}% - ${g}% = ${sp}%.`, `${M(cf)} / ${sp}% = ${M(v)}.`], [[cf * 100 / r, 'nogrowth', 'That ignores the growth. Take it off the required return.'], [cf * 100 / (r + g), 'growthadd', 'That adds growth to the return. Subtract it, because growth makes it worth more.'], [cf * (100 + g) / sp, 'growtwice', 'That grows the cash flow first. You were already given next year\'s number.']])],
    traps: [tr(`It brought in ${M(cf - R([5, 10]))} last year.`, 'You already have next year\'s number, which is the one the math needs.'), tr(`Inflation is ${R([2, 3])}%.`, 'The growth rate you were given is the one to use.'), tr(`The last owner paid ${M(rg(200, 1500, 100))}.`, 'What the last owner paid does not matter.')] };
});

T('tv-gnow', 'dcf.tvm', 3, () => {
  const g = R([2, 4, 5]), sp = R([4, 5, 6, 7, 8, 10, 11, 12]), r = g + sp, cf = rg(50, 1000, 50), n = cf * (100 + g) / 100, v = n * 100 / sp;
  if (!okM(n) || !okM(v)) return;
  return { lead: `You are valuing ${low(co())}, which grows at a steady rate forever.`, facts: [`It made ${M(cf)} of cash flow this year, already paid out.`, `Cash flow grows ${g}% a year.`, `You want to earn ${r}% a year.`],
    parts: [
      L('Next year\'s cash flow?', 'M', n, 'A buyer today gets next year\'s cash, not the cash that has already been paid out.', 'Next year = this year x (1 + growth)', `${g}% of ${M(cf)} goes on top of ${M(cf)}.`, [`${M(cf)} + ${M(n - cf)} = ${M(n)}.`], [[cf, 'cfnow', 'That is this year\'s cash, which is already gone.'], [n - cf, 'growthonly', 'That is only the growth. Add it to this year.']]),
      L('What are its future cash flows worth today?', 'M', v, 'Divide the first cash you will really receive by the return you want, less the growth.', 'Value = next year\'s cash flow / (required return - growth)', `The gap is ${r}% - ${g}% = ${sp}%.`, [`${M(n)} / ${sp}% = ${M(v)}.`], [[cf * 100 / sp, 'cfnow', 'That uses this year\'s cash flow, which is already paid out.'], [n * 100 / r, 'nogrowth', 'That ignores growth in the bottom of the fraction.']])],
    traps: [tr(`It has ${M(cf * R([5, 10]))} of revenue.`, 'The value comes from cash flow.'), (gg => tr(`Its cash flow grew ${gg}% this year.`, 'A one-year jump is not the long-run rate.', [0, cf * (100 + gg) / 100, 'lastgrowth', 'That uses this year\'s jump. Use the steady rate.']))(g + R([5, 10])), tr(`It keeps ${M(R([30, 60, 90]))} of cash on hand.`, 'The question is about the value of the cash flows.')] };
});

T('tv-pv', 'dcf.tvm', 4, () => {
  const r = R([10, 20, 25, 50]), n = R([1, 2, 2]), pv = rg(100, 2000, 50), mid = pv * (100 + r) / 100, fv = n === 1 ? mid : mid * (100 + r) / 100, v = R([0, 1]);
  if (!okM(mid) || !okM(fv)) return;
  return v ? { lead: 'You lend money to a friend\'s business.', facts: [`You put in ${M(pv)} today.`, `Your money grows ${r}% a year, and the growth stays in.`, `You get everything back in ${n} year${n > 1 ? 's' : ''}.`],
    parts: [L('How much do you get back?', 'M', fv, n > 1 ? 'Each year\'s growth is earned on everything built up so far, not just what you started with.' : 'You get back what you put in, plus one year of growth on it.', n > 1 ? 'Future value = amount today x (1 + rate) x (1 + rate)' : 'Future value = amount today x (1 + rate)', `After one year you have ${M(pv)} plus ${r}% of it.`, [`After year 1: ${M(mid)}.`, ...(n > 1 ? [`After year 2: ${M(fv)}.`] : [])], [n > 1 ? [pv * (100 + 2 * r) / 100, 'simple', 'That grows only the starting amount. The second year also earns growth on the first year\'s growth.'] : null, n > 1 ? [mid, 'oneyear', 'That is only one year of growth.'] : null, [fv - pv, 'growthonly', 'That is only the gain. You get your money back too.']])],
    traps: [tr(`The business has ${M(rg(200, 900, 100))} of sales.`, 'Its sales do not change your deal.'), tr(`A savings account pays ${R([3, 4, 5])}%.`, 'That is a different investment.'), tr(`Your friend asked for ${M(pv + 100)} at first.`, 'Only what you put in grows.')] }
  : { lead: 'A company owes you one payment in the future. It is about as risky as your other choices.', facts: [`You will get ${M(fv)} in ${n} year${n > 1 ? 's' : ''}.`, `You could earn ${r}% a year elsewhere.`],
    parts: [L('What is it worth to you today?', 'M', pv, 'Ask how much you would need today, growing at your rate, to end up with that amount.', n > 1 ? 'Present value = future amount / (1 + rate) / (1 + rate)' : 'Present value = future amount / (1 + rate)', n > 1 ? `Step back one year first: ${M(fv)} divided by 1 plus ${r}%.` : `Divide ${M(fv)} by 1 plus ${r}%.`, [...(n > 1 ? [`One year back: ${M(mid)}.`] : []), `Today: ${M(pv)}.`], [[fv, 'nodisc', 'That is the future amount. Money later is worth less than money now.'], n > 1 ? [mid, 'oneyear', 'That steps back only one year. The money is two years away.'] : null, [fv * (100 - r * n) / 100, 'discsub', 'That subtracts the rate. Divide by 1 plus the rate for each year.']])],
    traps: [tr(`The company has ${M(rg(3000, 9000, 1000))} of assets.`, 'You were told to use your own rate. The size of the company does not change the math.'), tr(`Inflation is ${R([2, 3])}%.`, 'Your rate already covers what your money could earn.'), tr(`You were first promised ${M(fv + 100)}.`, 'Only the payment you will really get counts.')] };
});

T('tv-npv', 'dcf.tvm', 3, () => {
  const r = R([10, 20, 25]), pv = rg(100, 1000, 50), f = pv * (100 + r) / 100, x = R([-1, 1]) * R([10, 20, 25, 30, 50]), c = pv - x, irr = f / c * 100 - 100;
  if (!okM(f) || !okM(c) || !Number.isInteger(irr) || irr <= 0 || irr > 60 || irr > 35 && irr % 5) return;
  return { lead: `${co()} is deciding on a one-year project.`, facts: [`It costs ${M(c)} today.`, `It pays back ${M(f)} in one year.`, `Its investors want ${r}% a year.`],
    parts: [
      C('Value created or lost by doing it, in today\'s money?', x, 'Bring the future money back to today, then compare it with the price tag.', 'Net present value = present value of the payoff - cost today', `${M(f)} next year is worth ${M(f)} divided by 1 plus ${r}%.`, [`Worth today: ${M(pv)}.`, `${M(pv)} - ${M(c)} = ${sgn(x)}.`], [[f - c, 'npvnodisc', 'That compares next year\'s money with today\'s. Discount it first.'], [pv, 'npvcost', 'That is what the payoff is worth today. Take off the cost.']]),
      L('What yearly return does the project earn?', '%', irr, 'What did the money itself grow by in one year?', 'One-year return = payoff / cost - 1', `Compare ${M(f)} with the ${M(c)} put in.`, [`${M(f - c)} of gain on ${M(c)} = ${irr}%.`, irr > r ? `That beats ${r}%, so do it.` : `That is below ${r}%, so pass.`], [[r, 'irrreq', 'That is what investors want. Work out what the project really earns.']])],
    traps: [tr(`It already spent ${M(R([5, 15, 35, 40]))} studying the idea.`, 'That money is gone either way.'), tr(`Its last project returned ${R([12, 14, 30])}%.`, 'A past project says nothing about this one.'), tr(`It has ${M(rg(300, 900, 100))} of cash.`, 'Being able to afford it does not make it worth doing.')] };
});

T('tv-72', 'dcf.tvm', 3, () => {
  const v = R([0, 0, 1]), r = v ? R([6, 19]) : R([3, 4, 6, 8, 9, 12, 18, 24]), y = (v ? 114 : 72) / r, k = R([100, 200, 300, 500]);
  return { lead: `You put ${M(k)} into a fund and leave it alone.`, facts: [`It earns ${r}% a year.`],
    parts: [L(`Roughly how many years until it ${v ? 'triples' : 'doubles'}?`, 'yr', y, `There is one number to divide by the yearly rate. ${v ? 'Tripling takes longer than doubling, so its number is bigger.' : 'It works because growth builds on itself.'}`, v ? 'Years to triple = 114 / yearly rate' : 'Years to double = 72 / yearly rate', `Years = ${v ? 114 : 72} / ${r}.`, [`${v ? 114 : 72} / ${r} = about ${y} years.`], [[v ? 72 / r : 114 / r, 'rule72', v ? 'That is the time to double. Tripling uses 114.' : 'That is the time to triple. Doubling uses 72.'], [(v ? 200 : 100) / r, 'simplegrow', 'That ignores growth on growth. It gets there faster.']], { tol: .5 })],
    traps: [tr(`The fund manages ${M(rg(2000, 9000, 1000))} in total.`, 'The size of the fund does not change how fast your money grows.'), tr(`You could add ${M(R([10, 20, 50]))} a year, but you do not.`, 'Nothing gets added.'), tr(`Last year it earned ${r + R([5, 10])}%.`, 'One good year is not the rate it earns every year.')] };
});

// ---- building the cash flow ----
T('dcf-ufcf', 'dcf.fcf', 5, () => {
  const [t, b] = TX(), rv = rg(200, 2000, 100), mg = R([10, 15, 20, 25, 30, 40]), e = rv * mg / 100, np = e * (100 - t) / 100, da = rg(20, 150, 10), wc = R([5, 10, 15, 20, 30, 40]), cx = rg(20, 200, 10), u = np + da - wc - cx, i = R([25, 35, 45, 60]);
  if (e % b || u < 20 || u + e - np === np + da || u + 2 * wc === np) return;
  const it = [{ a: da, om: ['ufda', 'That does not add back D&A.'], fl: ['ufdasign', 'That subtracts D&A. It is non-cash, so it gets added back.'] }, { a: -wc, om: ['ufwc', 'That skips working capital.'], fl: ['ufwcsign', 'That adds the working capital increase. It uses cash.'] }, { a: -cx, om: ['ufcapex', 'That skips CapEx.'], fl: ['ufcapexsign', 'That adds CapEx. It is cash going out.'] }];
  return { lead: `You are projecting next year's free cash flow for ${low(co())}, the kind that belongs to lenders and shareholders together.`, facts: [`Revenue is ${M(rv)}.`, `The operating margin is ${mg}%.`, tt(t), ...mix([`D&A is ${M(da)}.`, `Working capital goes up ${M(wc)}.`, `CapEx is ${M(cx)}.`])],
    parts: [
      L('Operating income?', 'M', e, 'The margin tells you how much of each dollar of sales is left after running the business.', 'Operating income = revenue x operating margin', `Take ${mg}% of ${M(rv)}.`, [`${M(rv)} x ${mg}% = ${M(e)}.`], [[rv - e, 'margflip', 'That is the costs. Operating income is what is left.']]),
      L('Operating income after taxes?', 'M', np, 'Tax it as if there were no debt, because this cash is for lenders too.', 'After-tax operating income = operating income x (1 - tax rate)', `Take ${t}% off ${M(e)}.`, [`${M(e)} x ${100 - t}% = ${M(np)}.`], [[e * t / 100, 'taxpiece', 'That is the tax. Keep the other part.']]),
      L('Cash flow to all investors?', 'M', u, 'Put back what was not cash, then take out what the business had to spend to keep going.', 'Unlevered free cash flow = after-tax operating income + D&A - increase in working capital - CapEx', `${M(np)} + ${M(da)} = ${M(np + da)}. Now the two uses of cash.`, [`${M(np)} + ${M(da)} - ${M(wc)} - ${M(cx)} = ${M(u)}.`], [...addup(it, u), [u + e - np, 'tax', 'That skips the tax.']], { add: 1 })],
    traps: [tr(`Interest expense is ${M(i)}.`, 'This cash belongs to all investors, so it comes before interest.', [2, u - i, 'ufint', 'That subtracts interest. This cash flow is for lenders too, so it comes before interest.']), tr(`It pays ${M(i - 15)} of dividends.`, 'Dividends are paid out of this cash later.', [2, u - i + 15, 'ufdiv', 'That subtracts dividends. They come out later.']), tr(`It will repay ${M(i + 40)} of debt.`, 'Debt payments come after this cash flow.', [2, u - i - 40, 'ufdebt', 'That subtracts debt repayment. This cash flow comes before it.'])] };
});

T('dcf-rank', 'dcf.fcf', 4, () => {
  const [t, b] = TX(), x = b * R([1, 2, 4, 5]), m = R([10, 20, 25, 30, 40, 50]), a = x * (100 - t) / 100, c = a * m / 100;
  if (!okM(c)) return;
  return { lead: `Three small changes to a cash flow forecast for ${low(co())}. Take each one on its own.`, facts: [`Each change is ${M(x)}, for one year.`, `New sales earn a ${m}% operating margin.`, `${tt(t)} Ignore D&A and working capital.`],
    parts: [
      C(`Operating expenses fall ${M(x)}. Change in free cash flow?`, a, 'Lower costs mean more profit, and the government takes its share of it.', 'Change = cost savings x (1 - tax rate)', `Take ${t}% tax off ${M(x)}.`, [`${M(x)} x ${100 - t}% = up ${M(a)}.`], [[x, 'tax', 'That skips the tax on the extra profit.']]),
      C(`CapEx falls ${M(x)} instead. Change in free cash flow?`, x, 'CapEx does not hit the income statement right away, so this year\'s tax bill stays the same.', 'Change = CapEx savings', `Start with the ${M(x)} it does not spend. Does any of it go to tax?`, [`The whole ${M(x)} drops to cash flow.`], [[a, 'capextax', 'That taxes the savings. CapEx is not an expense, so no tax applies.'], [0, 'capexnone', 'Spending less on equipment leaves more cash.']]),
      C(`Revenue rises ${M(x)} instead. Change in free cash flow?`, c, 'New sales come with new costs. Only the profit on them counts, after tax.', 'Change = new revenue x margin x (1 - tax rate)', `The profit on the new sales is ${m}% of ${M(x)}.`, [`${M(x)} x ${m}% = ${M(x * m / 100)} of profit.`, `After ${t}% tax: up ${M(c)}.`], [[a, 'revall', 'That treats every dollar of sales as profit. New sales have costs.'], [x * m / 100, 'tax', 'That skips the tax.'], [x, 'revgross', 'That counts all of the sales as cash. Take out costs and tax.']])],
    traps: [tr(`Revenue is ${M(rg(600, 2000, 200))} today.`, 'You are measuring changes, not levels.'), tr(`Its cost of capital is ${R([8, 9, 10, 11])}%.`, 'That matters for value. The question is about cash flow.'), ...[m + R([10, 20, 30])].map(gm => tr(`Its gross margin is ${gm}%.`, 'Use the operating margin, because it covers all of the costs.', [2, x * gm / 100 * (100 - t) / 100, 'grossm', 'That uses the gross margin. The operating margin covers all of the costs.']))] };
});

T('dcf-proj', 'dcf.fcf', 3, () => {
  const [t, b] = TX(), r0 = rg(200, 2000, 100), g = R([5, 10, 20, 25]), r1 = r0 * (100 + g) / 100, mg = R([10, 20, 25, 30, 40]), e = r1 * mg / 100, np = e * (100 - t) / 100, w = R([10, 20]), dw = (r1 - r0) * w / 100, net = R([10, 20, 30, 40]), u = np - dw - net;
  if (!okM(r1) || !okM(e) || e % b || !okM(dw) || u < 20) return;
  const cx = net + R([30, 40, 50]), da = cx - net;
  return { lead: `You are building the first year of a forecast for ${low(co())}.`, facts: [`Revenue is ${M(r0)} this year and grows ${g}%.`, `The operating margin is ${mg}%.`, tt(t), `Working capital grows by ${w}% of the increase in revenue.`, `D&A is ${M(da)} and CapEx is ${M(cx)}.`],
    parts: [
      L('Next year\'s revenue?', 'M', r1, 'Everything in a forecast hangs off revenue, so get it first.', 'Next year = this year x (1 + growth)', `${g}% of ${M(r0)} goes on top.`, [`${M(r0)} + ${M(r1 - r0)} = ${M(r1)}.`], [[r1 - r0, 'growthonly', 'That is only the growth.']]),
      L('Next year\'s operating income after taxes?', 'M', np, 'Take the margin on next year\'s sales, then the tax.', 'After-tax operating income = revenue x margin x (1 - tax rate)', `Operating income is ${mg}% of ${M(r1)}.`, [`${M(r1)} x ${mg}% = ${M(e)}.`, `After ${t}% tax: ${M(np)}.`], [[e, 'tax', 'That is before tax.'], [r0 * mg / 100 * (100 - t) / 100, 'oldrev', 'That uses this year\'s revenue.']]),
      L('Next year\'s cash flow to all investors?', 'M', u, 'Growing takes cash: more working capital and more equipment.', 'Unlevered free cash flow = after-tax operating income + D&A - CapEx - increase in working capital', `Working capital takes ${w}% of the ${M(r1 - r0)} increase in revenue.`, [`Working capital: ${M(dw)}.`, `${M(np)} + ${M(da)} - ${M(cx)} - ${M(dw)} = ${M(u)}.`], [[u + dw, 'ufwc', 'That skips working capital.'], [u + dw - r1 * w / 100, 'wclevel', 'That takes working capital on all of next year\'s revenue. Only the increase needs new working capital.'], [u + cx, 'ufcapex', 'That skips CapEx.'], [u - da, 'ufda', 'That does not add back D&A.']])],
    traps: [tr(`It will pay ${M(R([15, 25, 35]))} of interest.`, 'This cash is for all investors, so it comes before interest.'), tr(`It has ${M(rg(150, 450, 50))} of cash.`, 'Cash on hand is not cash flow.'), tr(`Its biggest rival grows ${g + R([5, 10])}% a year.`, 'Use this company\'s own growth.')] };
});

// ---- terminal value ----
T('dcf-gg', 'dcf.tv', 5, () => {
  const g = R([2, 3, 4, 5]), sp = R([4, 5, 6, 7, 8, 10]), r = g + sp, cf = rg(50, 1000, 50), n = cf * (100 + g) / 100, v = n * 100 / sp;
  if (!okM(n) || !okM(v) || r > 15) return;
  const m = R([8, 9, 11, 12]);
  return { lead: `You are at the last year of a forecast for ${low(co())}, and it keeps growing slowly forever after that.`, facts: [`Free cash flow in the last year is ${M(cf)}.`, `Long-term growth is ${g}%.`, `The discount rate is ${r}%.`],
    parts: [
      L('Cash flow in the first year after the forecast?', 'M', n, 'The value at the end of the forecast is based on the cash that comes next, not the cash you already counted.', 'Next cash flow = final year x (1 + growth)', `${g}% of ${M(cf)} goes on top.`, [`${M(cf)} + ${M(n - cf)} = ${M(n)}.`], [[cf, 'cfnow', 'That is the last forecast year, which is already counted.']]),
      L('Value of everything after the forecast, as of the last year?', 'M', v, 'It is a growing stream of cash forever, so divide by the discount rate less the growth.', 'Terminal value = final cash flow x (1 + growth) / (discount rate - growth)', `The gap is ${r}% - ${g}% = ${sp}%.`, [`${M(n)} / ${sp}% = ${M(v)}.`], [[cf * 100 / sp, 'cfnow', 'That uses the last forecast year. Grow it one more year first.'], [n * 100 / r, 'nogrowth', 'That leaves growth out of the bottom.'], [n * 100 / (r + g), 'growthadd', 'That adds growth to the discount rate. Subtract it.']])],
    traps: [tr(`EBITDA in the last year is ${M(cf * 2)}.`, 'This method runs on cash flow.'), tr(`Revenue grew ${R([10, 15, 20])}% a year during the forecast.`, 'Fast growth ends. The long-term rate is the one that lasts forever.'), tr(`Net debt is ${M(rg(200, 900, 100))}.`, 'Net debt comes off at the very end, when you get to the equity.')] };
});

T('dcf-impm', 'dcf.tv', 4, () => {
  const g = R([2, 3, 4]), sp = R([5, 6, 8, 10]), r = g + sp, n = rg(20, 600, 10), v = n * 100 / sp, m = R([5, 6, 7, 7.5, 8, 9, 10, 11, 12]), e = v / m, pm = m + R([-2, 2, 3]);
  if (!okM(v) || !okM(e) || e < n * 1.2 || r > 14) return;
  return { lead: `You value ${low(co())}'s years after the forecast with a growth formula. Now check whether the answer makes sense.`, facts: [`Cash flow in the first year after the forecast is ${M(n)}.`, `Long-term growth is ${g}%.`, `The discount rate is ${r}%.`, `EBITDA in the last forecast year is ${M(e)}.`],
    parts: [
      L('Value of everything after the forecast, as of its last year?', 'M', v, 'It is a growing stream of cash forever. You already have the first payment.', 'Terminal value = next cash flow / (discount rate - growth)', `The gap is ${r}% - ${g}% = ${sp}%.`, [`${M(n)} / ${sp}% = ${M(v)}.`], [[n * 100 / r, 'nogrowth', 'That leaves out growth.'], [n * (100 + g) / sp, 'growtwice', 'That grows the cash flow again. You were already given the first year after the forecast.']]),
      L('What multiple of EBITDA is that?', 'x', m, 'If a buyer would never pay that multiple, your growth or discount rate is off.', 'Implied multiple = terminal value / final-year EBITDA', `Divide ${M(v)} by ${M(e)}.`, [`${M(v)} / ${M(e)} = ${X(m)}.`], [[v / n, 'tvcf', 'That divides by cash flow. The check is against EBITDA.']])],
    traps: [tr(`Similar companies trade at ${X(pm)} EBITDA.`, 'That is what you compare your answer with. It does not go into it.', [0, e * pm, 'tvmethod', 'That uses the market multiple. This question uses the growth formula.']), tr(`CapEx in the last year is ${M(R([20, 40, 60]))}.`, 'It is already taken out of cash flow.'), tr(`Its cost of debt is ${R([5, 6, 7])}%.`, 'The discount rate already includes the cost of debt.')] };
});

T('dcf-mult', 'dcf.tv', 4, () => {
  const e = rg(50, 500, 50), m = R([6, 7, 8, 9, 10, 11, 12]), v = e * m, y = R([5, 10]), f = y === 5 ? R([50, 60, 70]) : R([30, 40, 50]), p = v * f / 100, e0 = e - R([20, 30, 40]);
  return { lead: `You assume ${low(co())} gets sold at the end of your forecast.`, facts: [`EBITDA in year ${y} is ${M(e)}.`, `Similar companies sell for ${m}x EBITDA.`, `At your discount rate, a dollar in year ${y} is worth ${f} cents today.`],
    parts: [
      L(`What does it sell for in year ${y}?`, 'M', v, 'Pretend you are the buyer that year. What would you pay for that year\'s earnings?', 'Terminal value = final-year EBITDA x exit multiple', `Multiply ${M(e)} by ${m}.`, [`${M(e)} x ${m} = ${M(v)}.`], [[e0 * m, 'tvyear', 'That uses today\'s EBITDA. The sale happens at the end of the forecast.']]),
      L('What is that worth today?', 'M', p, `The money is ${y} years away, so it is worth only part of its face amount now.`, 'Present value = terminal value x discount factor', `Each dollar is worth ${f} cents, so take ${f}% of ${M(v)}.`, [`${M(v)} x ${f}% = ${M(p)}.`], [[v, 'tvnodisc', `That is the year ${y} amount. Bring it back to today.`], [v * (100 - f) / 100, 'tvdiscflip', 'That is the part you lose to waiting. Keep the other part.']])],
    traps: [tr(`EBITDA today is ${M(e0)}.`, 'The sale is based on EBITDA in the year it happens.'), tr(`Its tax rate is ${R([20, 25])}%.`, 'The multiple goes on EBITDA, which is before tax.'), tr(`Free cash flow in year ${y} is ${M(e / 2)}.`, 'This method uses EBITDA, and that year\'s cash flow is counted separately.', [0, v + e / 2, 'tvaddcf', 'That adds the last year\'s cash flow. It is counted separately, not in the sale price.'])] };
});

T('dcf-impg', 'dcf.tv', 2, () => {
  const g = R([1, 2, 3, 4, 5]), r = R([8, 9, 10, 11, 12]), v = rg(500, 5000, 100), n = v * (r - g) / 100, m = R([8, 10, 12]), e = v / m;
  if (e < n * 1.3 || !okM(n) || !okM(v) || !okM(e)) return;
  return { lead: `You used a sale price to value ${low(co())} at the end of your forecast. Now check what growth it assumes.`, facts: [`The value at the end of the forecast is ${M(v)}.`, `Cash flow the year after is ${M(n)}.`, `The discount rate is ${r}%.`],
    parts: [
      L('What is that cash flow as a percent of the value?', '%', r - g, 'Part of your return comes as cash. This is that part.', 'Cash yield = next cash flow / terminal value', `Divide ${M(n)} by ${M(v)}.`, [`${M(n)} / ${M(v)} = ${r - g}%.`]),
      L('What long-term growth rate does your value assume?', '%', g, 'Your full return is cash plus growth. Whatever the cash does not cover has to come from growth.', 'Implied growth = discount rate - cash yield', `The full return is ${r}%. Cash gives you ${r - g} points of that.`, [`${r}% - ${r - g}% = ${g}%.`, g > 3 ? 'That is high for a rate that lasts forever. Many bankers use 2% to 3%, so the sale price may be too high.' : 'That is a reasonable long-run rate.'], [[r - g, 'yieldnotg', 'That is the cash part. Growth is what is left of the return.'], [r + (r - g), 'impgadd', 'That adds them. Subtract the cash yield from the discount rate.']])],
    traps: [tr(`The sale price is ${m}x EBITDA of ${M(e)}.`, 'It explains where the value came from, but you already have the value.'), tr(`The company grew ${R([12, 15, 20])}% last year.`, 'The past is not what the value assumes about forever.'), tr(`That value is ${R([60, 70, 75])}% of what the whole company is worth.`, 'The share of the total does not tell you the growth rate.')] };
});

// ---- getting to a value ----
T('dcf-ev', 'dcf.ev', 4, () => {
  const s = R([50, 60, 70, 75, 80]), f = R([50, 60, 70]), pv = rg(100, 3000, 100), ev = pv * 100 / s, cf = ev - pv, tv = pv * 100 / f, nd = rg(100, 900, 100), raw = Math.round(cf * R([1.2, 1.3, 1.4]) / 50) * 50;
  if (raw <= cf || !okM(ev) || !okM(cf) || !okM(tv)) return;
  return { lead: `Your forecast for ${low(co())} runs five years.`, facts: [`The five years of cash flow are worth ${M(cf)} in today's money.`, `At the end of year 5 the business is worth ${M(tv)}.`, `A dollar in year 5 is worth ${f} cents today.`],
    parts: [
      L('What is the whole business worth today?', 'M', ev, 'Only add things measured in the same year\'s money. One of these is still in year 5 money.', 'Value today = present value of cash flows + present value of terminal value', `Bring the ${M(tv)} back first: take ${f}% of it.`, [`${M(tv)} x ${f}% = ${M(pv)}.`, `${M(cf)} + ${M(pv)} = ${M(ev)}.`], [[cf + tv, 'tvnodisc', 'That adds the year 5 value without bringing it back to today.'], [pv, 'cfskip', 'That is only the later value. Add the five years of cash.'], [(cf + tv) * f / 100, 'discboth', 'That discounts the five years of cash again. They are already in today\'s money.']]),
      L('What percent of that comes from after the forecast?', '%', s, 'If most of the value is far away, small changes in your assumptions matter a lot.', 'Terminal share = present value of terminal value / total value', `Divide ${M(pv)} by ${M(ev)}.`, [`${M(pv)} / ${M(ev)} = ${s}%.`], [[100 - s, 'tvshareflip', 'That is the share from the forecast years.']])],
    traps: [tr(`Net debt is ${M(nd)}.`, 'This is the value of the whole business, before looking at debt.', [0, ev - nd, 'evdebtearly', 'That takes off net debt. The question is about the whole business.']), tr(`Before discounting, the five years add up to ${M(raw)}.`, 'The number in today\'s money already accounts for waiting.', [0, raw + pv, 'cfraw', 'That adds the undiscounted cash flows. Use the number in today\'s money.']), tr(`The stock went public ${R([5, 10, 15])} years ago.`, 'When it went public does not change the value.')] };
});

T('dcf-share', 'dcf.ev', 5, () => {
  const n = R([20, 25, 50, 100, 200]), p = R([20, 30, 40, 50, 60, 80, 90]), up = R([10, 20, 25, 50, -10, -20]), cur = p * 100 / (100 + up), eq = p * n, d = rg(100, 1500, 50), c = rg(50, 500, 50), ev = eq + d - c;
  if (!Number.isInteger(cur) || c === d || !okM(eq)) return;
  return { lead: `Your cash flow model says ${low(co())} is worth ${M(ev)} as a whole business.`, facts: mix([`It has ${M(d)} of debt.`, `It has ${M(c)} of cash.`, `It has ${N(n)}M diluted shares.`, `The stock trades at ${D(cur)}.`]),
    parts: [
      L('Value to shareholders?', 'M', eq, 'Lenders get paid first, and shareholders keep the cash.', 'Equity value = enterprise value - debt + cash', `Take ${M(d)} off ${M(ev)}.`, [`${M(ev)} - ${M(d)} + ${M(c)} = ${M(eq)}.`], [[ev + d - c, 'bridgeflip', 'That goes the wrong way. Debt comes off and cash goes on.'], [ev - d, 'bridgecash', 'That skips the cash.'], [ev - d - c, 'bridgecashx', 'That subtracts the cash.']]),
      L('Value per share?', '$', p, 'Split it across every share.', 'Implied price = equity value / diluted shares', `Divide ${M(eq)} by ${N(n)}M.`, [`${M(eq)} / ${N(n)}M = ${D(p)}.`], [[ev / n, 'pershareev', 'That splits the whole business. Shareholders only get the equity.']]),
      C('How far is that from today\'s stock price?', up, 'Compare your value with what you would have to pay.', 'Upside = value per share / stock price - 1', `Compare ${D(p)} with ${D(cur)}.`, [`${D(p)} is ${D(p - cur)} ${up > 0 ? 'above' : 'below'} ${D(cur)}.`, `${D(p - cur)} / ${D(cur)} = ${up > 0 ? 'up' : 'down'} ${pc(up)}.`], [[(p - cur) / p * 100, 'upsidebase', 'That divides by your value. Divide by the price you would pay today.']], { u: '%' })],
    traps: [tr(`The discount rate in the model is ${R([8, 9, 10])}%.`, 'It is already used inside the value you were given.'), tr(`EBITDA is ${M(R([120, 150, 200]))}.`, 'The model already turned earnings into a value.'), tr(`The stock hit ${D(cur + R([5, 10]))} last year.`, 'Compare with today\'s price.')] };
});

T('dcf-2yr', 'dcf.ev', 3, () => {
  const r = R([10, 20, 25]), a = rg(50, 500, 50), b = rg(200, 2000, 50), f = 1 + r / 100, c1 = a * f, m = b * f, t2 = m * f, c2 = rg(50, 500, 50), tv = t2 - c2;
  if (![c1, m, t2, tv].every(x => okM(+x.toFixed(6))) || tv < 200) return;
  return { lead: `You plan to own ${low(co())} for two years and then sell it.`, facts: [`Year 1 cash flow is ${M(c1)}.`, `Year 2 cash flow is ${M(c2)}.`, `You sell it at the end of year 2 for ${M(tv)}.`, `Your discount rate is ${r}%.`],
    parts: [
      L('Value today of the year 1 cash flow?', 'M', a, 'One year of waiting means dividing by 1 plus the rate once.', 'Present value = cash flow / (1 + rate)', `Divide ${M(c1)} by 1 plus ${r}%.`, [`${M(c1)} is ${100 + r}% of ${M(a)}.`], [[c1, 'nodisc', 'That is not discounted. The money is a year away.'], [c1 * (100 - r) / 100, 'discsub', 'That subtracts the rate. Divide by 1 plus the rate.']]),
      L('Value today of everything you get in year 2?', 'M', b, 'In year 2 you collect twice: the cash flow and the sale. Both are two years away.', 'Present value = (cash flow + sale) / (1 + rate) / (1 + rate)', `You get ${M(c2)} + ${M(tv)} = ${M(t2)} in year 2. Step back one year at a time.`, [`${M(t2)}, one year back: ${M(m)}.`, `Two years back: ${M(b)}.`], [[m, 'oneyear', 'That steps back only one year.'], [t2, 'nodisc', 'That is not discounted.'], [tv / f / f, 'cf2skip', 'That leaves out the year 2 cash flow.']]),
      L('What is it worth today?', 'M', a + b, 'Now both pieces are in today\'s money, so you can add them.', 'Value = sum of present values', `Add ${M(a)} and ${M(b)}.`, [`${M(a)} + ${M(b)} = ${M(a + b)}.`], [[c1 + t2, 'nodisc', 'That adds the amounts without discounting.']])],
    traps: [tr(`The seller paid ${M(rg(300, 1500, 100))} for it.`, 'What the seller paid does not change what it is worth to you.'), tr(`This year's cash flow was ${M(c1 - 10)}, and the seller keeps it.`, 'You do not get this year\'s cash, so it does not count.', [2, a + b + c1 - 10, 'cf0', 'That adds this year\'s cash, which the seller keeps.']), tr(`Your bank charges ${R([5, 6, 7])}%.`, 'Your discount rate is the return you need, not the loan rate.')] };
});

T('dcf-sens', 'dcf.ev', 3, () => {
  const g = R([2, 3, 4]), s1 = R([4, 5, 8, 10]), s2 = R([5, 8, 10, 12.5, 4]), cf = rg(20, 600, 20), v1 = cf * 100 / s1, v2 = cf * 100 / s2;
  if (s1 === s2 || !Number.isInteger(s2) || !okM(v1) || !okM(v2)) return;
  return { lead: `You value ${low(co())} as a steady stream of growing cash. Then ${s2 > s1 ? 'interest rates go up' : 'interest rates go down'}.`, facts: [`Next year's cash flow is ${M(cf)}, growing ${g}% a year.`, `Your discount rate starts at ${s1 + g}%.`, `The discount rate then moves to ${s2 + g}%. Growth stays the same.`],
    parts: [
      L('Value at the starting rate?', 'M', v1, 'Divide the next cash flow by the rate less the growth.', 'Value = next cash flow / (discount rate - growth)', `The gap is ${s1 + g}% - ${g}%.`, [`${M(cf)} / ${s1}% = ${M(v1)}.`], [[cf * 100 / (s1 + g), 'nogrowth', 'That leaves out growth.']]),
      C('Change in value after the rate moves?', v2 - v1, 'A higher rate makes future cash worth less, and the other way around. A small move in the rate can be a big move in value.', 'Change = new value - old value', `The new gap is ${s2 + g}% - ${g}%.`, [`New value: ${M(cf)} / ${s2}% = ${M(v2)}.`, `Change: ${ud(v2 - v1)}.`], [[v2, 'senslevel', 'That is the new value. The question asks for the change.'], [v1 * (s1 - s2) / 100, 'senspct', 'That moves the value by the change in the rate. The effect is much bigger.']])],
    traps: [tr(`Last year's cash flow was ${M(cf - 10)}.`, 'The value depends on what comes next.'), tr(`It has ${M(Math.max(50, Math.floor(v2 * .3 / 50) * 50))} of fixed-rate debt.`, 'The question is about the value of the cash flows.'), tr(`Its revenue is ${M(cf * 10)}.`, 'Revenue is already behind the cash flow.')] };
});

// ---- WACC and beta ----
const BT = x => N(x);
T('wacc-ke', 'dcf.wacc', 5, () => {
  const f = R([2, 3, 4, 5]), b = R([.5, 1, 1.5, 2]), e = R([4, 5, 6]), k = f + b * e, m = f + e;
  if (!Number.isInteger(k) || b === 1 && Math.random() < .7) return;
  return { lead: `What return do shareholders of ${low(co())} need?`, facts: [`Treasuries pay ${f}%.`, `Stocks are expected to earn ${e} percentage points more than Treasuries.`, `The company's beta is ${BT(b)}.`],
    parts: [L('Cost of equity?', '%', k, 'Start with what you could earn with no risk. Then add pay for stock market risk, scaled by how jumpy this stock is.', 'Cost of equity = risk-free rate + beta x equity risk premium', `The extra pay for risk is ${BT(b)} times ${e}%.`, [`${BT(b)} x ${e}% = ${b * e}%.`, `${f}% + ${b * e}% = ${k}%.`], [[b * e, 'capmrf', 'That leaves out the risk-free rate.'], b !== 1 ? [f + e, 'capmbeta', 'That leaves out beta. This stock does not move the same as the market.'] : null, [b * (f + e), 'capmall', 'That multiplies the risk-free rate by beta too. Beta only scales the extra part.'], b * (f + e) !== f + e && f + b * (e - f) > 0 ? [f + b * (e - f), 'capmsub', 'That subtracts Treasuries from the premium. The premium is already the extra over Treasuries.'] : null])],
    traps: [tr(`Its bonds pay ${R([5, 6, 7, 8])}%.`, 'That is the cost of its debt. Shareholders want more than lenders.'), ...[R([20, 25])].map(tx9 => tr(`Its tax rate is ${tx9}%.`, 'Paying shareholders does not save tax.', [0, k * (100 - tx9) / 100, 'ketax', 'That takes a tax saving. Only interest saves tax.'])), tr(`The stock is up ${R([12, 18, 24, 30])}% this year.`, 'One year\'s return is not the return people require.')] };
});

T('wacc-w', 'dcf.wacc', 5, () => {
  const w = R([50, 60, 75, 80, 70, 90, 40]), ke = R([8, 9, 10, 12, 14, 15, 16, 20]), t = R([25, 25, 20, 40]), kd = R([4, 5, 8, 10, 12]), ad = kd * (100 - t) / 100, x = w * ke / 100, y = (100 - w) * ad / 100, k = x + y;
  if (![ad, x, y].every(Number.isInteger) || ke <= kd) return;
  return { lead: `${co()} is funded by shareholders and lenders.`, facts: [`Equity is ${w}% of its funding, and debt is the rest.`, `Shareholders want ${ke}%.`, `Its debt costs ${kd}% before tax.`, tt(t)],
    parts: [
      L('After-tax cost of debt?', '%', ad, 'Interest lowers the tax bill, so the government pays part of it.', 'After-tax cost of debt = interest rate x (1 - tax rate)', `Take ${t}% off ${kd}%.`, [`${kd}% x ${100 - t}% = ${ad}%.`], [[kd, 'kdtax', 'That is before the tax saving.'], [kd * t / 100, 'taxpiece', 'That is the tax saved. The cost is the other part.']]),
      L('Blended cost of capital?', '%', k, 'Each group wants its own return. Weight each one by how much of the money it put in.', 'WACC = equity share x cost of equity + debt share x after-tax cost of debt', `The equity piece is ${w}% of ${ke}%.`, [`Equity: ${w}% x ${ke}% = ${x}%.`, `Debt: ${100 - w}% x ${ad}% = ${y}%.`, `Total: ${k}%.`], [[x + (100 - w) * kd / 100, 'kdtax', 'That uses the cost of debt before tax. Interest saves tax.'], [(ke + ad) / 2, 'waccavg', 'That is a simple average. Weight each one by its share.'], [(100 - w) * ke / 100 + w * ad / 100, 'waccflip', 'That has the weights swapped.']])],
    traps: [tr(`The cash in its bank account earns ${R([1, 2, 3])}%.`, 'What its cash earns is not what its investors require.'), tr(`It pays a ${R([2, 3, 4])}% dividend yield.`, 'The dividend is only part of what shareholders expect, and you already have the full cost.'), tr(`Its return on capital is ${R([11, 13, 17, 18])}%.`, 'That is what it earns, not what it costs. You compare the two.')] };
});

T('wacc-mv', 'dcf.wacc', 4, () => {
  const w = R([50, 60, 75, 80]), tot = R([500, 1000, 2000, 1500, 800]), eq = tot * w / 100, d = tot - eq, ke = R([8, 10, 12, 15, 16]), t = R([25, 20]), kd = R([4, 5, 8, 10]), ad = kd * (100 - t) / 100, x = w * ke / 100, y = (100 - w) * ad / 100, k = x + y, bk = R([150, 200, 250, 350, 450]);
  if ((100 - w) * ke / 100 + w * ad / 100 === x) return;
  if (![ad, x, y].every(Number.isInteger) || ke <= kd || bk === eq || !okM(eq) || !okM(d) || bk > eq) return;
  return { lead: `Work out the blended cost of capital for ${low(co())}.`, facts: mix([`Its shares are worth ${M(eq)} in the market.`, `It has ${M(d)} of debt.`, `Shareholders want ${ke}%.`, `Its debt costs ${kd}% before tax.`, tt(t)]),
    parts: [
      L('What share of its funding is equity?', '%', w, 'Use what the pieces are worth today, because that is what an investor would have to put in now.', 'Equity share = market value of equity / (market value of equity + debt)', `Total funding is ${M(eq)} + ${M(d)}.`, [`${M(eq)} / ${M(tot)} = ${w}%.`], [[100 - w, 'weightflip', 'That is the debt share.'], [eq / d * 100, 'weightde', 'That divides equity by debt. Divide by the total.']]),
      L('Blended cost of capital?', '%', k, 'Weight each group\'s required return by its share, with the debt after tax.', 'WACC = equity share x cost of equity + debt share x cost of debt x (1 - tax rate)', `Debt after tax costs ${kd}% x ${100 - t}%.`, [`Equity: ${w}% x ${ke}% = ${x}%.`, `Debt: ${100 - w}% x ${ad}% = ${y}%.`, `Total: ${k}%.`], [[x + (100 - w) * kd / 100, 'kdtax', 'That uses the cost of debt before tax.'], [(100 - w) * ke / 100 + w * ad / 100, 'waccflip', 'That has the weights swapped.']])],
    traps: [tr(`Its equity is ${M(bk)} on the balance sheet.`, 'Weights use market value, not book value.', [0, bk / (bk + d) * 100, 'bookweight', 'That uses book value. Use what the shares are worth in the market.']), tr(`It has ${M(R([40, 60, 80]))} of accounts payable.`, 'Suppliers do not charge interest, so payables are not part of the funding mix.'), tr(`Its EBITDA is ${M(R([120, 160, 180]))}.`, 'Earnings do not go into the weights.')] };
});

T('wacc-full', 'dcf.wacc', 4, () => {
  const f = R([3, 4, 5]), b = R([1, 1.5, 2]), e = R([4, 5, 6]), ke = f + b * e, w = R([50, 60, 75, 80]), t = R([25, 20]), kd = R([4, 5, 8, 10]), ad = kd * (100 - t) / 100, x = w * ke / 100, y = (100 - w) * ad / 100, k = x + y;
  if (![ke, ad, x, y].every(Number.isInteger) || ke <= kd || b !== 1 && b * e === f + e) return;
  return { lead: `Build the discount rate for ${low(co())} from scratch.`, facts: [`Treasuries pay ${f}%.`, `Its beta is ${BT(b)}.`, `Stocks earn ${e} percentage points more than Treasuries.`, `It is funded ${w}% by equity and ${100 - w}% by debt.`, `Its debt costs ${kd}%.`, tt(t)],
    parts: [
      L('Cost of equity?', '%', ke, 'A safe return first, then extra pay for risk, scaled to this stock.', 'Cost of equity = risk-free rate + beta x equity risk premium', `The extra for risk is ${BT(b)} x ${e}%.`, [`${f}% + ${b * e}% = ${ke}%.`], [[b * e, 'capmrf', 'That leaves out the risk-free rate.'], b !== 1 ? [f + e, 'capmbeta', 'That leaves out beta. This stock does not move the same as the market.'] : null, [b * (f + e), 'capmall', 'That multiplies the risk-free rate by beta too.'], [f + b * (e - f), 'capmsub', 'That subtracts Treasuries from the premium. It is already the extra over Treasuries.']]),
      L('Blended cost of capital?', '%', k, 'Each group\'s return, weighted by its share, with a tax break on the debt.', 'WACC = equity share x cost of equity + debt share x cost of debt x (1 - tax rate)', `Debt after tax costs ${kd}% x ${100 - t}%.`, [`Equity: ${w}% x ${ke}% = ${x}%.`, `Debt: ${100 - w}% x ${ad}% = ${y}%.`, `Total: ${k}%.`], [[x + (100 - w) * kd / 100, 'kdtax', 'That uses the cost of debt before tax.'], [(100 - w) * ke / 100 + w * ad / 100, 'waccflip', 'That has the weights swapped.']])],
    traps: [tr(`Its P/E is ${R([12, 15, 18, 20])}x.`, 'That matters in a merger. The cost of equity here comes from beta.'), tr(`Revenue grew ${R([5, 10, 15])}%.`, 'Growth goes in the cash flows, not in the discount rate.'), tr(`Its bonds were first sold at ${kd + R([1, 2])}%.`, 'Use what its debt costs today.')] };
});

const BET = [[25, 200, 300, 1.5], [25, 400, 300, 2], [25, 800, 600, 2], [25, 400, 600, 1.5], [20, 500, 400, 2], [20, 250, 400, 1.5], [20, 500, 800, 1.5], [40, 500, 300, 2], [40, 250, 300, 1.5]];
T('wacc-unlev', 'dcf.wacc', 2, () => {
  const [t, d, q, f] = R(BET), u = R([.5, 1, 1.5, 2]), l = u * f;
  if (![.5, 1, 1.5, 2, 2.5, 3].includes(l)) return;
  return { lead: 'You want to know how risky a company\'s business is, with the risk from its debt taken out.', facts: [`Its beta in the market is ${BT(l)}.`, `It has ${M(d)} of debt.`, `Its equity is worth ${M(q)}.`, tt(t)],
    parts: [L('What is its beta without the debt?', 'n', u, 'Debt makes a stock jumpier than the business underneath. Strip that out and the number gets smaller.', 'Unlevered beta = levered beta / (1 + (1 - tax rate) x debt / equity)', `Debt after tax is ${M(d)} x ${100 - t}% = ${M(d * (100 - t) / 100)}. Compare that with ${M(q)} of equity.`, [`${M(d * (100 - t) / 100)} / ${M(q)} = ${BT(f - 1)}, so divide by ${BT(f)}.`, `${BT(l)} / ${BT(f)} = ${BT(u)}.`], [[l * f, 'betaflip', 'That adds debt risk. Taking it out makes beta smaller.'], [l / (1 + d / q), 'betatax', 'That skips the tax part. Multiply debt over equity by one minus the tax rate.'], [l / (f - 1), 'betaone', 'That forgets the 1 in the formula.'], [l, 'betasame', 'That is the beta with the debt still in it.']])],
    traps: [tr(`Treasuries pay ${R([3, 4])}%.`, 'That is for the cost of equity, not for beta.'), tr(`Its debt costs ${R([5, 6, 8])}%.`, 'The interest rate is not part of this formula.'), tr(`Its equity is ${M(q + 100)} on the books.`, 'Use market value.', [0, l / (1 + (100 - t) / 100 * d / (q + 100)), 'betabook', 'That uses book equity. Use market value.'])] };
});

T('wacc-relev', 'dcf.wacc', 3, () => {
  const [t, d, q, f] = R(BET), u = R([.5, 1, 1.5, 2]), l = u * f;
  if (![1, 1.5, 2, 3].includes(l)) return;
  return { lead: `Similar companies tell you how risky the business is. Now add the risk from ${low(co())}'s own debt.`, facts: [`Similar companies average a beta of ${BT(u)} with debt taken out.`, `This company has ${M(d)} of debt.`, `Its equity is worth ${M(q)}.`, tt(t)],
    parts: [L('What beta should you use for this company?', 'n', l, 'Debt has to be paid no matter what, so shareholders feel every bump more. Beta goes up.', 'Levered beta = unlevered beta x (1 + (1 - tax rate) x debt / equity)', `Debt after tax is ${M(d)} x ${100 - t}% = ${M(d * (100 - t) / 100)}. Compare that with ${M(q)} of equity.`, [`${M(d * (100 - t) / 100)} / ${M(q)} = ${BT(f - 1)}, so multiply by ${BT(f)}.`, `${BT(u)} x ${BT(f)} = ${BT(l)}.`], [[u / f, 'betaflip', 'That takes debt risk out. Here you are adding it.'], [u * (1 + d / q), 'betatax', 'That skips the tax part. Multiply debt over equity by one minus the tax rate.'], [u * (f - 1), 'betaone', 'That forgets the 1 in the formula.'], [u, 'betasame', 'That still has no debt in it.']])],
    traps: [tr(`Its own beta jumped by ${BT(R([.5, 1.5]))} last year.`, 'One company\'s own beta is noisy, which is why you use the group.'), tr(`Stocks earn ${R([5, 6])} percentage points more than Treasuries.`, 'That comes in later, for the cost of equity.'), tr(`It has ${M(R([50, 80, 120]))} of accounts payable.`, 'Payables are not debt here.')] };
});

T('wacc-pref', 'dcf.wacc', 1, () => {
  const p = R([20, 25, 40, 50, 80, 100]), k = R([4, 5, 6, 8, 10, 12]), d = p * k / 100, par = R([20, 25, 50, 100]), t = R([20, 25]);
  if (!Number.isInteger(d) || d < 1 || par === p) return;
  return { lead: `${co()} has preferred stock.`, facts: [`The preferred pays ${D(d)} a share every year.`, `The preferred trades at ${D(p)}.`],
    parts: [L('What does the preferred stock cost the company?', '%', k, 'It is a fixed payment forever, so the cost is the payment over the price.', 'Cost of preferred = preferred dividend / market price', `Divide ${D(d)} by ${D(p)}.`, [`${D(d)} / ${D(p)} = ${k}%.`], [[p / d, 'prefflip', 'That is upside down. Put the dividend on top.']])],
    traps: [tr(`Its tax rate is ${t}%.`, 'Preferred dividends are paid after tax, so they save nothing.', [0, k * (100 - t) / 100, 'preftax', 'That takes a tax saving. Preferred dividends are not deductible like interest.']), tr(`The preferred was first sold at ${D(par)}.`, 'Use what it trades at now.', [0, d / par * 100, 'prefpar', 'That uses the original price. Use the price today.']), tr(`Its common stock pays ${D(1)} a share.`, 'Common stock is a different security.')] };
});

T('wacc-chg', 'dcf.wacc', 2, () => {
  const k0 = R([9, 10, 11, 12, 13, 14, 15]), w = R([50, 60, 75, 80]), ke = k0 + R([1, 2, 3, 4]), kd = R([4, 5, 8, 10]), t = R([25, 20]), ad = kd * (100 - t) / 100, x = w * ke / 100, y = (100 - w) * ad / 100, k1 = x + y;
  if (![ad, x, y].every(Number.isInteger) || k1 > k0 + 1 || ke > 20 || kd >= k0 - 1) return;
  return { lead: `${co()} has never had debt. Now it borrows money to buy back stock.`, facts: [`Its cost of capital was ${k0}%, all from equity.`, `It moves to ${100 - w}% debt, which costs ${kd}% before tax.`, `Shareholders now want ${ke}%, because debt adds risk.`, tt(t)],
    parts: [
      L('New blended cost of capital?', '%', k1, 'You swapped some expensive money for cheap money, but the expensive money got a little more expensive.', 'WACC = equity share x new cost of equity + debt share x after-tax cost of debt', `Equity is now ${w}%. Its piece is ${w}% of ${ke}%.`, [`Equity: ${w}% x ${ke}% = ${x}%.`, `Debt: ${100 - w}% x ${ad}% = ${y}%.`, `Total: ${k1}%.`], [[w * k0 / 100 + y, 'keold', 'That uses the old cost of equity. Shareholders want more now that there is debt.'], [x + (100 - w) * kd / 100, 'kdtax', 'That uses the cost of debt before tax.']]),
      C('Change in its cost of capital, in percentage points?', k1 - k0, 'Compare the new blend with where it started.', 'Change = new WACC - old WACC', `It started at ${k0}%.`, [`${k1}% - ${k0}% = ${k1 - k0 === 0 ? 'no change' : (k1 > k0 ? 'up ' : 'down ') + pc(k1 - k0)}.`], [[ke - k0, 'keonly', 'That is only the change in the cost of equity.']], { u: '%' })],
    traps: [tr(`Its stock is up ${R([5, 10, 15])}% this year.`, 'This year\'s stock move is not in the formula.'), tr(`It has ${M(rg(100, 400, 50))} of EBITDA.`, 'EBITDA tells you if it can carry the debt, not what the debt costs.'), tr(`Its rival runs with ${R([20, 30, 40])}% debt.`, 'The rival\'s mix is not this company\'s mix.')] };
});
