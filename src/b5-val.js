// ==================== VALUATION AND MULTIPLES ====================
T('val-ev', 'val.cmp', 5, () => {
  const e = rg(50, 500, 50), m = R([6, 7, 8, 9, 10, 11, 12, 14]), ev = e * m, d = rg(100, 1500, 50), c = rg(50, 400, 50), n = R([10, 20, 25, 40, 50, 100, 200]), eq = ev - d + c, p = eq / n, mx = m + R([3, 4, 6]);
  if (c === d || eq < ev * .3 || !Number.isInteger(p) || p < 5 || p > 100) return;
  return { lead: `You are pricing ${low(co())} off similar public companies.`, facts: [`Similar companies trade at a median of ${m}x EBITDA.`, ...mix([`It has ${M(e)} of EBITDA.`, `It has ${M(d)} of debt.`, `It has ${M(c)} of cash.`, `It has ${N(n)}M diluted shares.`])],
    parts: [
      L('What is the whole business worth?', 'M', ev, 'EBITDA belongs to lenders and shareholders together, so a multiple of it gives you the whole business.', 'Enterprise value = EBITDA x multiple', `Multiply ${M(e)} by ${m}.`, [`${M(e)} x ${m} = ${M(ev)}.`]),
      L('What is the equity worth?', 'M', eq, 'Shareholders come after lenders, and they own the cash.', 'Equity value = enterprise value - debt + cash', `Take ${M(d)} of debt off ${M(ev)}.`, [`${M(ev)} - ${M(d)} + ${M(c)} = ${M(eq)}.`], [[ev + d - c, 'bridgeflip', 'That goes the wrong way. Debt comes off and cash goes on.'], [ev - d, 'bridgecash', 'That skips the cash.'], [ev - d - c, 'bridgecashx', 'That subtracts the cash. Shareholders own it, so add it.'], [ev, 'bridgeskip', 'That is the whole business. Lenders get paid first.']]),
      L('What is that per share?', '$', p, 'Split the equity across every share.', 'Implied price = equity value / diluted shares', `Divide ${M(eq)} by ${N(n)}M.`, [`${M(eq)} / ${N(n)}M = ${D(p)}.`], [[ev / n, 'pershareev', 'That divides the whole business by shares. Shareholders only get the equity.']])],
    traps: [tr(`The most expensive one trades at ${mx}x.`, 'One outlier is why you use the median.', [0, e * mx, 'outlier', 'That uses the most expensive company. The median is the fair middle.']), tr(`It has ${M(e * R([.2, .4]))} of net income.`, 'You were given an EBITDA multiple, so net income does not go with it.'), tr(`Its stock trades at ${D(p + R([5, 10]))} now.`, 'The current price is what you compare your answer with.')] };
});

T('val-pe', 'val.cmp', 4, () => {
  const n = R([20, 25, 50, 100, 200]), eps = R([1, 2, 3, 4, 5, 6]), ni = n * eps, pe = R([8, 10, 12, 15, 20]), p = eps * pe, d = rg(100, 600, 50), m = R([6, 7, 9, 11]), e = ni * R([2, 3]);
  return { lead: `You are pricing ${low(co())} off its earnings.`, facts: mix([`Net income is ${M(ni)}.`, `It has ${N(n)}M diluted shares.`, `Similar companies trade at ${pe}x earnings.`]),
    parts: [
      L('Earnings per share?', '$', eps, 'Net income already belongs to shareholders. Split it across the shares.', 'Earnings per share = net income / diluted shares', `Divide ${M(ni)} by ${N(n)}M.`, [`${M(ni)} / ${N(n)}M = ${D(eps)}.`], [[n / ni, 'epsflip', 'That divides shares by income. Put income on top.']]),
      L('What share price does that suggest?', '$', p, 'This multiple is on earnings after interest, so it takes you straight to the stock price.', 'Implied price = earnings per share x P/E', `Multiply ${D(eps)} by ${pe}.`, [`${D(eps)} x ${pe} = ${D(p)}.`], [[ni * pe, 'pewhole', 'That is the value of all the shares together, in millions. The question is per share.']])],
    traps: [tr(`It has ${M(d)} of debt.`, 'Earnings are already after interest, so the debt is already accounted for.', [1, (ni * pe - d) / n, 'pedebt', 'That subtracts debt. Net income is already after interest, so this multiple goes straight to equity.'], [1, (ni * pe + d) / n, 'pedebtx', 'That adds debt. This multiple goes straight to equity.']), tr(`Similar companies trade at ${m}x EBITDA, and it has ${M(e)} of EBITDA.`, 'Mixing two methods gives you nothing. The question starts from earnings.', [1, e * m / n, 'peevmix', 'That prices it on EBITDA. This question starts from earnings, and EBITDA would need a debt adjustment too.']), tr(`It pays a dividend of ${D(1)} a share.`, 'A dividend is how earnings get used. It does not change them.', [0, eps - 1, 'epsdiv', 'That takes the dividend off earnings. Dividends are paid out of earnings.'])] };
});

T('val-med', 'val.cmp', 3, () => {
  const md = R([8, 9, 10, 11, 12]), lo = mix([md - 1, md - 2, md - 3]).slice(0, 2), hi = [md + R([1, 2]), md + R([9, 10, 11, 12, 13])], all = [...lo, md, ...hi], av = all.reduce((a, b) => a + b) / 5, e = rg(50, 500, 50), nm = mix(['Company A', 'Company B', 'Company C', 'Company D', 'Company E']).sort(), v = mix(all);
  if (!Number.isInteger(av * 2) || av === md) return;
  return { lead: `You picked five public companies to value ${low(co())}, which has ${M(e)} of EBITDA.`, facts: nm.map((x, i) => [`${x}, multiple of EBITDA`, v[i] + 'x']),
    parts: [
      L('What is the median multiple?', 'x', md, 'Line them up from low to high and take the one in the middle. One crazy company cannot move it.', 'Median = the middle value once they are in order', `In order: ${all.slice().sort((a, b) => a - b).slice(0, 2).map(x => x + 'x').join(', ')}, and so on up.`, [`In order: ${all.slice().sort((a, b) => a - b).map(x => x + 'x').join(', ')}.`, `The middle one is ${md}x.`], [[av, 'meanmed', 'That is the average. One very high company pulls it up.'], ...(v[2] !== md ? [[v[2], 'unsorted', 'That is the middle of the list as given. Put them in order first.']] : [])]),
      L('What is the business worth at the median?', 'M', e * md, 'Apply the middle multiple to your company\'s own EBITDA.', 'Enterprise value = EBITDA x median multiple', `Multiply ${M(e)} by ${md}.`, [`${M(e)} x ${md} = ${M(e * md)}.`], [[e * av, 'meanmed', 'That uses the average multiple.']])],
    traps: [tr(['A sixth company, with negative EBITDA', 'no multiple'], 'Negative EBITDA gives you no usable multiple, so it stays out.'), tr(['Company C\'s revenue', M(rg(300, 900, 100))], 'Size helps you pick comparable companies. It does not change the median.'), tr(['Your company\'s net income', M(R([20, 30, 40]))], 'These are EBITDA multiples, so they go on EBITDA.')] };
});

T('val-range', 'val.cmp', 3, () => {
  const lo = R([6, 7, 8, 9]), hi = lo + R([2, 3, 4]), e = rg(50, 300, 50), nd = rg(100, 1200, 50), n = R([10, 20, 25, 50, 100]), a = (e * lo - nd) / n, b = (e * hi - nd) / n;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 5 || b > 100) return;
  return { lead: `You want a price range for ${low(co())}, not one number.`, facts: [`Most similar companies trade between ${lo}x and ${hi}x EBITDA.`, ...mix([`It has ${M(e)} of EBITDA.`, `Net debt is ${M(nd)}.`, `It has ${N(n)}M diluted shares.`])],
    parts: [
      L('Share price at the low end?', '$', a, 'Go from the whole business, to the equity, to one share.', 'Price = (EBITDA x multiple - net debt) / shares', `The whole business at the low end is ${M(e)} x ${lo}.`, [`${M(e * lo)} - ${M(nd)} = ${M(e * lo - nd)} of equity.`, `Divided by ${N(n)}M = ${D(a)}.`], [[e * lo / n, 'bridgeskip', 'That skips the net debt.'], [(e * lo + nd) / n, 'bridgeflip', 'That adds net debt. Lenders get paid first.']]),
      L('Share price at the high end?', '$', b, 'The net debt stays the same, so all of the extra value goes to shareholders.', 'Price = (EBITDA x multiple - net debt) / shares', `The whole business at the high end is ${M(e)} x ${hi}.`, [`${M(e * hi)} - ${M(nd)} = ${M(e * hi - nd)} of equity.`, `Divided by ${N(n)}M = ${D(b)}.`], [[e * hi / n, 'bridgeskip', 'That skips the net debt.'], [a * hi / lo, 'rangescale', 'That scales the low price up with the multiple. The net debt does not grow, so the price moves by more.']])],
    traps: [tr(`One company in the group trades at ${hi + 8}x.`, 'It is outside the range most companies trade in.', [1, (e * (hi + 8) - nd) / n, 'outlier', 'That uses the outlier.']), tr(`It has ${M(R([150, 250, 350]))} of accounts payable.`, 'Payables are not debt, and you were already given net debt.'), tr(`Its stock is at ${D(a + 1)} today.`, 'Today\'s price is what you compare the range with.')] };
});

T('val-prec', 'val.cmp', 4, () => {
  const p = R([10, 20, 30, 40, 50, 60, 80]), pr = R([20, 25, 30, 40, 50]), op = p * (100 + pr) / 100, n = R([10, 20, 50, 100]), eq = op * n, d = rg(50, 900, 50), c = rg(50, 300, 50), ev = eq + d - c, m = R([7, 8, 9, 10, 11, 12, 14]), e = ev / m;
  if (c === d || !Number.isInteger(op) || !okM(e) || eq < 200) return;
  return { lead: `${co()} is getting bought.`, facts: [`Its stock was at ${D(p)} before the news.`, `The buyer pays a ${pr}% premium.`, ...mix([`There are ${N(n)}M diluted shares.`, `It has ${M(d)} of debt and ${M(c)} of cash.`, `It has ${M(e)} of EBITDA.`])],
    parts: [
      L('Offer price per share?', '$', op, 'A premium is extra on top of where the stock was before anyone knew.', 'Offer price = price before the news x (1 + premium)', `${pr}% of ${D(p)} goes on top of ${D(p)}.`, [`${D(p)} + ${D(op - p)} = ${D(op)}.`], [[op - p, 'premonly', 'That is just the premium. Add it to the stock price.'], [p * (100 - pr) / 100, 'premsign', 'That takes the premium off. The buyer pays more than the market price.']]),
      L('What enterprise value is the buyer paying?', 'M', ev, 'The buyer pays the shareholders, takes on the debt, and gets the cash.', 'Purchase enterprise value = offer price x shares + debt - cash', `The shares cost ${D(op)} x ${N(n)}M.`, [`${D(op)} x ${N(n)}M = ${M(eq)} for the shares.`, `+ ${M(d)} - ${M(c)} = ${M(ev)}.`], [[p * n + d - c, 'premskip', 'That uses the price before the news. The buyer pays the offer price.'], [eq, 'bridgeskip', 'That is only the shares. The buyer takes on the debt and gets the cash too.'], [eq - d + c, 'brflip', 'That goes the wrong way. Going from the shares up to the whole business, debt goes on and cash comes off.']]),
      L('What multiple of EBITDA is that?', 'x', m, 'EBITDA belongs to the whole business, so compare it with the price of the whole business.', 'Transaction multiple = purchase enterprise value / EBITDA', `Divide ${M(ev)} by ${M(e)}.`, [`${M(ev)} / ${M(e)} = ${m}x.`], [[eq / e, 'eqebitda', 'That divides the value of the shares by EBITDA. EBITDA goes with the whole business.']])],
    traps: [tr(`The stock hit ${D(p + R([5, 15]))} a year ago.`, 'The premium is measured from the price right before the news.'), tr(`The buyer trades at ${m + R([2, 3, 5])}x EBITDA.`, 'That is the buyer\'s own multiple, not what it is paying.'), tr(`It has ${M(R([30, 60, 70, 90]))} of CapEx a year.`, 'EBITDA multiples do not look at CapEx.')] };
});

T('val-rev', 'val.cmp', 2, () => {
  const r = rg(50, 600, 50), m = R([1.5, 2, 2.5, 3, 4, 5, 6, 8]), ev = r * m, c = rg(50, 300, 50), n = R([20, 25, 50, 100]), p = (ev + c) / n, ls = R([20, 30, 40, 60]);
  if (!Number.isInteger(p) || p < 4 || p > 100) return;
  return { lead: `${R(['A young software company', 'A biotech tools startup', 'A drone startup', 'An online grocery startup'])} is growing fast and losing money.`, facts: mix([`Revenue is ${M(r)}.`, `Similar companies trade at ${X(m)} revenue.`, `It has ${M(c)} of cash and no debt.`, `It has ${N(n)}M diluted shares.`]),
    parts: [
      L('Enterprise value?', 'M', ev, 'With no profit to work with, you go up the income statement to a number that is positive.', 'Enterprise value = revenue x multiple', `Multiply ${M(r)} by ${m}.`, [`${M(r)} x ${m} = ${M(ev)}.`], [[ev + c, 'cashearly', 'That adds the cash already. This part is only the business.']]),
      L('What is that per share?', '$', p, 'Shareholders own the business plus the cash in the bank.', 'Price = (enterprise value + cash) / shares', `Add ${M(c)} of cash to ${M(ev)}.`, [`${M(ev)} + ${M(c)} = ${M(ev + c)} of equity.`, `Divided by ${N(n)}M = ${D(p)}.`], [[ev / n, 'bridgecash', 'That skips the cash, which belongs to shareholders.'], [(ev - c) / n, 'bridgecashx', 'That subtracts the cash. Shareholders own it, so add it.']])],
    traps: [tr(`It lost ${M(ls)} last year.`, 'A loss is why you use revenue. It does not go into the math.', [0, ev - ls, 'losssub', 'That subtracts the loss. The revenue multiple already reflects it.']), tr(`Revenue grew ${R([30, 40, 50])}%.`, 'Fast growth is already why the multiple is what it is.'), tr(`Investors have put in ${M(rg(100, 500, 100))} so far.`, 'What was put in is not what it is worth.')] };
});

T('val-fwd', 'val.cmp', 3, () => {
  const e = rg(50, 400, 10), g = R([10, 20, 25, 50]), f = e * (100 + g) / 100, m1 = R([6, 7, 8, 9, 10, 12]), ev = f * m1, m0 = ev / e;
  if (!okM(f) || !Number.isInteger(m0 * 2)) return;
  return { lead: `${co()} is growing, so this year's multiple and next year's are different.`, facts: mix([`Enterprise value is ${M(ev)}.`, `EBITDA this year is ${M(e)}.`, `EBITDA should grow ${g}% next year.`]),
    parts: [
      L('Multiple of this year\'s EBITDA?', 'x', m0, 'It is the price divided by what the business earns now.', 'Multiple = enterprise value / EBITDA', `Divide ${M(ev)} by ${M(e)}.`, [`${M(ev)} / ${M(e)} = ${X(m0)}.`]),
      L('Next year\'s EBITDA?', 'M', f, 'Growth goes on top of this year\'s number.', 'Next year = this year x (1 + growth)', `${g}% of ${M(e)} goes on top of ${M(e)}.`, [`${M(e)} + ${M(f - e)} = ${M(f)}.`], [[f - e, 'growthonly', 'That is only the growth. Add it to this year.']]),
      L('Multiple of next year\'s EBITDA?', 'x', m1, 'The price today stays the same. Only the EBITDA you divide by changes.', 'Forward multiple = enterprise value today / next year\'s EBITDA', `Divide ${M(ev)} by ${M(f)}.`, [`${M(ev)} / ${M(f)} = ${X(m1)}.`], [[m0, 'fwdsame', 'That is this year\'s multiple. EBITDA is higher next year, so the multiple is lower.'], [ev * (100 + g) / 100 / e, 'fwdgrow', 'That grows the price instead of the EBITDA.']])],
    traps: [tr(`EBITDA was ${M(e - R([10, 20]))} last year.`, 'Last year is not in either multiple.'), tr(`It has ${M(rg(150, 450, 50))} of net debt.`, 'Enterprise value already includes it.'), tr(`Its tax rate is ${R([20, 25])}%.`, 'EBITDA is before tax.')] };
});

// ---- how multiples work ----
T('val-margin', 'val.mul', 4, () => {
  const r = rg(200, 1500, 100), em = R([10, 15, 20, 25]), dm = R([5, 10]), e = r * (em + dm) / 100, m = R([5, 6, 7, 7.5, 8, 9, 10, 12]), ev = e * m, c = rg(50, 300, 50), d = rg(100, 900, 50), eq = ev - d + c;
  if (c === d || eq < 200 || !okM(eq)) return;
  const ls = R([40, 60, 80, 90, 120]);
  return { lead: `You only have percentages for ${low(co())}, which reports under U.S. GAAP.`, facts: [`Revenue is ${M(r)}.`, `Its operating margin is ${em}%, and D&A is ${dm}% of revenue.`, ...mix([`Equity value is ${M(eq)}.`, `Debt is ${M(d)}.`, `Cash is ${M(c)}.`])],
    parts: [
      L('EBITDA?', 'M', e, 'Operating income has D&A taken out. Add that slice of revenue back.', 'EBITDA = revenue x (operating margin + D&A share)', `${em}% + ${dm}% = ${em + dm}% of revenue.`, [`${M(r)} x ${em + dm}% = ${M(e)}.`], [[r * em / 100, 'nida', 'That is operating income. Add back D&A.'], [r * (em - dm) / 100, 'dasub', 'That subtracts D&A. It was already taken out of operating income.']]),
      L('Enterprise value?', 'M', ev, 'Get to the value of the whole business before you compare it with EBITDA.', 'Enterprise value = equity value + debt - cash', `Add ${M(d)} of debt to ${M(eq)}.`, [`${M(eq)} + ${M(d)} - ${M(c)} = ${M(ev)}.`], [[eq + d, 'brcash', 'That skips the cash.'], [eq - d + c, 'brflip', 'That goes the wrong way. Going from the shares up to the whole business, debt goes on and cash comes off.'], [eq + d + c, 'brcashx', 'That adds the cash. It comes off.']]),
      L('Multiple of EBITDA?', 'x', m, 'Whole business on top, and the earnings of the whole business underneath.', 'Multiple = enterprise value / EBITDA', `Divide ${M(ev)} by ${M(e)}.`, [`${M(ev)} / ${M(e)} = ${X(m)}.`], [[eq / e, 'eqebitda', 'That uses equity value. EBITDA goes with the whole business.'], [ev / (r * em / 100), 'nida', 'That divides by operating income.']])],
    traps: [tr(`It has ${M(ls)} of operating lease liabilities, and the rent is already in its costs.`, 'The rent already lowered EBITDA, so adding the liability would count it twice.', [1, ev + ls, 'oplease', 'That adds the operating leases. Their rent already lowered EBITDA.']), tr(`CapEx is ${R([5, 10, 15])}% of revenue.`, 'EBITDA does not see CapEx.'), tr(`Its tax rate is ${R([20, 25])}%.`, 'EBITDA is before tax.')] };
});

T('val-div', 'val.mul', 4, () => {
  const e = rg(100, 600, 50), m = R([8, 10, 12, 14, 15]), a = rg(20, 200, 10), k = R([2, 3, 4, 5, 6, 8, 16, 18, 20]), v0 = e * m, pr = a * k, v1 = v0 - pr, e1 = e - a, m1 = v1 / e1;
  if (k === m || a > e / 2 || !Number.isInteger(m1 * 2) || !okM(v1)) return;
  return { lead: `${co()} sells one of its divisions and keeps the cash. Ignore taxes, and assume its equity value stays the same.`, facts: [`The company has ${M(e)} of EBITDA and trades at ${m}x.`, `The division earns ${M(a)} of that EBITDA.`, `It sells for ${k}x its own EBITDA.`],
    parts: [
      L('Enterprise value after the sale?', 'M', v1, 'Part of the business just turned into cash, and cash is not part of enterprise value.', 'New enterprise value = old enterprise value - sale price', `The company was worth ${M(e)} x ${m}. The division sold for ${M(a)} x ${k}.`, [`${M(v0)} - ${M(pr)} = ${M(v1)}.`], [[v0, 'divnochange', 'It does change. An operating business was swapped for cash, and cash does not count.'], [v0 - a * m, 'divownmult', 'That takes the division out at the company\'s multiple. It sold at its own multiple.'], [v0 + pr, 'divsign', 'That adds the cash. Enterprise value leaves cash out.']]),
      L('What multiple does it trade at now?', 'x', m1, 'Selling something at a lower multiple than your own makes what is left look better, and the other way around.', 'New multiple = new enterprise value / remaining EBITDA', `Remaining EBITDA is ${M(e)} minus ${M(a)}.`, [`${M(v1)} / ${M(e1)} = ${X(m1)}.`, k < m ? 'It sold below its own multiple, so the rest goes up.' : 'It sold above its own multiple, so the rest goes down.'], [[m, 'divsame', 'That is the old multiple. The division sold at a different one, so the average changes.'], [v1 / e, 'divebitda', 'That still counts the division\'s EBITDA, which is gone.'], [v0 / e1, 'divev', 'That still counts the division\'s value, which is now cash.']])],
    traps: [tr(`The company has ${M(rg(200, 900, 100))} of debt.`, 'The debt does not change, and enterprise value already covers it.'), tr(`The division has ${M(a * 5)} of revenue.`, 'It sold on a multiple of EBITDA.'), tr(`It bought the division years ago for ${M(R([150, 250, 350, 450]))}.`, 'What it once paid does not matter to its value today.')] };
});

T('val-nd', 'val.mul', 2, () => {
  const mk = () => { const pe = R([10, 12, 15, 20]), ni = rg(40, 200, 10), m = R([6, 8, 9, 10, 12, 15]), e = rg(60, 400, 10); return { pe, ni, m, e, eq: pe * ni, ev: m * e, nd: m * e - pe * ni }; }, a = mk(), b = mk();
  if (a.ni > a.e * .5 || b.ni > b.e * .5 || a.nd > a.e * 6 || b.nd > b.e * 6) return;
  if (a.nd < 50 || b.nd < 50 || a.nd === b.nd || a.nd > a.eq * 1.5 || b.nd > b.eq * 1.5) return;
  const p = (z, w) => L(`${w}'s net debt?`, 'M', z.nd, 'One multiple gives you the shareholders\' piece. The other gives you the whole business. The gap is what lenders are owed, less the cash.', 'Net debt = EBITDA multiple x EBITDA - P/E x net income', `Its equity is worth ${z.pe} x ${M(z.ni)}. The whole business is worth ${z.m} x ${M(z.e)}.`, [`Whole business ${M(z.ev)} - equity ${M(z.eq)} = ${M(z.nd)}.`], [[z.ev, 'ndev', 'That is the whole business. Take off the equity.'], [z.eq, 'ndeq', 'That is the equity. Compare it with the whole business.'], [z.ev + z.eq, 'ndsum', 'That adds them. The gap between them is the net debt.']]);
  return { lead: 'Two companies, and nobody tells you how much debt they have. Neither one has preferred stock.', facts: [`Company A trades at ${a.pe}x earnings with ${M(a.ni)} of net income.`, `Company A trades at ${a.m}x EBITDA with ${M(a.e)} of EBITDA.`, `Company B trades at ${b.pe}x earnings with ${M(b.ni)} of net income.`, `Company B trades at ${b.m}x EBITDA with ${M(b.e)} of EBITDA.`],
    parts: [p(a, 'Company A'), p(b, 'Company B')],
    traps: [tr(`Company A has ${M(rg(500, 1500, 100))} of revenue.`, 'Neither multiple is based on revenue.'), tr(`Company B grew ${R([5, 10, 15])}% last year.`, 'Growth helps explain a multiple. It is not needed here.'), tr(`Company A spends ${M(R([25, 35, 45, 55]))} a year on CapEx.`, 'CapEx is not in earnings or EBITDA.')] };
});

T('val-pref', 'val.mul', 1, () => {
  const i = R([20, 40, 60, 80]), r = R([5, 8, 10]), d = i * 100 / r, p = 40 * R([2, 3, 4, 5, 6, 8]), o = p + i, ni = p * .75, g = R([10, 15, 20, 30]), pe = R([10, 12, 15, 20]), com = ni - g, eq = com * pe;
  if (g > ni / 3 || !okM(eq) || !okM(com) || !okM(d) || !okM(o)) return;
  return { lead: `The numbers for ${low(co())} do not quite add up, and you want to know why.`, facts: mix([`Operating income is ${M(o)}.`, `It has ${M(d)} of debt at ${r}%.`, `Equity value is ${M(eq)}, and it trades at ${pe}x earnings.`, 'The tax rate is 25%.']),
    parts: [
      L('What should net income be, from operating income down?', 'M', ni, 'Walk down the income statement: lenders first, then taxes.', 'Net income = (operating income - interest) x (1 - tax rate)', `Interest is ${r}% of ${M(d)}.`, [`${M(o)} - ${M(i)} = ${M(p)}.`, `After 25% tax: ${M(ni)}.`], [[o * .75, 'intmiss', 'That skips interest.'], [p, 'tax', 'That is before tax.']]),
      L('What earnings does the P/E say common shareholders get?', 'M', com, 'P/E compares what common shareholders own with what they earn.', 'Earnings to common = equity value / P/E', `Divide ${M(eq)} by ${pe}.`, [`${M(eq)} / ${pe} = ${M(com)}.`], [[ni, 'prefsame', 'That is the number you built from operating income. Work this one out from the P/E.']]),
      L('How much is going to someone else, most likely as preferred dividends?', 'M', g, 'If profit is missing between net income and common shareholders, somebody stands in line ahead of them.', 'Preferred dividends = net income - earnings to common', `Compare ${M(ni)} with ${M(com)}.`, [`${M(ni)} - ${M(com)} = ${M(g)}.`, 'So there is preferred stock, and enterprise value is higher than equity and debt suggest.'])],
    traps: [tr(`It has ${M(R([50, 100, 150]))} of cash that earns nothing.`, 'Cash that earns nothing does not change net income.'), tr(`CapEx is ${M(R([35, 45, 55, 65]))}.`, 'CapEx does not hit net income.'), tr(`Its stock is up ${R([10, 15])}% this year.`, 'The price move is already in the equity value.')] };
});

T('val-pe2', 'val.mul', 4, () => {
  const n = R([20, 50, 100, 200]), eps = R([2, 3, 4, 5]), pe = R([8, 10, 12, 15, 20]), p = eps * pe, ni = n * eps, pd = R([0, 0, 1]) * R([10, 20, 30]), rep = ni + pd, d = rg(100, 900, 100);
  if (p > 100) return;
  return { lead: `Work out what investors are paying for ${low(co())}'s earnings.`, facts: mix([`The stock is at ${D(p)}.`, `There are ${N(n)}M diluted shares.`, `Net income is ${M(rep)}.`, ...(pd ? [`Preferred dividends are ${M(pd)}.`] : [])]),
    parts: [
      L('Earnings per share?', '$', eps, 'Count only the earnings that belong to common shareholders.', 'Earnings per share = (net income - preferred dividends) / diluted shares', pd ? `Take ${M(pd)} off ${M(rep)} first.` : `Divide ${M(rep)} by ${N(n)}M.`, [pd ? `${M(rep)} - ${M(pd)} = ${M(ni)} for common.` : null, `${M(ni)} / ${N(n)}M = ${D(eps)}.`].filter(Boolean), [pd ? [rep / n, 'epspref', 'That skips the preferred dividends, which get paid before common shareholders.'] : null]),
      L('P/E multiple?', 'x', pe, 'How many years of today\'s earnings does one share cost?', 'P/E = share price / earnings per share', `Divide ${D(p)} by ${D(eps)}.`, [`${D(p)} / ${D(eps)} = ${pe}x.`], [[eps / p * 100, 'peflip', 'That is the earnings yield, the P/E upside down.']]),
      L('Equity value?', 'M', p * n, 'You can get there two ways: price times shares, or P/E times earnings.', 'Equity value = share price x diluted shares', `Multiply ${D(p)} by ${N(n)}M.`, [`${D(p)} x ${N(n)}M = ${M(p * n)}.`], [[p * n + d, 'eqdebt2', 'That adds debt. Equity value is only the shares.']])],
    traps: [tr(`It has ${M(d)} of debt.`, 'Earnings are after interest and P/E is about equity, so debt stays out.'), tr(`It paid ${M(R([15, 25, 35, 45]))} of common dividends.`, 'Common dividends are paid to the same shareholders. They do not reduce their earnings.'), tr(`Revenue is ${M(ni * R([5, 10]))}.`, 'P/E uses the bottom line, not the top.')] };
});

T('val-ebit', 'val.mul', 3, () => {
  const e = rg(60, 500, 10), m = R([5, 6, 7, 7.5, 8, 9, 10]), ev = e * m, m2 = m + R([1, 1.5, 2, 2.5, 3, 4, 5]), o = ev / m2, da = e - o;
  if (!okM(o) || !okM(ev) || da < 10) return;
  return { lead: `${R(['A trucking company', 'A cable company', 'A chemicals company', 'A paper mill'])} owns a lot of equipment, so its two multiples look very different.`, facts: mix([`Enterprise value is ${M(ev)}.`, `Operating income is ${M(o)}.`, `D&A is ${M(da)}.`]),
    parts: [
      L('Multiple of EBITDA?', 'x', m, 'EBITDA ignores the cost of equipment wearing out, so it is the bigger number.', 'EV / EBITDA = enterprise value / (operating income + D&A)', `EBITDA is ${M(o)} + ${M(da)}.`, [`EBITDA is ${M(e)}.`, `${M(ev)} / ${M(e)} = ${X(m)}.`], [[m2, 'multebit', 'That divides by operating income. Add back D&A first.']]),
      L('Multiple of operating income?', 'x', m2, 'Operating income counts equipment wearing out as a real cost, so it is smaller and the multiple is higher.', 'EV / EBIT = enterprise value / operating income', `Divide ${M(ev)} by ${M(o)}.`, [`${M(ev)} / ${M(o)} = ${X(m2)}.`], [[m, 'multebitda', 'That divides by EBITDA. This one wants operating income.'], [ev / (o - da), 'ebitda2x', 'That takes D&A out again. Operating income is already after it.']])],
    traps: [tr(`CapEx is ${M(da + R([10, 20]))}.`, 'Neither multiple uses CapEx directly.'), tr(`It has ${M(Math.max(50, Math.floor(ev * R([.3, .5]) / 100) * 100))} of debt.`, 'Enterprise value already includes it.'), tr(`Interest is ${M(R([15, 25, 35]))}.`, 'Both measures are before interest.')] };
});

T('val-roll', 'val.mul', 3, () => {
  const e = rg(10, 100, 10), a = R([5, 6, 7, 8]), b = a + R([2, 3, 4, 5, 6]), s = R([5, 10, 15, 20]);
  return { lead: `A company that trades at ${b}x EBITDA keeps buying small competitors. The market values their EBITDA the same as its own once it owns them.`, facts: [`It buys one with ${M(e)} of EBITDA.`, `It pays ${a}x for it.`],
    parts: [
      L('What does it pay?', 'M', e * a, 'Small companies sell for less per dollar of EBITDA.', 'Price = target\'s EBITDA x purchase multiple', `Multiply ${M(e)} by ${a}.`, [`${M(e)} x ${a} = ${M(e * a)}.`], [[e * b, 'rollown', 'That uses the buyer\'s own multiple. It pays the lower one.']]),
      L('How much value does this deal create the day it closes?', 'M', e * (b - a), 'The same EBITDA is worth more inside the bigger company. The gap between the two multiples is the gain.', 'Value created = target\'s EBITDA x (buyer\'s multiple - purchase multiple)', `Each dollar of EBITDA goes from ${a}x to ${b}x.`, [`Worth ${M(e)} x ${b} = ${M(e * b)} inside the buyer.`, `${M(e * b)} - ${M(e * a)} = ${M(e * (b - a))}.`], [[e * b, 'rollgross', 'That is what it is worth now. Take off what it paid.'], [b - a, 'rollgap', 'That is the gap in multiples. Multiply it by the EBITDA.']])],
    traps: [tr(`The buyer already has ${M(e * 10)} of EBITDA.`, 'Its own EBITDA was already valued at its own multiple.', [1, e * 11 * (b - a), 'rollall', 'That applies the gap to all of the EBITDA. Only the target\'s EBITDA changes multiples.']), tr(`The target has ${M(e * s)} of revenue.`, 'The deal is priced on EBITDA.'), tr(`It has done ${s} deals like this.`, 'Past deals do not change this one.')] };
});

// ---- other methods ----
T('val-sotp', 'val.oth', 3, () => {
  const a = rg(50, 400, 50), b = rg(50, 300, 50), m = R([6, 7, 8, 9]), n = R([12, 14, 15, 16, 18]), nd = rg(100, 1200, 50), s = R([20, 25, 50, 100]), ev = a * m + b * n, p = (ev - nd) / s, w = R([['a chemicals business', 'a specialty coatings business'], ['a printing business', 'a software business'], ['a grocery business', 'a payments business'], ['a trucking business', 'a logistics software business']]);
  if (!Number.isInteger(p) || p < 5 || p > 100 || a === b) return;
  if ((a + b) * (m + n) / 2 === b * n || (a + b) * (m + n) / 2 === a * m) return;
  const cc = R([5, 10, 15]);
  return { lead: `One company owns two very different businesses.`, facts: [`It owns ${w[0]} with ${M(a)} of EBITDA. Similar ones trade at ${m}x.`, `It also owns ${w[1]} with ${M(b)} of EBITDA. Similar ones trade at ${n}x.`, ...mix([`Net debt is ${M(nd)}.`, `It has ${N(s)}M diluted shares.`])],
    parts: [
      L('What are the two businesses worth together?', 'M', ev, 'Price each one the way its own market would, then add them up.', 'Total value = sum of (EBITDA x its own multiple)', `The first is worth ${M(a)} x ${m}.`, [`${M(a * m)} + ${M(b * n)} = ${M(ev)}.`], [[(a + b) * m, 'sotplow', 'That uses the lower multiple for both.'], [(a + b) * n, 'sotphigh', 'That uses the higher multiple for both.'], [(a + b) * (m + n) / 2, 'sotpavg', 'That averages the multiples. The businesses are different sizes, so price each one on its own.']]),
      L('What is that per share?', '$', p, 'The net debt sits above shareholders, whichever business it came from.', 'Price = (total value - net debt) / shares', `Take ${M(nd)} off ${M(ev)}.`, [`${M(ev - nd)} / ${N(s)}M = ${D(p)}.`], [[ev / s, 'bridgeskip', 'That skips the net debt.'], [(ev + nd) / s, 'bridgeflip', 'That adds net debt. It comes off.']])],
    traps: [tr(`The two share ${N(cc)}M square feet of office space.`, 'Shared space does not change what each business is worth here.'), tr(`The whole company trades at ${m + 1}x EBITDA today.`, 'That is what the market pays for the mix. You are checking whether the parts are worth more.', [0, (a + b) * (m + 1), 'sotpcur', 'That uses today\'s multiple for the whole company.']), tr(`Its revenue is ${M((a + b) * 5)}.`, 'You are using EBITDA multiples.')] };
});

T('val-liq', 'val.oth', 2, () => {
  const c = rg(20, 100, 20), ar = rg(50, 300, 50), iv = rg(50, 300, 50), pe = rg(100, 500, 100), q = R([80, 90]), h = R([40, 50, 60]), z = R([30, 40, 50]), gw = R([100, 150, 200]), l = rg(100, 500, 50), t = c + ar * q / 100 + iv * h / 100 + pe * z / 100, a = t - l;
  if (a < 20) return;
  return { lead: `${R(['A department store', 'A furniture chain', 'A newspaper company', 'A printing company'])} is shutting down and selling everything off.`, facts: [['Cash', M(c)], [`Receivables on the books (you collect ${q}%)`, M(ar)], [`Inventory at cost (sells for ${h}% of that)`, M(iv)], [`Equipment at book value (sells for ${z}% of that)`, M(pe)], ['Goodwill', M(gw)], ['Total owed to lenders and suppliers', M(l)]],
    parts: [
      L('Total raised from selling everything?', 'M', t, 'In a fire sale, ask what a buyer would really pay for each thing on its own.', 'Total = sum of (each asset x the share you recover)', `Cash is worth all of ${M(c)}. Receivables bring in ${q}% of ${M(ar)}.`, [`Cash ${M(c)}, receivables ${M(ar * q / 100)}, inventory ${M(iv * h / 100)}, equipment ${M(pe * z / 100)}.`, `Goodwill brings in nothing. Total: ${M(t)}.`], [[c + ar + iv + pe, 'liqbook', 'That uses full book value. A fire sale brings in less.'], [t + gw, 'liqgw', 'That counts goodwill. Nobody buys it on its own.'], [t - c, 'liqcash', 'That leaves out the cash.']]),
      L('What is left for shareholders?', 'M', a, 'Everyone the company owes gets paid before the owners.', 'Left for shareholders = total raised - total owed', `Take ${M(l)} off ${M(t)}.`, [`${M(t)} - ${M(l)} = ${M(a)}.`], [[t, 'liqdebt', 'That skips what the company owes.']])],
    traps: [tr(['Revenue last year', M(rg(600, 1500, 100))], 'A company that is closing is worth what its assets bring, not what it sold.'), tr(['EBITDA last year', M(R([10, 20, 30]))], 'There is no future EBITDA to pay for.'), tr(['Market value a year ago', M(rg(400, 900, 100))], 'Last year\'s value is gone.')] };
});

T('val-exit', 'val.oth', 2, () => {
  const s = R([20, 25, 30, 40]), sb = rg(200, 1200, 100), g = rg(300, 1500, 100), m = R([6, 7, 8, 10]), nd = rg(100, 800, 100), e = rg(50, 300, 50), core = e * m, st = sb * s / 100, tot = core + st;
  if (!okM(st) || tot - nd < 200) return;
  return { lead: `${R(['A media company', 'A holding company', 'A retailer', 'A telecom company'])} runs its own business and also owns a stake in a public company.`, facts: [`Its own business earns ${M(e)} of EBITDA, and similar ones trade at ${m}x.`, `It owns ${s}% of a public company with a market value of ${M(sb)}.`, `Its own net debt is ${M(nd)}.`],
    parts: [
      L('What is the stake worth?', 'M', st, 'You own a slice, so count a slice.', 'Stake = ownership x equity value of the other company', `Take ${s}% of ${M(sb)}.`, [`${M(sb)} x ${s}% = ${M(st)}.`], [[sb, 'stakefull', 'That is the whole company. It only owns part.']]),
      L('What is its own equity worth, with the stake included?', 'M', tot - nd, 'Shareholders own the business and the stake, after the lenders are paid.', 'Equity value = business value + stake - net debt', `The business alone is ${M(e)} x ${m}.`, [`${M(core)} + ${M(st)} - ${M(nd)} = ${M(tot - nd)}.`], [[core - nd, 'stakeskip', 'That leaves out the stake, which shareholders own too.'], [tot, 'bridgeskip', 'That skips the net debt.'], [core + sb - nd, 'stakefull', 'That counts all of the public company. It only owns part.'], [tot + nd, 'bridgeflip', 'That adds net debt. It comes off.']])],
    traps: [tr(`The public company has ${M(R([150, 250, 350]))} of its own debt.`, 'You were given that company\'s equity value, which is already after its debt.'), tr(`It paid ${M(R([50, 90, 110]))} for the stake years ago.`, 'What it paid does not matter. What it is worth today does.'), tr(`Its own business has ${M(e * 5)} of revenue.`, 'The multiple is on EBITDA.')] };
});
