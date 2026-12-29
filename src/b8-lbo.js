// ==================== LBO ====================
const TGT = ['a car wash chain', 'a dental office chain', 'a packaging company', 'a software company', 'a funeral home chain', 'a uniform supplier', 'a pest control company', 'a school bus operator', 'an industrial parts distributor', 'a frozen food company', 'a gym chain', 'a landscaping company', 'a payroll processor', 'a veterinary clinic chain'], tgt = () => R(TGT);
const IRT = [[1.5, 3, 15], [1.5, 5, 8], [2, 3, 25], [2, 5, 15], [2.5, 3, 35], [2.5, 5, 20], [3, 3, 45], [3, 5, 25], [4, 3, 60], [4, 5, 32]];
// anchor on a pair worth memorizing, never the one being asked
const kIrr = (mo, n) => { const an = (n === 5 ? [[2, 'doubling', 15], [3, 'tripling', 25]] : [[2, 'doubling', 25], [3, 'tripling', 45]]).filter(z => z[0] !== mo); return `You should know a few pairs cold. Over ${n} years, ${an.map(z => `${z[1]} your money is about ${z[2]}% a year`).join(' and ')}. Work out whether this deal is above or below that.`; }, fIrr = 'IRR = multiple of money ^ (1 / years) - 1';
// the first hint gives two pairs. If one of those gets typed, say which deal it belongs to
const irp = (mo, n) => { const v = IRT.find(z => z[0] === mo && z[1] === n)[2], o = IRT.find(z => z[0] === mo && z[1] !== n); return L('Roughly what yearly return is that?', '%', v, kIrr(mo, n), fIrr, `Compare ${X(mo)} over ${n} years with the pairs you know.`, [`${X(mo)} over ${n} years is about ${v}%.`], [[o[2], 'irryears', `That is ${X(mo)} over ${o[1]} years. The hold here is ${n} years.`], [(mo - 1) / n * 100, 'irrsimple', 'That spreads the gain evenly over the years. Growth builds on itself, so the yearly rate is lower.'], ...(n === 5 ? [[2, 15], [3, 25]] : [[2, 25], [3, 45]]).filter(z => z[0] !== mo).map(z => [z[1], 'irrpair', `That is what ${z[0]}x earns over ${n} years. This deal made ${X(mo)}.`])].filter((z, i, all) => Math.abs(z[0] - v) > 1.6 && !all.some((y, j) => j > i && same(y[0], z[0]))), { tol: 1.5 }); };

T('lbo-eq', 'lbo.su', 5, () => {
  const e = rg(50, 500, 50), m = R([7, 8, 9, 10, 11, 12]), d = R([3, 4, 5, 6]), p = e * m, db = e * d, q = p - db, c = R([5, 10, 15, 20]);
  if (d > m * .7) return;
  return { lead: `A private equity firm buys ${tgt()}.`, facts: [`It has ${M(e)} of EBITDA.`, `The price is ${m}x EBITDA.`, `The debt is ${d}x EBITDA. Ignore fees.`],
    parts: [
      L('Purchase price?', 'M', p, 'Buyers quote the price as a multiple of EBITDA.', 'Purchase price = EBITDA x purchase multiple', `Multiply ${M(e)} by ${m}.`, [`${M(e)} x ${m} = ${M(p)}.`], [[db, 'lbodebt', 'That uses the debt multiple. The price uses the purchase multiple.']]),
      L('How much does the firm put in itself?', 'M', q, 'Lenders cover part of the price. The firm covers the rest.', 'Sponsor equity = purchase price - debt', `The debt is ${M(e)} x ${d}.`, [`Debt: ${M(db)}.`, `${M(p)} - ${M(db)} = ${M(q)}.`], [[db, 'lbodebt2', 'That is the debt. The firm puts in what is left.'], [p, 'lboall', 'That is the whole price. Lenders cover part of it.']])],
    traps: [tr(`It spends ${M(c)} a year on CapEx.`, 'CapEx matters for paying down debt later, not for the price.', [1, q + c, 'capexsu', 'That adds CapEx. It is not part of buying the company.']), tr(`The debt charges ${R([8, 9, 10])}% interest.`, 'Interest gets paid out of the company\'s cash over time.'), tr(`The firm just raised a ${M(rg(2000, 9000, 1000))} fund.`, 'The size of the fund does not change what this deal needs.')] };
});

T('lbo-su', 'lbo.su', 4, () => {
  const e = rg(50, 400, 50), m = R([7, 8, 9, 10, 11, 12]), d1 = R([3, 3.5, 4]), d2 = R([1, 1.5, 2]), f = R([10, 20, 30, 40, 50]), mc = R([0, 10, 20, 30]), p = e * m, u = p + f + mc, t = e * d1, n = e * d2, q = u - t - n, od = rg(100, 600, 100);
  if (mc === f || !okM(q) || q < p * .25) return;
  return { lead: `A private equity firm buys ${tgt()}. The seller pays off the old debt out of the price, and keeps the company\'s old cash.`, facts: [`EBITDA is ${M(e)}, and the price is ${m}x that.`, ...mix([`The term loan is ${X(d1)} EBITDA.`, `The bonds are ${X(d2)} EBITDA.`, `Fees are ${M(f)}.`, ...(mc ? [`The firm wants ${M(mc)} of cash left in the company.`] : [])])],
    parts: [
      L('Total money needed?', 'M', u, 'Add up everything that has to be paid for on day one, not just the company.', 'Total uses = purchase price + fees + cash left in the company', `The price is ${M(e)} x ${m}.`, [`${M(p)} + ${M(f)}${mc ? ` + ${M(mc)}` : ''} = ${M(u)}.`], [[u - f, 'sufees', 'That leaves out the fees. Somebody has to pay them.'], mc ? [u - mc, 'sumin', 'That leaves out the cash that has to stay in the company.'] : null]),
      L('How much does the firm put in itself?', 'M', q, 'Whatever the lenders do not cover, the firm does.', 'Sponsor equity = total uses - total debt', `Total debt is ${X(d1)} + ${X(d2)} = ${X(d1 + d2)} EBITDA.`, [`Debt: ${M(t + n)}.`, `${M(u)} - ${M(t + n)} = ${M(q)}.`], [[u - t, 'subonds', 'That leaves out the bonds. They are debt too.'], [u - n, 'suloan', 'That leaves out the term loan.'], [p - t - n, 'sufees2', 'That skips the other uses. The firm has to cover those too.']])],
    traps: [tr(`The company already has ${M(od)} of old debt.`, 'It gets paid off out of the price the seller receives.', [0, u + od, 'olddebt', 'That adds the old debt. The seller pays it off out of the price.']), tr(`Similar deals close at ${m + R([1, 2])}x.`, 'Only the price of this deal matters.'), tr(`The bonds pay ${R([9, 10, 11])}%.`, 'Interest gets paid over time out of the company\'s cash.')] };
});

T('lbo-pct', 'lbo.su', 3, () => {
  const w = R([30, 40, 50, 60, 35, 45]), m = R([8, 10, 12]), e = rg(50, 500, 50), p = e * m, q = p * w / 100, db = p - q, lv = db / e;
  if (!okM(q) || !okM(db) || !Number.isInteger(lv * 2)) return;
  return { lead: `A private equity firm buys ${tgt()}.`, facts: mix([`The price is ${M(p)}.`, `It puts in ${M(q)} of its own money and borrows the rest.`, `EBITDA is ${M(e)}.`]),
    parts: [
      L('What percent of the price is the firm\'s own money?', '%', w, 'The firm and the lenders split the price. Find the firm\'s slice of the whole.', 'Equity share = sponsor equity / purchase price', `Divide ${M(q)} by ${M(p)}.`, [`${M(q)} / ${M(p)} = ${w}%.`], [[100 - w, 'eqpctflip', 'That is the lenders\' share.'], [q / db * 100, 'eqpctde', 'That divides by the debt. Divide by the whole price.']]),
      L('How many times EBITDA is the debt?', 'x', lv, 'This is what lenders look at first: how many years of earnings the loan equals.', 'Leverage = debt / EBITDA', `The debt is ${M(p)} minus ${M(q)}.`, [`${M(db)} / ${M(e)} = ${X(lv)}.`], [[m, 'levprice', 'That is the purchase multiple. Use only the debt.'], [q / e, 'leveq', 'That uses the firm\'s own money. Use the debt.']])],
    traps: [tr(`The debt costs ${R([8, 9, 10])}%.`, 'The rate does not change how much was borrowed.'), tr(`The firm plans to sell in ${R([3, 5, 7])} years.`, 'The exit does not matter on day one.'), tr(`Revenue is ${M(e * 5)}.`, 'Leverage is measured against EBITDA.')] };
});

T('lbo-int', 'lbo.su', 2, () => {
  const e = rg(50, 400, 50), a = R([2, 3, 4]), b = R([1, 2]), ra = R([6, 8]), rb = R([10, 12, 15]), ia = e * a * ra / 100, ib = e * b * rb / 100, i = ia + ib, cv = e / i;
  if (![ia, ib, i].every(okM) || !Number.isInteger(cv * 2)) return;
  return { lead: `A private equity firm buys ${tgt()} with two layers of debt.`, facts: [`EBITDA is ${M(e)}.`, `The term loan is ${a}x EBITDA at ${ra}%.`, `The bonds are ${b}x EBITDA at ${rb}%.`],
    parts: [
      L('First-year interest?', 'M', i, 'Each layer has its own size and its own rate, so work them out one at a time.', 'Interest = sum of (debt x rate)', `The term loan is ${M(e * a)}, and it costs ${ra}%.`, [`Term loan: ${M(e * a)} x ${ra}% = ${M(ia)}.`, `Bonds: ${M(e * b)} x ${rb}% = ${M(ib)}.`, `Total: ${M(i)}.`], [[ia, 'intbonds', 'That is only the term loan.'], [ib, 'intloan', 'That is only the bonds.'], [e * (a + b) * ra / 100, 'intlow', 'That uses the lower rate for everything.'], [e * (a + b) * rb / 100, 'inthigh', 'That uses the higher rate for everything.']]),
      L('How many times does EBITDA cover the interest?', 'x', cv, 'It tells you how much room there is before the company cannot pay its lenders.', 'Interest coverage = EBITDA / interest', `Divide ${M(e)} by ${M(i)}.`, [`${M(e)} / ${M(i)} = ${X(cv)}.`], [[a + b, 'covlev', 'That is leverage. Coverage uses the yearly interest.'], [e / ia, 'intbonds', 'That covers only the term loan\'s interest.']])],
    traps: [tr(`The price was ${R([9, 10, 11, 12])}x EBITDA.`, 'Interest depends on the debt, not the price.'), ...[R([20, 25])].map(t => tr(`The tax rate is ${t}%.`, 'Coverage is measured before tax.', [0, i * (100 - t) / 100, 'taxint', 'That takes a tax saving. The question is about the interest itself.'])), tr(`Both loans are due in ${R([5, 7, 8])} years.`, 'The due date does not change the first year\'s interest.')] };
});

// ---- returns ----
T('lbo-full', 'lbo.ret', 5, () => {
  const e = rg(50, 400, 50), m = R([8, 9, 10, 11, 12]), w = R([40, 50, 60]), p = e * m, db = p * w / 100, q = p - db, n = R([3, 5, 5]), e1 = e * R([1.2, 1.4, 1.5, 1.6, 2]), x = m + R([-1, 0, 0, 1]), pd = rg(0, 1500, 50), out = e1 * x - (db - pd), mo = out / q;
  if (pd > db * .7 || ![1.5, 2, 2.5, 3, 4].includes(mo) || !okM(e1) || [p, db, q, e1 * x, out, db - pd].some(z => !okM(z))) return;
  return { lead: `A private equity firm buys ${tgt()} and sells it ${n} years later.`, facts: [`It pays ${m}x EBITDA of ${M(e)}, using ${w}% debt.`, `EBITDA grows to ${M(e1)} by the time it sells.`, pd ? `It pays down ${M(pd)} of the debt.` : 'It pays down none of the debt.', `It sells for ${x}x EBITDA. Ignore any extra cash.`],
    parts: [
      L('How much did the firm put in?', 'M', q, 'It only pays for what the lenders do not.', 'Equity in = purchase price x (1 - debt share)', `The price is ${M(e)} x ${m} = ${M(p)}.`, [`${M(p)} x ${100 - w}% = ${M(q)}.`], [[p, 'lboall', 'That is the whole price. Lenders cover part of it.'], w !== 50 ? [db, 'lbodebt2', 'That is the debt.'] : null]),
      L('How much does it get back?', 'M', out, 'The new buyer pays for the whole business, and any debt still left comes out first.', 'Equity out = exit EBITDA x exit multiple - remaining debt', `The sale brings in ${M(e1)} x ${x}.`, [`Sale: ${M(e1 * x)}. Debt left: ${M(db - pd)}.`, `${M(e1 * x)} - ${M(db - pd)} = ${M(out)}.`], [[e1 * x, 'exitdebt', 'That skips the debt that is still owed.'], [e * x - (db - pd), 'exitebitda', 'That uses EBITDA from when it bought the company. Use EBITDA at the sale.'], pd ? [e1 * x - db, 'paydown', 'That skips the debt it already paid down.'] : null, x !== m ? [e1 * m - (db - pd), 'exitmult', 'That uses the purchase multiple. Use the one it sells for.'] : null]),
      L('How many times its money did it make?', 'x', mo, 'Compare what came out with what went in.', 'Multiple of money = equity out / equity in', `Divide ${M(out)} by ${M(q)}.`, [`${M(out)} / ${M(q)} = ${X(mo)}.`], [[out / p, 'momprice', 'That divides by the whole price. Divide by what the firm put in.'], [mo - 1, 'momgain', 'That is only the gain. The multiple counts the money you started with too.']]),
      irp(mo, n)],
    traps: [tr(`The debt costs ${R([8, 9, 10])}%.`, 'Interest came out of the company\'s cash along the way. The debt left at the sale already reflects it.'), tr(`Revenue grew ${R([5, 10, 15])}% a year.`, 'The sale price is based on EBITDA.'), tr(`The firm's last deal made ${X(R([1.5, 3.5, 4]))} its money.`, 'A past deal does not affect this one.')] };
});

T('lbo-flat', 'lbo.ret', 4, () => {
  const e = R([50, 100, 200, 300]), m = R([8, 10, 12]), d = R([4, 5, 6, 7]), pyr = e * R([.1, .2, .3, .4, .5]), n = R([3, 5]), q = e * (m - d), pd = pyr * n, out = q + pd, mo = out / q;
  if (d >= m - 1 || pd > e * d || !okM(pyr) || !okM(pd) || !okM(q) || ![1.5, 2, 2.5].includes(mo)) return;
  return { lead: `A private equity firm buys ${tgt()} that never grows, and sells it for the same multiple it paid.`, facts: [`EBITDA is ${M(e)} every year.`, `It buys and sells at ${m}x.`, `It borrows ${d}x EBITDA.`, `The company pays down ${M(pyr)} of debt a year. It sells after ${n} years.`],
    parts: [
      L('How much does the firm put in?', 'M', q, 'It covers whatever turns of EBITDA the lenders do not.', 'Equity in = EBITDA x (purchase multiple - debt multiple)', `Lenders cover ${d} of the ${m} turns.`, [`${M(e)} x ${m - d} = ${M(q)}.`], [[e * d, 'lbodebt2', 'That is the debt.'], [e * m, 'lboall', 'That is the whole price.']]),
      L('How much does it get back?', 'M', out, 'The business is worth the same, but less of it belongs to lenders. Every dollar of debt paid off is a dollar more for the owner.', 'Equity out = sale price - remaining debt', `Total debt paid off is ${M(pyr)} x ${n}.`, [`Paid down ${M(pd)}, so the debt left is ${M(e * d - pd)}.`, `${M(e * m)} - ${M(e * d - pd)} = ${M(out)}.`], [[e * m, 'exitdebt', 'That skips the debt that is still owed.'], [q, 'paydown', 'That skips the debt it paid down, which all goes to the owner.'], [q + pyr, 'oneyearpd', 'That counts only one year of paydown.']]),
      L('How many times its money did it make?', 'x', mo, 'Compare what came out with what went in.', 'Multiple of money = equity out / equity in', `Divide ${M(out)} by ${M(q)}.`, [`${M(out)} / ${M(q)} = ${X(mo)}.`], [[1, 'flatone', 'The business did not grow, but the debt shrank, so the owner still made money.'], [mo - 1, 'momgain', 'That is only the gain. The multiple counts the money you started with too.']])],
    traps: [tr(`The company has ${M(R([20, 30, 60]))} of D&A.`, 'The debt paydown you were given already reflects its cash flow.'), tr(`Interest is ${R([8, 9, 10])}%.`, 'The paydown is what is left after interest.'), tr(`The firm looked at ${R([10, 20, 30])} other companies first.`, 'The search does not change this deal.')] };
});

T('lbo-grow', 'lbo.ret', 4, () => {
  const e = R([50, 100, 200]), m = R([8, 9, 10, 11, 12]), n = R([3, 5]), g = R([5, 10, 20]), u = R([1, 2]), e1 = e + g * n, a = g * n * m, b = e1 * u, d = R([4, 5, 6]);
  if (d >= m - 1 || a === b || !okM(e1) || !okM(a) || !okM(b)) return;
  return { lead: `You own ${tgt()} through a buyout. Your base case has no growth and a sale at the same ${m}x you paid. Now test two changes.`, facts: [`EBITDA starts at ${M(e)}.`, `First change: EBITDA grows ${M(g)} every year for ${n} years.`, `Second change, on top of the first: you sell for ${m + u}x instead of ${m}x.`, `The debt is ${d}x EBITDA and does not change in any case. Ignore any extra cash that builds up.`],
    parts: [
      L('How much more do you get from the growth alone?', 'M', a, 'Each extra dollar of EBITDA is worth a full multiple when you sell, and all of it goes to you.', 'Extra equity = extra EBITDA x original sale multiple', `EBITDA is higher by ${M(g)} x ${n} at the sale.`, [`Extra EBITDA: ${M(g * n)}.`, `${M(g * n)} x ${m} = ${M(a)}.`], [[g * m, 'growone', 'That counts only one year of growth.'], [g * n, 'pricenomult', 'That is the extra EBITDA. A buyer pays a multiple of it.'], [a * (m - d) / m, 'growshare', 'That gives lenders a cut. They only get back what they are owed.']]),
      L('How much more do you get from the higher multiple, on top of that?', 'M', b, 'The higher multiple applies to all of the EBITDA at the sale, not just the growth.', 'Extra equity = exit EBITDA x change in multiple', `EBITDA at the sale is ${M(e)} + ${M(g * n)}.`, [`${M(e1)} x ${u} = ${M(b)}.`], [[e * u, 'exitebitda2', 'That uses the starting EBITDA. Use EBITDA at the sale.'], [g * n * u, 'multgrow', 'That applies the higher multiple only to the growth. It applies to everything.'], [e1 * (m + u), 'multwhole', 'That is the whole sale price. Find only the extra.']])],
    traps: [tr(`The debt costs ${R([8, 9, 10])}%.`, 'Interest is the same in every case.'), tr(`You put in ${M(e * (m - d))} at the start.`, 'What you put in does not change how much more you get.'), tr(`Revenue is ${M(e * 5)}.`, 'The price is based on EBITDA.')] };
});

T('lbo-tab', 'lbo.ret', 4, () => {
  const [mo, n] = R(IRT), q = rg(100, 800, 50), out = q * mo;
  if (!okM(out)) return;
  return { lead: 'A private equity firm wants to know how a deal did.', facts: [`It put in ${M(q)}.`, `It got back ${M(out)}, all at the end.`, `It held the company for ${n} years.`],
    parts: [L('How many times its money did it make?', 'x', mo, 'Compare what came out with what went in.', 'Multiple of money = equity out / equity in', `Divide ${M(out)} by ${M(q)}.`, [`${M(out)} / ${M(q)} = ${X(mo)}.`], [[mo - 1, 'momgain', 'That is only the gain. The multiple counts the money you started with too.']]), irp(mo, n)],
    traps: [tr(`The company was bought with ${R([50, 60, 70])}% debt.`, 'You already have the firm\'s own money in and out.'), tr(`The fund charges a ${R([1, 2])}% fee.`, 'The question is about the deal, not the fund.'), tr(`The stock market earned ${R([8, 9, 10])}% a year over that time.`, 'That is what you compare the return with.')] };
});

T('lbo-tabr', 'lbo.ret', 3, () => {
  const [mo, n, r] = R(IRT), q = rg(100, 800, 50), need = q * mo, oth = IRT.find(z => z[0] !== mo && z[1] !== n && z[2] === r);
  if (!okM(need)) return;
  return { lead: 'A private equity firm has a return target for its next deal.', facts: [`It wants about ${r}% a year.`, `It will hold the company for ${n} years.`, `It is putting in ${M(q)}.`],
    parts: [
      L('Roughly how many times its money does it need to make?', 'x', mo, kIrr(mo, n), 'Multiple of money = (1 + yearly return) ^ years', `Compare ${r}% over ${n} years with the pairs you know.`, [`${r}% for ${n} years is about ${X(mo)}.`], [oth ? [oth[0], 'irryears', `That is what ${r}% a year gives you over ${oth[1]} years. The hold here is ${n} years.`] : null, [1 + r * n / 100, 'irrsimple', `That adds ${r}% ${n} times. Each year also grows on the year before.`]].filter(z => z && Math.abs(z[0] - mo) > .2), { tol: .1 }),
      L('How much does it need to get back?', 'M', need, 'Turn the target into dollars so you can work backward from it.', 'Equity needed = equity in x multiple of money', `Multiply ${M(q)} by ${mo}.`, [`${M(q)} x ${mo} = ${M(need)}.`], [[need - q, 'momgain', 'That is only the gain. It needs its own money back too.']])],
    traps: [tr(`Lenders are charging ${R([8, 9, 10])}%.`, 'The lenders\' rate is not the owner\'s target.'), tr(`The company has ${M(rg(50, 200, 50))} of EBITDA.`, 'You only need the money going in and the target.'), tr(`Its last fund returned ${R([12, 18, 22])}% a year.`, 'The past fund does not set this target.')] };
});

T('lbo-div', 'lbo.ret', 2, () => {
  const q = rg(100, 800, 50), dv = q * R([.5, 1]), mo = R([1.5, 2, 2.5, 3]), tot = q * mo, out = tot - dv, y = R([2, 3]);
  if (!okM(dv) || !okM(tot) || out < q * .5 || out === dv) return;
  return { lead: `A private equity firm owns ${tgt()}. Partway through, the company borrows money to pay it a dividend.`, facts: [`The firm put in ${M(q)}.`, `In year ${y} it takes a ${M(dv)} dividend.`, `In year 5 it sells and gets ${M(out)} after paying off all the debt.`],
    parts: [
      L('What percent of its money did it get back early?', '%', dv / q * 100, 'Compare the early payout with what the firm put in.', 'Share returned = dividend / equity in', `Divide ${M(dv)} by ${M(q)}.`, [`${M(dv)} / ${M(q)} = ${pc(dv / q * 100)}.`], [[dv / out * 100, 'divbase', 'That divides by the sale proceeds. Divide by what it put in.']]),
      L('How many times its money did it make in total?', 'x', mo, 'Money you got along the way counts the same as money at the end.', 'Multiple of money = (dividend + sale proceeds) / equity in', `Total money back is ${M(dv)} + ${M(out)}.`, [`${M(tot)} / ${M(q)} = ${X(mo)}.`], [[out / q, 'divskip', 'That leaves out the dividend. It got that money too.'], [out / (q - dv), 'divnet', 'That takes the dividend off what it put in. It still put in the full amount, so count the dividend as money back.']])],
    traps: [tr(`The new debt costs ${R([9, 10, 11])}%.`, 'The company pays that interest, and the sale proceeds are already after debt.'), tr(`EBITDA is ${M(dv)}.`, 'You already have the money in and the money out.'), tr('Leverage goes from 4x to 5x.', 'It makes the deal riskier, but it does not change the money you were given.')] };
});

// ---- solving backward ----
const TG = [[2, 5, 15], [2.5, 5, 20], [3, 5, 25], [2, 3, 25], [2.5, 3, 35], [1.5, 3, 15]];
T('lbo-exit', 'lbo.back', 4, () => {
  const e = R([50, 100, 150, 200, 300]), m = R([8, 9, 10, 11, 12]), d = R([4, 5, 6]), [mo, n, r] = R(TG), e1 = e * R([1.2, 1.4, 1.5, 1.6, 2]), pd = e * R([0, 1, 1.5, 2, 3]), q = e * (m - d), need = q * mo, left = e * d - pd, x = (need + left) / e1;
  if ([need / e1, (need + left) / e, (need + e * d) / e1].includes(m)) return;
  if (d >= m - 1 || pd > e * d * .8 || pd > (e + e1) / 2 * n * .5 || !Number.isInteger(x) || x < 6 || x > 16 || [e1, pd, q, need, left, need + left].some(z => !okM(z))) return;
  return { lead: `A private equity firm buys ${tgt()} and wants about ${r}% a year over ${n} years.`, facts: [`EBITDA is ${M(e)}, and it pays ${m}x.`, `It borrows ${d}x EBITDA.`, `EBITDA reaches ${M(e1)} by the sale.`, pd ? `It pays down ${M(pd)} of debt.` : 'It pays down none of the debt.'],
    parts: [
      L('How much does the firm put in?', 'M', q, 'It covers whatever the lenders do not.', 'Equity in = EBITDA x (purchase multiple - debt multiple)', `Lenders cover ${d} of the ${m} turns.`, [`${M(e)} x ${m - d} = ${M(q)}.`], [[e * d, 'lbodebt2', 'That is the debt.']]),
      L('How much does it need back?', 'M', need, `Turn the target into a multiple of money first. ${r}% over ${n} years is one of the pairs to know.`, 'Equity needed = equity in x multiple of money', `${r}% over ${n} years is about ${X(mo)}.`, [`${M(q)} x ${mo} = ${M(need)}.`], [[q * (1 + r / 100), 'oneyear', 'That is only one year of return.'], [q * (1 + r * n / 100), 'irrsimple', `That adds ${r}% ${n} times. Each year also grows on the year before.`]].filter(z => Math.abs(z[0] - need) > need * .02), { tol: need * .03 }),
      L('What multiple does it have to sell for?', 'x', x, 'The sale has to cover the debt that is left and then the firm\'s target.', 'Exit multiple = (equity needed + remaining debt) / exit EBITDA', pd ? `Debt left is ${M(e * d)} minus ${M(pd)}.` : `It still owes the full ${M(e * d)}.`, [`${M(need)} + ${M(left)} = ${M(need + left)}.`, `${M(need + left)} / ${M(e1)} = ${x}x.`], [[need / e1, 'exitdebt', 'That skips the debt that still has to be paid off.'], [(need + left) / e, 'exitebitda', 'That uses the starting EBITDA. Use EBITDA at the sale.'], pd ? [(need + e * d) / e1, 'paydown', 'That skips the debt it already paid down.'] : null])],
    traps: [tr(`Similar companies sell for ${R([6, 7, 8, 9, 10, 11, 12, 13, 14].filter(z => z !== x && z !== m && ![need / e1, (need + left) / e, (need + e * d) / e1].some(k => Math.abs(k - z) < .6)))}x today.`, 'That tells you if the target is realistic. It does not go into the math.'), tr(`Interest is ${R([8, 9, 10])}%.`, 'The debt left at the sale already reflects interest.'), tr(`CapEx is ${M(R([10, 20, 30]))} a year.`, 'The debt left at the sale already reflects CapEx.')] };
});

T('lbo-rep', 'lbo.back', 3, () => {
  const e = R([50, 100, 150, 200, 300]), m = R([8, 9, 10, 11, 12]), d = R([4, 5, 6]), [mo, n, r] = R(TG), e1 = e * R([1.2, 1.4, 1.5, 1.6]), x = m + R([-1, 0, 1]), q = e * (m - d), need = q * mo, ev = e1 * x, left = ev - need, pd = e * d - left;
  if (pd > (e + e1) / 2 * n * .5) return;      // it has to be able to earn the paydown
  if (d >= m - 1 || pd < 20 || pd > e * d * .8 || left < 0 || [e1, q, need, ev, left, pd].some(z => !okM(z)) || left === pd) return;
  return { lead: `Someone shows you a buyout of ${tgt()} that makes about ${r}% a year over ${n} years. One number is missing.`, facts: [`EBITDA goes from ${M(e)} to ${M(e1)}.`, `It is bought at ${m}x and sold at ${x}x.`, `It starts with debt of ${d}x EBITDA.`, 'Cash does not build up.'],
    parts: [
      L('How much did the firm get back at the sale?', 'M', need, `Find what it put in, then turn ${r}% over ${n} years into a multiple of money.`, 'Equity out = equity in x multiple of money', `It put in ${M(e)} x ${m - d} = ${M(q)}.`, [`${r}% over ${n} years is about ${X(mo)}.`, `${M(q)} x ${mo} = ${M(need)}.`], [[q, 'eqin', 'That is what it put in. Apply the multiple of money.']], { tol: need * .03 }),
      L('How much debt was paid down along the way?', 'M', pd, 'Once you know the sale price and the owner\'s share, whatever is left was still owed. Compare that with the starting debt.', 'Debt paid = starting debt - (exit value - equity out)', `The sale brings in ${M(e1)} x ${x} = ${M(ev)}.`, [`Debt left: ${M(ev)} - ${M(need)} = ${M(left)}.`, `Paid down: ${M(e * d)} - ${M(left)} = ${M(pd)}.`], [left ? [left, 'debtleft', 'That is the debt still owed. The question asks how much was paid off.'] : null, [e * d, 'debtall', 'That is all of the starting debt.']])],
    traps: [tr(`The debt charges ${R([8, 9, 10])}%.`, 'You can solve this without the rate.'), tr(`Revenue grew ${R([5, 10])}% a year.`, 'The sale is based on EBITDA.'), tr(`It took ${R([4, 6, 8])} months to find a buyer.`, 'The hold is already given in years.')] };
});

T('lbo-max', 'lbo.back', 3, () => {
  const e = R([50, 100, 200, 300, 400]), d = R([4, 5, 6]), db = e * d, [mo, n, r] = R(TG), e1 = e * R([1, 1.2, 1.4, 1.5, 1.6, 2]), x = R([8, 9, 10, 11, 12]), pd = e * R([0, 1, 1.5, 2]), out = e1 * x - (db - pd), q = out / mo, p = q + db, m = p / e;
  if ([out, q, p, e1, pd, e1 * x].some(z => !okM(z)) || m < 6 || m > 14 || !Number.isInteger(m * 2)) return;
  return { lead: `How much can a private equity firm pay for ${tgt()} and still make about ${r}% a year over ${n} years?`, facts: [`EBITDA is ${M(e)} now and ${M(e1)} at the sale.`, `The firm expects to sell at ${x}x.`, `Lenders will give the firm ${M(db)}.`, pd ? `The firm will pay down ${M(pd)} of its debt before the sale.` : 'The firm will not pay down any of its debt before the sale.'],
    parts: [
      L('How much will it get at the sale?', 'M', out, 'Start at the end and work back. The sale price pays off the remaining debt first.', 'Equity out = exit EBITDA x exit multiple - remaining debt', `The sale brings in ${M(e1)} x ${x} = ${M(e1 * x)}.`, [`Debt left: ${M(db - pd)}.`, `${M(e1 * x)} - ${M(db - pd)} = ${M(out)}.`], [[e1 * x, 'exitdebt', 'That skips the debt still owed.'], pd ? [e1 * x - db, 'paydown', 'That skips the debt it already paid down.'] : null]),
      L('How much can it put in today?', 'M', q, `Shrink the money at the end by the multiple it needs. ${r}% over ${n} years is a pair to know.`, 'Equity in = equity out / multiple of money', `${r}% over ${n} years is about ${X(mo)}.`, [`${M(out)} / ${mo} = ${M(q)}.`], [[out, 'eqout', 'That is the money at the end. The firm puts in less today and grows it to that.'], [out * mo, 'momflip', 'That multiplies. Divide to go back in time.']], { tol: q * .03 }),
      L('What is the most it can pay for the company?', 'M', p, 'It has two sources of money: its own and the lenders\'.', 'Highest price = equity in + debt', `Add the ${M(db)} of debt.`, [`${M(q)} + ${M(db)} = ${M(p)}, or ${X(m)} EBITDA.`], [[q, 'maxdebt', 'That is only its own money. Lenders help pay too.'], [out + db, 'maxout', 'That adds the money at the end to the debt. Use what it puts in today.']])],
    traps: [tr(`The seller wants ${M(p + R([100, 200]))}.`, 'What the seller wants does not change what the firm can afford.'), tr(`A competitor could cut ${M(R([10, 20, 30]))} of costs if it bought the company.`, 'A private equity firm does not get those savings. That is why others can often pay more.'), tr(`The stock market trades at ${R([15, 18, 20])}x earnings.`, 'This price comes from the return target.')] };
});

T('lbo-ebx', 'lbo.back', 2, () => {
  const q = rg(100, 800, 50), [mo, n, r] = R(TG), need = q * mo, left = rg(100, 900, 50), x = R([8, 9, 10, 11, 12]), e1 = (need + left) / x;
  if (!okM(need) || !okM(e1) || e1 < 40) return;
  return { lead: `A private equity firm already owns ${tgt()} and wants about ${r}% a year over ${n} years. How high does EBITDA have to get?`, facts: [`It put in ${M(q)}.`, `It expects to owe ${M(left)} when it sells.`, `It expects to sell at ${x}x EBITDA.`],
    parts: [
      L('How much does it need back?', 'M', need, `Turn ${r}% over ${n} years into a multiple of money first.`, 'Equity needed = equity in x multiple of money', `${r}% over ${n} years is about ${X(mo)}.`, [`${M(q)} x ${mo} = ${M(need)}.`], [[q * (1 + r / 100), 'oneyear', 'That is only one year of return.']], { tol: need * .03 }),
      L('What does EBITDA have to be at the sale?', 'M', e1, 'The sale price has to cover the lenders and the target. Then ask what EBITDA gets you that price.', 'Exit EBITDA = (equity needed + remaining debt) / exit multiple', `The sale has to bring in ${M(need)} + ${M(left)}.`, [`${M(need + left)} / ${x} = ${M(e1)}.`], [[need / x, 'exitdebt', 'That skips the debt that has to be paid off.'], [(need - left) / x, 'exitdebtx', 'That subtracts the debt. The sale has to cover it on top of the target.']])],
    traps: [tr(`It paid ${x - R([1, 2])}x when it bought the company.`, 'What it paid is already in the money it put in.'), tr(`EBITDA margin is ${R([15, 20, 25])}%.`, 'You need dollars of EBITDA, not the margin.'), tr(`Interest is ${R([8, 9, 10])}%.`, 'The debt left at the sale already reflects it.')] };
});

// ---- cash flow and value creation ----
T('lbo-bridge', 'lbo.cf', 3, () => {
  const e = R([50, 100, 150, 200]), m = R([7, 8, 9, 10]), u = R([1, 2]), e1 = e + R([20, 30, 40, 50, 60, 100]), pd = rg(50, e >= 150 ? 350 : 200, 50), g = (e1 - e) * m, x = u * e1, tot = g + x + pd;
  if (![g, x, tot].every(okM) || new Set([g, x, pd]).size < 3 || e1 > e * 1.6) return;
  return { lead: `A private equity firm made money on ${tgt()} in three ways. Split them up.`, facts: [`EBITDA grew from ${M(e)} to ${M(e1)}.`, `It bought at ${m}x and sold at ${m + u}x.`, `It paid down ${M(pd)} of debt.`],
    parts: [
      L('Gain from EBITDA growth, at the multiple it paid?', 'M', g, 'Hold the multiple still and ask what the extra earnings are worth.', 'Growth gain = change in EBITDA x purchase multiple', `EBITDA rose ${M(e1 - e)}.`, [`${M(e1 - e)} x ${m} = ${M(g)}.`], [[(e1 - e) * (m + u), 'growexit', 'That uses the exit multiple. Hold the multiple at what it paid.'], [e1 - e, 'pricenomult', 'That is the change in EBITDA. Put a multiple on it.']]),
      L('Gain from the higher multiple, on EBITDA at the sale?', 'M', x, 'Hold EBITDA at where it ended and ask what the better multiple added.', 'Multiple gain = exit EBITDA x change in multiple', `The multiple rose by ${u}x.`, [`${M(e1)} x ${u} = ${M(x)}.`], [[e * u, 'exitebitda2', 'That uses the starting EBITDA. Use EBITDA at the sale.']]),
      L('Total gain, with the debt paydown?', 'M', tot, 'Paying down debt moves value from lenders to the owner, dollar for dollar.', 'Total gain = growth + multiple + debt paid down', `Add the ${M(pd)} of paydown to the first two.`, [`${M(g)} + ${M(x)} + ${M(pd)} = ${M(tot)}.`], [[g + x, 'paydown', 'That leaves out the debt paydown, which all goes to the owner.']])],
    traps: [tr(`The firm put in ${M(rg(300, 900, 100))}.`, 'That matters for the return, not for the size of the gain.'), tr(`Revenue grew ${R([10, 20, 30])}%.`, 'Value comes from EBITDA here.'), tr(`It held the company for ${R([4, 5, 6])} years.`, 'Time affects the yearly return, not the total gain.')] };
});

T('lbo-fcf', 'lbo.cf', 4, () => {
  const e = rg(100, 500, 50), d = R([4, 5, 6]), i = R([5, 8, 10]), db = e * d, int = db * i / 100, da = R([10, 20, 30, 40, 50]), t = R([25, 20, 25]), p = e - da - int, tx = p * t / 100, wc = R([5, 10, 15, 20]), cx = R([10, 20, 30, 40, 50, 60]), f = e - int - tx - wc - cx;
  if (![int, tx, f, p].every(okM) || p <= 0 || f < 20 || cx === da || da === wc || int === wc + cx) return;
  const it = [{ a: -int, om: ['fcfint', 'That skips the interest.'] }, { a: -tx, om: ['fcftax', 'That skips the taxes.'] }, { a: -wc, om: ['fcfwc', 'That skips working capital.'], fl: ['fcfwcsign', 'That adds the working capital increase. It uses cash.'] }, { a: -cx, om: ['fcfcapex', 'That skips CapEx.'] }];
  return { lead: `After a buyout, how much debt can ${tgt()} pay off this year?`, facts: [`EBITDA is ${M(e)}.`, `It has ${M(db)} of debt at ${i}%.`, ...mix([`D&A is ${M(da)}.`, `CapEx is ${M(cx)}.`, `Working capital goes up ${M(wc)}.`]), `${tt(t)} Assume all of the interest is deductible.`],
    parts: [
      L('Interest for the year?', 'M', int, 'Interest is charged on all the debt it owes.', 'Interest = debt x rate', `Take ${i}% of ${M(db)}.`, [`${M(db)} x ${i}% = ${M(int)}.`]),
      L('Cash taxes?', 'M', tx, 'D&A and interest both lower taxable income, even though only one of them is paid in cash.', 'Taxes = (EBITDA - D&A - interest) x tax rate', `Taxable income is ${M(e)} - ${M(da)} - ${M(int)}.`, [`${M(p)} x ${t}% = ${M(tx)}.`], [[(e - int) * t / 100, 'taxda', 'That skips D&A, which lowers taxable income.'], [(e - da) * t / 100, 'taxint2', 'That skips interest, which lowers taxable income.'], [e * t / 100, 'taxebitda', 'That taxes EBITDA. Take off D&A and interest first.']]),
      L('Cash left to pay down debt?', 'M', f, 'Start from EBITDA and take out every use of cash. D&A is not one.', 'Free cash flow = EBITDA - interest - taxes - increase in working capital - CapEx', `${M(e)} - ${M(int)} - ${M(tx)} = ${M(e - int - tx)}.`, [`${M(e)} - ${M(int)} - ${M(tx)} - ${M(wc)} - ${M(cx)} = ${M(f)}.`], [...addup(it, f), [f - da, 'ebdasub', 'That subtracts D&A. It is not cash.']], { add: 1 })],
    traps: [tr(`The firm paid ${R([9, 10, 11])}x EBITDA.`, 'The price does not change this year\'s cash flow.'), tr(`The loan is due in ${R([6, 7, 8])} years.`, 'It tells you when the rest is due, not what it can pay now.'), tr(`Revenue is ${M(e * 5)}.`, 'Revenue is already behind EBITDA.')] };
});

T('lbo-sweep', 'lbo.cf', 3, () => {
  const b = R([20, 30, 40, 50, 60, 80]), f = rg(60, 400, 10), mn = R([10, 20, 25, 30, 40]), md = R([10, 15, 20, 25, 30, 40]), a = b + f - mn - md, db = rg(500, 2000, 100);
  if (mn >= b + 20 || mn === md || a > db || mn === b || a < 30) return;
  const it = [{ a: b, om: ['sweepbeg', 'That leaves out the cash it started with.'] }, { a: f, om: ['sweepfcf', 'That leaves out this year\'s free cash flow.'] }, { a: -mn, om: ['sweepmin', 'That spends the cash the company has to keep on hand.'], fl: ['sweepminx', 'That adds the minimum cash. It has to stay in the company.'] }, { a: -md, om: ['sweepmand', 'That skips the required payment, which comes first.'], fl: ['sweepmandx', 'That adds the required payment. It uses cash first.'] }];
  return { lead: `${cap(tgt())} is owned by a private equity firm that wants to pay off extra debt.`, facts: mix([`It starts the year with ${M(b)} of cash.`, `Free cash flow after interest is ${M(f)}.`, `It has to keep at least ${M(mn)} of cash.`, `It has a required loan payment of ${M(md)}.`]),
    parts: [
      L('How much is left for extra debt payments?', 'M', a, 'Count all the cash it has, then set aside what it has to keep and what it has to pay.', 'Extra payment = beginning cash + free cash flow - minimum cash - required payments', `It has ${M(b)} + ${M(f)} = ${M(b + f)} to work with.`, [`${M(b)} + ${M(f)} - ${M(mn)} - ${M(md)} = ${M(a)}.`], addup(it, a), { add: 1 }),
      L('It started with ' + M(db) + ' of debt. How much is left after the required and extra payments?', 'M', db - a - md, 'Required and extra payments both bring the balance down.', 'Ending debt = starting debt - required payments - extra payments', `It pays the required ${M(md)} and then the extra ${M(a)}.`, [`${M(db)} - ${M(md)} - ${M(a)} = ${M(db - a - md)}.`], [[db - a, 'sweepmand2', 'That forgets the required payment. It lowers the balance too.'], [db - md, 'sweepextra', 'That counts only the required payment.']])],
    traps: [(z => tr(`EBITDA is ${M(f + z)}.`, 'Free cash flow is what is left after everything EBITDA skips.', [0, a + z, 'sweepeb', 'That starts from EBITDA. Interest, taxes and CapEx have already come out of free cash flow.']))(R([80, 100, 150])), (z => tr(`Interest was ${M(z)}, already taken out of free cash flow.`, 'Free cash flow is already after interest.', [0, a - z, 'intagain', 'That takes interest out again. Free cash flow is already after interest.']))(R([35, 45, 55, 65])), tr(`It has ${M(R([50, 100, 150]))} left on a credit line it is not using.`, 'Borrowing to pay off debt does not lower the total.')] };
});

T('lbo-roll', 'lbo.cf', 2, () => {
  const p = rg(500, 3000, 100), db = p * R([.5, .6]), q = p - db, s = R([10, 20, 25, 30, 40]), r = q * s / 100, x = R([1.5, 2, 2.5, 3]), out = q * x;
  if (![db, q, r, out, out * s / 100].every(okM)) return;
  return { lead: `The founder of ${tgt()} sells to a private equity firm but keeps some money in the deal.`, facts: [`The price is ${M(p)}.`, `Debt covers ${M(db)} of the price.`, `The founder leaves ${M(r)} in as new equity, and the firm puts in the rest.`],
    parts: [
      L('How much cash does the firm put in?', 'M', q - r, 'The founder is covering part of the equity, so the firm needs less.', 'Sponsor equity = price - debt - founder\'s rollover', `Total equity is ${M(p)} minus ${M(db)}.`, [`${M(q)} - ${M(r)} = ${M(q - r)}.`], [[q, 'rollskip', 'That is all of the equity. The founder covers part of it.'], [p - r, 'rolldebt', 'That skips the debt.']]),
      L('What percent of the company does the founder own afterward?', '%', s, 'Ownership is your share of the equity, not of the whole price. Lenders do not own any of it.', 'Ownership = rollover / total equity', `Divide ${M(r)} by ${M(q)} of total equity.`, [`${M(r)} / ${M(q)} = ${s}%.`], [[r / p * 100, 'rollprice', 'That divides by the whole price. Lenders do not own shares, so divide by the equity.'], [r / (q - r) * 100, 'rollbase', 'That divides by the firm\'s part only. Divide by all of the equity.']]),
      L(`If the equity is worth ${M(out)} at the sale, what does the founder get?`, 'M', out * s / 100, 'The founder gets the same slice of a bigger pie.', 'Founder\'s proceeds = ownership x equity value at exit', `Take ${s}% of ${M(out)}.`, [`${M(out)} x ${s}% = ${M(out * s / 100)}.`], [[r, 'rollback', 'That is what the founder left in. It grew.']])],
    traps: [tr(`The founder owned ${R([70, 80, 90])}% before the deal.`, 'The old split does not matter after the company is sold.'), tr(`The debt costs ${R([8, 9, 10])}%.`, 'Interest does not change who owns what.'), tr(`EBITDA is ${M(p / 10)}.`, 'You already have the price.')] };
});
