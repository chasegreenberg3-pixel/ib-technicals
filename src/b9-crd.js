// ==================== CREDIT ====================
T('crd-lev', 'crd.lev', 5, () => {
  const e = rg(50, 500, 50), a = R([2, 2.5, 3, 3.5, 4]), b = R([.5, 1, 1.5, 2, 2.5]), c = R([0, .5, 1]), s = e * a, u = e * b, cs = e * c, tot = a + b;
  if (![s, u, cs].every(okM)) return;
  return { lead: `A lender is sizing up ${low(co())}.`, facts: [['EBITDA', M(e)], ...mix([['Secured term loan', M(s)], ['Unsecured bonds', M(u)], ...(c ? [['Cash', M(cs)]] : [])])],
    parts: [
      L('Total debt to EBITDA?', 'x', tot, 'Add up everything borrowed, then ask how many years of earnings it equals.', 'Total leverage = total debt / EBITDA', `Total debt is ${M(s)} + ${M(u)}.`, [`${M(s + u)} / ${M(e)} = ${X(tot)}.`], [[a, 'levjunior', 'That is only the secured debt. The bonds count too.'], c ? [tot - c, 'levnet', 'That nets out the cash. This part asks for total debt.'] : null, [b, 'levsenior', 'That is only the bonds.']]),
      L('Secured debt to EBITDA?', 'x', a, 'Secured lenders only care about the debt that gets paid with them, not what sits behind them.', 'Secured leverage = secured debt / EBITDA', `Use only the ${M(s)} term loan.`, [`${M(s)} / ${M(e)} = ${X(a)}.`], [[tot, 'levall', 'That is total debt. The bonds are not secured.']]),
      ...(c ? [L('Net debt to EBITDA?', 'x', tot - c, 'Cash on hand could pay some of the debt off today.', 'Net leverage = (total debt - cash) / EBITDA', `Net debt is ${M(s + u)} minus ${M(cs)}.`, [`${M(s + u - cs)} / ${M(e)} = ${X(tot - c)}.`], [[tot + c, 'netsign', 'That adds the cash. It offsets debt.'], [tot, 'netskip', 'That skips the cash.']])] : [])],
    traps: [tr(['Accounts payable', M(R([30, 60, 80, 90]))], 'Payables are owed to suppliers. They are not borrowed money.'), tr(['Yearly interest', M(Math.max(5, Math.round((s + u) * .08 / 10) * 10))], 'Interest is for coverage, not leverage.'), tr(['CapEx', M(R([10, 20, 40]))], 'CapEx does not go into leverage.')] };
});

T('crd-cov', 'crd.lev', 5, () => {
  const e = rg(50, 600, 50), i = rg(10, 200, 5), cv = e / i, cx = rg(10, 300, 5), c2 = (e - cx) / i, da = R([15, 25, 35, 45]);
  if (!Number.isInteger(cv * 2) || !Number.isInteger(c2 * 2) || c2 < 1 || cv > 10 || c2 === cv) return;
  return { lead: `Can ${low(co())} pay its lenders?`, facts: mix([['EBITDA', M(e)], ['Yearly interest', M(i)], ['CapEx', M(cx)]]),
    parts: [
      L('How many times does EBITDA cover interest?', 'x', cv, 'If earnings fell, how far could they drop before interest could not be paid?', 'Interest coverage = EBITDA / interest', `Divide ${M(e)} by ${M(i)}.`, [`${M(e)} / ${M(i)} = ${X(cv)}.`], [[c2, 'covcapex', 'That already takes out CapEx. This part uses plain EBITDA.']]),
      L('How many times does EBITDA minus CapEx cover interest?', 'x', c2, 'A company has to keep its equipment running before it can pay anyone, so this is the tougher test.', 'Coverage after CapEx = (EBITDA - CapEx) / interest', `EBITDA after CapEx is ${M(e)} minus ${M(cx)}.`, [`${M(e - cx)} / ${M(i)} = ${X(c2)}.`], [[cv, 'covnocapex', 'That skips CapEx.'], [e / (i + cx), 'covbottom', 'That puts CapEx with the interest. Take it off EBITDA instead.']])],
    traps: [tr(['D&A', M(da)], 'EBITDA is already before D&A.', [0, (e - da) / i, 'covda', 'That takes D&A off. EBITDA is before D&A.']), tr(['Total debt', M(i * 10)], 'The debt balance is for leverage. Coverage uses the yearly interest.', [0, e / (i * 10), 'covdebt', 'That divides by the debt. Coverage uses interest.']), tr(['Dividends', M(R([5, 10, 20]))], 'Dividends come after lenders are paid.')] };
});

T('crd-dscr', 'crd.lev', 3, () => {
  const e = rg(100, 500, 50), cx = rg(20, 150, 10), tx = rg(10, 80, 10), i = rg(20, 120, 10), p = R([10, 20, 30, 40]), cf = e - cx - tx, ds = i + p, cv = cf / ds, k = R([1, 1.5, 2]);
  if (!Number.isInteger(cv * 2) || cv < 1 || cv > 5 || i === p) return;
  return { lead: `A lender wants to know if ${low(co())} makes enough real cash to cover everything it owes this year.`, facts: [['EBITDA', M(e)], ...mix([['CapEx', M(cx)], ['Cash taxes', M(tx)], ['Interest', M(i)], ['Required principal payments', M(p)]])],
    parts: [
      L('Cash it makes this year that can pay lenders?', 'M', cf, 'Take out what the company has to spend no matter what, before anyone gets paid.', 'Cash available = EBITDA - CapEx - cash taxes', `CapEx and taxes take ${M(cx + tx)}.`, [`${M(e)} - ${M(cx)} - ${M(tx)} = ${M(cf)}.`], [[cf - i, 'dscrint', 'That takes out interest. Interest is what this cash has to cover.'], [e - cx, 'dscrtax', 'That skips taxes.'], [e - tx, 'dscrcapex', 'That skips CapEx.']]),
      L('How many times does it cover interest plus required principal?', 'x', cv, 'Interest is not the only bill. Required principal has to be paid too.', 'Debt service coverage = cash available / (interest + required principal)', `The bill is ${M(i)} + ${M(p)}.`, [`${M(cf)} / ${M(ds)} = ${X(cv)}.`], [[cf / i, 'dscrprin', 'That covers only the interest. The required principal is due too.'], [e / ds, 'dscrebitda', 'That uses EBITDA. Take out CapEx and taxes first.']])],
    traps: [tr(['D&A', M(R([15, 25, 35]))], 'It is not cash, and EBITDA is already before it.'), tr(['Total debt', M(rg(300, 1200, 100))], 'Only what is due this year counts here.'), tr(['Cash on hand', M(R([15, 25, 45, 55]))], 'The question is about the cash it makes this year.')] };
});

T('crd-recap', 'crd.lev', 3, () => {
  const e = R([100, 200, 300, 400]), l = R([2, 3, 3.5, 4]), n = R([1, 1.5, 2]), i0 = e * l * R([8, 10]) / 100, r = R([8, 10, 12]), ni = e * n * r / 100, q = e * n * 100 / R([20, 25, 30, 40, 50, 60]), cv = e / (i0 + ni);
  if (![e * l, e * n, i0, ni, i0 + ni, q].every(okM) || !Number.isInteger(cv * 2)) return;
  return { lead: `The owner of ${low(co())} has the company borrow money to pay the owner a dividend.`, facts: [`EBITDA is ${M(e)}.`, `It already has ${M(e * l)} of debt and pays ${M(i0)} of interest.`, `It borrows ${M(e * n)} more at ${r}%.`, `The owner first put in ${M(q)}.`],
    parts: [
      L('Debt to EBITDA afterward?', 'x', l + n, 'The business is the same. It just owes more.', 'New leverage = (old debt + new debt) / EBITDA', `Total debt is ${M(e * l)} + ${M(e * n)}.`, [`${M(e * (l + n))} / ${M(e)} = ${X(l + n)}.`], [[l, 'recapold', 'That is the old leverage.'], [n, 'recapnew', 'That is only the new debt.']]),
      L('How many times does EBITDA cover interest afterward?', 'x', cv, 'Every new dollar of debt brings a new interest bill.', 'New coverage = EBITDA / (old interest + new interest)', `New interest is ${r}% of ${M(e * n)}.`, [`New interest: ${M(ni)}. Total: ${M(i0 + ni)}.`, `${M(e)} / ${M(i0 + ni)} = ${X(cv)}.`], [[e / i0, 'recapint', 'That uses only the old interest.'], [e / ni, 'recapint2', 'That uses only the new interest.']]),
      L('What percent of its money did the owner just get back?', '%', e * n / q * 100, 'The whole new loan went to the owner.', 'Share returned = dividend / equity put in', `Divide ${M(e * n)} by ${M(q)}.`, [`${M(e * n)} / ${M(q)} = ${pc(e * n / q * 100)}.`])],
    traps: [tr(`The company has ${M(R([20, 40, 60]))} of CapEx.`, 'These tests use EBITDA before CapEx.'), tr(`The owner bought it ${R([2, 3])} years ago.`, 'The timing does not change leverage or coverage.'), tr(`Its tax rate is ${R([20, 25])}%.`, 'Coverage is before tax.')] };
});

// ---- covenants and capacity ----
T('crd-cush', 'crd.cov', 4, () => {
  const k = R([4, 5, 6, 7, 7.5, 8]), c = R([10, 20, 25, 30, 40, 50]), e = rg(50, 500, 10), mn = e * (100 - c) / 100, d = mn * k, l = d / e;
  if (!okM(mn) || !okM(d) || !Number.isInteger(l * 2)) return;
  return { lead: `The loan agreement at ${low(co())} says total debt cannot go above ${X(k)} EBITDA.`, facts: mix([`It has ${M(d)} of debt.`, `EBITDA is ${M(e)}.`]),
    parts: [
      L('Debt to EBITDA today?', 'x', l, 'See how close it is to the limit first.', 'Leverage = debt / EBITDA', `Divide ${M(d)} by ${M(e)}.`, [`${M(d)} / ${M(e)} = ${X(l)}.`]),
      L('How low can EBITDA go before it breaks the limit?', 'M', mn, 'The debt stays the same. Find the EBITDA that puts it right at the line.', 'Lowest EBITDA = debt / covenant multiple', `At the limit, ${M(d)} equals ${X(k)} EBITDA.`, [`${M(d)} / ${k} = ${M(mn)}.`], [[e - mn, 'cushdrop', 'That is how far it can fall. The question asks where it ends up.']]),
      L('What percent can EBITDA fall?', '%', c, 'Measure the drop against where EBITDA is now.', 'Cushion = (EBITDA today - lowest EBITDA) / EBITDA today', `It can fall from ${M(e)} to ${M(mn)}.`, [`${M(e - mn)} / ${M(e)} = ${c}%.`], [[(e - mn) / mn * 100, 'cushbase', 'That divides by the low point. Divide by today\'s EBITDA.'], [100 - c, 'cushflip', 'That is how much of EBITDA has to stay.']])],
    traps: [tr(`Interest is ${M(Math.max(5, Math.round(d * .08 / 10) * 10))} a year.`, 'This limit is on debt, not interest.'), tr(`It has ${M(R([20, 30, 40, 60]))} of cash.`, 'The limit is on total debt, so cash does not help.'), tr(`EBITDA was ${M(e + R([20, 30]))} last year.`, 'The cushion is measured from today.')] };
});

T('crd-room', 'crd.cov', 4, () => {
  const e = rg(50, 500, 50), k = R([4, 4.5, 5, 5.5, 6, 6.5, 7]), l = k - R([.5, 1, 1.5, 2]), d = e * l, mx = e * k, c = R([20, 40, 60, 80]);
  if (!okM(d) || !okM(mx)) return;
  return { lead: `${co()} wants to borrow more for a small acquisition. The target has no EBITDA yet.`, facts: [`EBITDA is ${M(e)}.`, `It has ${M(d)} of debt.`, `Its lenders cap total debt at ${X(k)} EBITDA.`],
    parts: [
      L('What is the most total debt it can have?', 'M', mx, 'The cap is written as a multiple, so turn it into dollars.', 'Maximum debt = covenant multiple x EBITDA', `Multiply ${M(e)} by ${k}.`, [`${k} x ${M(e)} = ${M(mx)}.`], [[d, 'roomnow', 'That is what it has now.']]),
      L('How much more can it borrow?', 'M', mx - d, 'Part of the limit is already used up.', 'Room = maximum debt - current debt', `Take ${M(d)} off ${M(mx)}.`, [`${M(mx)} - ${M(d)} = ${M(mx - d)}.`], [[mx, 'roomall', 'That is the total allowed. Some is already used.']])],
    traps: [tr(`It has ${M(c)} of cash.`, 'The cap is on total debt, not debt minus cash.', [1, mx - d + c, 'roomcash', 'That counts the cash as extra room. The cap is on total debt.']), tr(`It owes suppliers ${M(c + 10)}.`, 'Money owed to suppliers is not debt under the cap.', [1, mx - d - c - 10, 'roompay', 'That counts payables as debt.']), tr(`Its debt costs ${R([7, 8, 9])}%.`, 'This limit is on the amount of debt.')] };
});

T('crd-cap', 'crd.cov', 4, () => {
  const e = rg(50, 600, 50), k = R([2, 2.5, 4, 5]), r = R([5, 8, 10]), i = e / k, mx = i * 100 / r, l = mx / e, ex = e * R([1, 1.5, 2]);
  if (!okM(i) || !okM(mx) || !okM(ex) || !Number.isInteger(l * 2) || ex >= mx || l > 8) return;
  return { lead: `How much debt can ${low(co())} carry?`, facts: mix([`EBITDA is ${M(e)}.`, `Lenders want EBITDA to cover interest at least ${X(k)}.`, `Its debt costs ${r}%.`, `It already has ${M(ex)} of debt, all at ${r}%.`]),
    parts: [
      L('What is the most interest it can pay in a year?', 'M', i, 'Turn the coverage rule around to get the biggest interest bill it can handle.', 'Maximum interest = EBITDA / required coverage', `Divide ${M(e)} by ${k}.`, [`${M(e)} / ${k} = ${M(i)}.`], [[e * k, 'capflip', 'That multiplies. If EBITDA has to cover interest several times, interest is smaller than EBITDA.']]),
      L('What is the most total debt that supports?', 'M', mx, 'Ask how big a loan creates that much interest at this rate.', 'Maximum debt = maximum interest / interest rate', `${M(i)} is ${r}% of the loan.`, [`${M(i)} / ${r}% = ${M(mx)}, or ${X(l)} EBITDA.`], [[i * r, 'capmult', 'That multiplies by the rate as a whole number. Divide by the rate.']]),
      L('How much can it still borrow?', 'M', mx - ex, 'Some of that room is already taken.', 'Room = maximum debt - current debt', `Take ${M(ex)} off ${M(mx)}.`, [`${M(mx)} - ${M(ex)} = ${M(mx - ex)}.`], [[mx, 'roomall', 'That is the total. It already has some debt.']])],
    traps: [...[R([20, 25])].map(t => tr(`Its tax rate is ${t}%.`, 'Coverage is measured before tax.', [0, e * (100 - t) / 100 / k, 'captax', 'That takes tax off EBITDA. Coverage is before tax.'])), tr(`CapEx is ${M(R([20, 30, 40]))}.`, 'The lenders\' rule here uses EBITDA before CapEx.'), tr(`Its stock is worth ${M(e * 8)}.`, 'Stock value does not pay interest.')] };
});

// ---- loans and rates ----
T('crd-float', 'crd.loan', 4, () => {
  const d = rg(200, 2000, 100), b = R([3, 4]), s = R([200, 300, 400, 500, 600]), r = b + s / 100, u = R([1, -1, 1, 2]), i0 = d * r / 100, x = d * u / 100, t = R([25, 20]), ni = -x * (100 - t) / 100;
  if (![i0, x, ni, i0 + x].every(okM)) return;
  const fx = rg(100, 800, 100);
  return { lead: `${co()} has a loan whose rate moves with the market.`, facts: [`The loan is ${M(d)}, with no hedge.`, `It pays the base rate plus ${s} basis points.`, `The base rate goes from ${b}% to ${b + u}%.`, tt(t)],
    parts: [
      L('Yearly interest on the loan before the move?', 'M', i0, 'A hundred basis points is one percent. Add the spread to the base rate.', 'Interest = debt x (base rate + spread)', `The rate is ${b}% + ${s / 100}%.`, [`${r}% x ${M(d)} = ${M(i0)}.`], [[d * b / 100, 'floatspread', 'That leaves out the spread.'], [d * s / 10000, 'floatbase', 'That leaves out the base rate.']]),
      C('Change in yearly interest after the move?', x, 'Only the base rate moved. The spread is fixed in the contract.', 'Change in interest = debt x change in base rate', `The base rate moved by ${Math.abs(u)}%.`, [`${M(d)} x ${Math.abs(u)}% = ${ud(x)}.`], [[i0 + x, 'floatlevel', 'That is the new total. The question asks for the change.']]),
      C('Change in net income?', ni, 'Interest is deductible, so the government shares the change.', 'Change in net income = -change in interest x (1 - tax rate)', `Take ${t}% tax off the change in interest.`, [`${M(x)} x ${100 - t}% = ${ud(ni)}.`], [[-x, 'tax', 'That is before the tax effect.']])],
    traps: [tr(`It also has ${M(fx)} of bonds at a fixed rate.`, 'A fixed rate does not move.', [1, (d + fx) * u / 100, 'fixedfloat', 'That moves the fixed-rate bonds too. Their rate is locked.']), tr(`The loan is due in ${R([5, 6, 7])} years.`, 'The due date does not change this year\'s interest.'), tr(`EBITDA is ${M(rg(150, 600, 50))}.`, 'EBITDA is before interest.')] };
});

T('crd-oid', 'crd.loan', 3, () => {
  const d = R([500, 1000, 2000, 400, 800]), o = R([99, 98, 96, 92]), pts = 100 - o, b = R([3, 4, 5]), s = R([300, 400, 500, 600]), y = b + s / 100 + pts / 4, cash = d * o / 100, by = pts / 4;
  if (!Number.isInteger(by) || !okM(cash) || !okM(d - cash)) return;
  return { lead: `${co()} raises a loan that investors buy at a discount.`, facts: [`The loan is ${M(d)}.`, `It is sold at a discount of ${pts} points, so lenders pay ${o === 96 ? '96' : o} cents on the dollar.`, `It pays the base rate plus ${s} basis points, and the base rate is ${b}%.`, 'The market spreads the discount over 4 years.'],
    parts: [
      L('How much cash do the lenders hand over?', 'M', cash, 'Lenders pay less than the face amount, but the company still owes all of it.', 'Cash paid = face amount - discount', `The discount is ${pts}% of ${M(d)}.`, [`Discount: ${M(d - cash)}.`, `${M(d)} - ${M(d - cash)} = ${M(cash)}.`], [[d, 'oidface', 'That is what the company owes. The lenders paid less than that.'], [d - cash, 'oiddisc', 'That is the discount itself.']]),
      L('Roughly what yearly return do lenders earn?', '%', y, 'They earn the interest plus a little extra each year from buying at a discount.', 'Yield = base rate + spread + discount / 4', `The interest rate is ${b}% + ${s / 100}%.`, [`Interest: ${b + s / 100}%.`, `Discount: ${pts} points / 4 = ${by}% a year.`, `Yield: ${y}%.`], [[b + s / 100, 'oidskip', 'That leaves out the discount, which adds to the return.'], [b + s / 100 + pts, 'oidall', 'That counts the whole discount in one year. Spread it over 4.']])],
    traps: [tr(`The loan is due in ${R([6, 7, 8])} years.`, 'The market convention spreads the discount over 4 years, whatever the due date.', [1, b + s / 100 + pts / 7, 'oidmat', 'That spreads the discount to the due date. The market uses 4 years.']), tr(`The company pays its bank a ${R([2, 3])}% fee for arranging it.`, 'The fee goes to the bank. It changes neither what lenders pay nor what they earn.'), tr(`EBITDA is ${M(d / 5)}.`, 'EBITDA does not change the yield.')] };
});

T('crd-pik', 'crd.loan', 3, () => {
  const [t, bs] = TX(), r = R([5, 8, 10, 12, 15]), i = bs * R([1, 2, 3]), d = i * 100 / r, ni = -i * (100 - t) / 100, c = i * t / 100;
  if (!okM(d) || !okM(i) || !okM(d + i) || d < 100) return;
  return { lead: `${co()} chooses to add this year's interest to its loan instead of paying cash.`, facts: [`The loan is ${M(d)} at ${r}%.`, `${tt(t)} Assume the interest is deductible. Compare with no interest at all.`],
    parts: [
      C('Change in net income?', ni, 'Owing more is still a cost, even if no cash leaves today.', 'Change in net income = -interest x (1 - tax rate)', `Interest is ${r}% of ${M(d)}.`, [`Interest ${M(i)}, tax saving ${M(c)}.`, `Net income down ${M(ni)}.`], [[0, 'pikfree', 'It still counts as an expense, even though it is not paid in cash.'], [-i, 'tax', pre], [-c, 'taxpiece', txo]]),
      C('Change in cash?', c, 'Nothing was paid to the lender, but the tax bill went down.', 'Change in cash = change in net income + unpaid interest', `Net income is down ${M(ni)}. Add back the ${M(i)} that was not paid.`, [`Net income down ${M(ni)}, add back ${M(i)}.`, `Cash up ${M(c)}.`], [[ni, 'addback', 'That treats the interest as paid. It was added to the loan.'], [-i, 'pikcash', 'That pays the interest in cash and forgets the tax saving. The interest was added to the loan.']]),
      L('What does it owe on this loan at the end of the year?', 'M', d + i, 'The unpaid interest becomes part of the loan, and next year\'s interest is charged on it too.', 'Ending balance = starting balance + unpaid interest', `Add the interest to ${M(d)}.`, [`${M(d)} + ${M(i)} = ${M(d + i)}.`], [[d, 'pikbal', 'The balance grows, because the interest was added to it.'], [d - i, 'pikpay', 'That pays the loan down. Skipping interest makes it grow.']])],
    traps: [tr(`Paying in cash would have cost ${r - 1}%.`, 'It chose the higher rate in exchange for keeping its cash.', [2, d * (100 + r - 1) / 100, 'pikrate', 'That uses the cash rate. It did not pay in cash.']), ...bg()] };
});

T('crd-rev', 'crd.loan', 2, () => {
  const l = rg(200, 1000, 100), w = l * R([.2, .25, .4, .5, .6, .75]), r = R([5, 6, 8, 10]), uf = R([1]), i = w * r / 100, f = (l - w) * uf / 100;
  if (![w, l - w, i, f, i + f].every(okM) || i === f || w === l - w) return;
  return { lead: `${co()} has a credit line that it uses like a credit card.`, facts: [`The line is ${M(l)}.`, `It has borrowed ${M(w)} of it all year.`, `Borrowed money costs ${r}%.`, `The part it does not use costs a ${uf}% fee.`],
    parts: [
      L('How much can it still draw?', 'M', l - w, 'A credit line is a limit. Take off what is already used.', 'Available = total line - amount drawn', `Take ${M(w)} off ${M(l)}.`, [`${M(l)} - ${M(w)} = ${M(l - w)}.`], [[l, 'revall', 'That is the whole line. Part of it is used.']]),
      L('Total cost of the line for the year?', 'M', i + f, 'The bank charges for the money you took and for keeping the rest ready.', 'Cost = drawn amount x rate + unused amount x fee', `The borrowed part costs ${r}% of ${M(w)}.`, [`Interest: ${M(i)}. Unused fee: ${M(f)}.`, `Total: ${M(i + f)}.`], [[i, 'revfee', 'That leaves out the fee on the unused part.'], [l * r / 100, 'revfull', 'That charges interest on the whole line. Interest is only on what it borrowed.'], [i + l * uf / 100, 'revfeeall', 'That charges the fee on the whole line. The fee is only on the unused part.']])],
    traps: [tr(`It also has a ${M(rg(200, 900, 100))} term loan.`, 'The term loan is separate from the credit line.'), tr(`The line expires in ${R([3, 5])} years.`, 'The end date does not change this year\'s cost.'), tr(`It has ${M(R([30, 40, 70]))} of cash.`, 'Its own cash is not part of the line.')] };
});

T('crd-amort', 'crd.loan', 2, () => {
  const d = rg(200, 2000, 100), a = R([5, 10, 20]), r = R([5, 8, 10]), p = d * a / 100, i1 = d * r / 100, i2 = (d - p) * r / 100;
  if (![p, i1, i2, i1 + p].every(okM) || i1 === p) return;
  return { lead: `${co()} takes out a term loan and pays part of it back each year.`, facts: [`The loan is ${M(d)} at ${r}%.`, `It repays ${a}% of the original loan at the end of each year.`],
    parts: [
      L('Interest plus principal paid at the end of year one?', 'M', i1 + p, 'Two checks go out: one for interest and one for principal.', 'Debt service = interest + principal', `Interest is ${r}% of ${M(d)}.`, [`Interest ${M(i1)} + principal ${M(p)} = ${M(i1 + p)}.`], [[i1, 'amortprin', 'That is only the interest.'], [p, 'amortint', 'That is only the principal.']]),
      L('Interest in year two?', 'M', i2, 'Interest is charged on what you still owe, and you owe less now.', 'Interest = remaining balance x rate', `The balance is now ${M(d)} minus ${M(p)}.`, [`${M(d - p)} x ${r}% = ${M(i2)}.`], [[i1, 'amortbal', 'That charges interest on the original loan. Part of it has been repaid.'], [p * r / 100, 'amortpaid', 'That charges interest on the part it paid off. Use what is still owed.']])],
    traps: [tr(`The loan is due in ${a === 20 ? 5 : R([5, 6, 7])} years.`, 'The due date does not change what it pays in years one and two.'), tr(`The bank charged a ${R([1, 2, 3])}% fee up front.`, 'The fee was paid when the loan was made. It is not interest or principal.'), tr(`EBITDA is ${M(rg(100, 500, 50))}.`, 'EBITDA tells you if it can pay, not what it owes.')] };
});

T('crd-hung', 'crd.loan', 1, () => {
  const d = rg(400, 3000, 100), f = R([1, 2, 3]), s = R([99, 98, 97, 95, 92, 90]), fee = d * f / 100, ls = d * (100 - s) / 100, n = fee - ls;
  if (!okM(fee) || !okM(ls) || !n || !okM(n)) return;
  return { lead: 'A bank promises to fund a buyout and plans to sell the loan to investors. Then the market drops.', facts: [`The loan is ${M(d)}.`, `The bank earns a ${f}% fee.`, `It can only sell the loan for ${100 - s}% below face value.`],
    parts: [
      L('Fee earned?', 'M', fee, 'The fee is paid for taking the risk, on the whole amount it promised.', 'Fee = loan x fee rate', `Take ${f}% of ${M(d)}.`, [`${M(d)} x ${f}% = ${M(fee)}.`]),
      C('Net gain or loss for the bank?', n, 'The bank made a promise at face value, so it eats any drop in price. The fee is its only cushion.', 'Net result = fee - discount on the sale', `The discount is ${100 - s}% of ${M(d)}.`, [`Discount: ${M(ls)}.`, `${M(fee)} - ${M(ls)} = ${sgn(n)}.`], [[fee, 'hungskip', 'That skips the loss on selling the loan.'], [-ls, 'hungfee', 'That skips the fee it earned.']], GL)],
    traps: [tr(`The company being bought has ${M(rg(200, 600, 100))} of EBITDA.`, 'It explains the size of the loan, not the bank\'s result.'), tr(`The loan pays ${R([8, 9, 10])}% interest.`, 'Interest goes to whoever ends up holding the loan.'), tr(`The bank did ${R([10, 20, 30])} deals like this last year.`, 'The other deals do not change this one.')] };
});

// ---- bonds ----
T('crd-cy', 'crd.bond', 3, () => {
  const c = R([4, 5, 6, 8, 9, 10, 12]), p = R([40, 50, 60, 75, 80, 90, 100, 120, 125, 150]), y = c / p * 100;
  const cmp = R([6, 7, 9].filter(z => p > 100 ? z < c : z > c)); if (!cmp) return;
  if (!Number.isInteger(y) || p === 100 || y > 25) return;
  return { lead: 'You are looking at a bond that no longer trades at face value.', facts: [`Its face value is ${D(100)}.`, `It pays a ${c}% coupon.`, `It trades at ${D(p)}.`],
    parts: [L('Current yield?', '%', y, 'The payment is set by the face value, but your return depends on what you pay today.', 'Current yield = yearly coupon / market price', `The coupon is ${c}% of ${D(100)}, which is ${D(c)} a year.`, [`${D(c)} / ${D(p)} = ${pc(y)}.`], [[c, 'cycoupon', 'That is the coupon rate. Divide the payment by today\'s price.'], [c * p / 100, 'cyflip', 'That multiplies by the price. Divide instead.']])],
    traps: [tr(`It matures in ${R([5, 7, 10])} years.`, 'Maturity matters for yield to maturity, not current yield.'), tr(`Similar bonds yield ${cmp}%.`, 'That is what you compare it with.'), tr(`It was issued ${R([2, 3, 5])} years ago.`, 'Its age does not change the current yield.')] };
});

T('crd-ytm', 'crd.bond', 2, () => {
  const c = R([4, 5, 6, 7, 8, 9, 10]), n = R([2, 4, 5, 8, 10]), g = R([10, 20, 40]), p = 100 - g, pull = g / n, inc = c + pull, av = (100 + p) / 2, y = inc / av * 100;
  if (!Number.isInteger(pull) || !Number.isInteger(y) || y > 30) return;
  return { lead: 'You buy a bond below face value and hold it until it is paid off.', facts: [`Its face value is ${D(100)}, and you pay ${D(p)}.`, `It pays a ${c}% coupon.`, `It matures in ${n} years.`],
    parts: [
      L('How much do you gain a year from the price moving up to face value?', '$', pull, 'You paid less than you get back. Spread that gain over the years you hold it.', 'Yearly gain = (face value - price) / years', `The total gain is ${D(100)} minus ${D(p)}.`, [`${D(g)} / ${n} years = ${D(pull)} a year.`], [[g, 'ytmall', 'That is the whole gain. Spread it over the years.']]),
      L('Roughly what is your yearly return, using the average of the price and face value?', '%', y, 'You earn the coupon plus that yearly gain, on the average price over the life of the bond.', 'Approximate yield to maturity = (coupon + yearly gain) / average of price and face value', `You make ${D(c)} + ${D(pull)} a year. The average price is ${D(av)}.`, [`${D(inc)} / ${D(av)} = ${pc(y)}.`], [[c / p * 100, 'ytmcy', 'That is only the coupon over the price. Add the yearly gain.'], [inc, 'ytmpar', 'That divides by face value. Use the average price.'], [inc / p * 100, 'ytmprice', 'That divides by the price you paid. Use the average of the price and face value.']].filter(z => Math.abs(z[0] - y) > .7), { tol: .5 })],
    traps: [tr(`The company has ${M(rg(200, 900, 100))} of other debt.`, 'It affects how risky the bond is, not this math.'), tr(`It was first sold at ${D(100)}.`, 'What matters is what you paid.'), tr(`Treasuries yield ${R([3, 4])}%.`, 'That is what you compare the return with.')] };
});

T('crd-dur', 'crd.bond', 3, () => {
  const d = R([2, 3, 4, 5, 6, 8, 10]), b = R([50, 100, 200]), s = R([1, -1]), ch = -s * d * b / 100, v = rg(100, 2000, 100), x = v * ch / 100;
  if (!Number.isInteger(ch) || Math.abs(ch) > 16 || !okM(x)) return;
  return { lead: 'A fund owns a portfolio of bonds, and interest rates move.', facts: [`The bonds are worth ${M(v)}.`, `Their duration is ${d}.`, `Yields go ${s > 0 ? 'up' : 'down'} ${b} basis points.`],
    parts: [
      C('Roughly what percent does the price change?', ch, 'When rates go up, old bonds paying less look worse, so their price falls. Duration tells you how much.', 'Price change = -duration x change in yield', `${b} basis points is ${b / 100 < 1 ? 'half of 1%' : b / 100 + '%'}.`, [`${d} x ${b / 100 < 1 ? 'half of 1%' : b / 100 + '%'} = ${s > 0 ? 'down' : 'up'} ${pc(ch)}.`], [[-s * b / 100, 'durskip', 'That moves the price by the change in yield. Multiply by duration.']], { u: '%' }),
      C('How many dollars is that?', x, 'Apply the percent to what the bonds are worth.', 'Dollar change = value x percent change', `Take ${pc(ch)} of ${M(v)}.`, [`${M(v)} x ${pc(ch)} = ${ud(x)}.`])],
    traps: [tr(`The bonds pay a ${R([4, 5, 6])}% coupon.`, 'The coupon is already built into the duration.'), tr(`The bonds mature in ${d + R([1, 2, 3])} years on average.`, 'Duration is the number to use. It is shorter than maturity because of the coupons.'), tr(`The fund paid ${M(v + 100)} for them.`, 'Price moves apply to today\'s value.', [1, (v + 100) * ch / 100, 'durcost', 'That uses what the fund paid. Use what the bonds are worth now.'])] };
});

T('crd-call', 'crd.bond', 1, () => {
  const c = R([6, 8, 9, 10, 12]), d = rg(200, 2000, 100), pr = R([2, 3, 4, 5]), n = c - R([2, 3, 4]), pm = d * pr / 100, sv = d * (c - n) / 100, y = pm / sv;
  if (!okM(pm) || !okM(sv) || !Number.isInteger(y) || y < 1 || y > 5) return;
  return { lead: `Rates have dropped, and ${low(co())} thinks about replacing its bonds with cheaper ones. Ignore taxes.`, facts: [`It has ${M(d)} of bonds paying ${c}%.`, `New bonds would cost ${n}%.`, `Paying off the old ones early costs a ${pr}% penalty.`],
    parts: [
      L('Interest saved each year?', 'M', sv, 'Same amount of debt, lower rate.', 'Yearly savings = debt x (old rate - new rate)', `The rate drops from ${c}% to ${n}%.`, [`${M(d)} x ${c - n}% = ${M(sv)}.`], [[d * n / 100, 'callnew', 'That is the new interest bill. The savings are the difference.']]),
      L('How many years until the savings cover the penalty?', 'yr', y, 'You pay once and save every year.', 'Payback = penalty / yearly savings', `The penalty is ${pr}% of ${M(d)}.`, [`Penalty: ${M(pm)}.`, `${M(pm)} / ${M(sv)} = ${y} years.`], [[sv / pm, 'callflip', 'That is upside down. Divide the penalty by the savings.']])],
    traps: [tr(`The bonds mature in ${y + R([3, 4, 5])} years.`, 'It only matters that they last longer than the payback.'), tr(`EBITDA is ${M(rg(150, 600, 50))}.`, 'Refinancing does not change EBITDA.'), tr(`It issued the bonds ${R([3, 4, 5])} years ago.`, 'What matters is what is left, not when they started.')] };
});

// ---- distress and losses ----
T('crd-wat', 'crd.dis', 4, () => {
  const e = R([50, 100, 200]), m = R([3, 4, 5, 6]), c = R([20, 40, 50, 60, 100]), rv = rg(50, 300, 50), p = R([20, 25, 40, 50, 60, 75, 80]), tl = rg(200, 1200, 100), sb = rg(100, 500, 100), tot = e * m + c, left = tot - rv, rc = left / tl * 100, full = left >= tl, sl = full ? left - tl : 0, sr = full ? sl / sb * 100 : 0;
  if (left <= 0 || !okM(tot) || !okM(left) || (!full && !Number.isInteger(rc)) || (full && (!Number.isInteger(sr) || sr > 100 || !sl))) return;
  if (!full && rc > 35 && rc % 5 || full && sr > 35 && sr % 5) return;
  return { lead: `${co()} cannot pay its debts and gets sold. Lenders are paid in order.`, facts: [`It has ${M(e)} of EBITDA and sells for ${m}x.`, `It has ${M(c)} of cash, which also goes to lenders.`, `First in line: a ${M(rv)} credit line, fully drawn.`, `Second in line: a ${M(tl)} term loan.`, `Last in line: ${M(sb)} of bonds.`],
    parts: [
      L('How much money is there for lenders?', 'M', tot, 'Count what the business sells for plus the cash in the bank.', 'Available = EBITDA x sale multiple + cash', `The sale brings in ${M(e)} x ${m}.`, [`${M(e * m)} + ${M(c)} = ${M(tot)}.`], [[e * m, 'watcash', 'That leaves out the cash.'], [e * m - c, 'watcashx', 'That subtracts the cash. It is there to pay lenders.']]),
      L('What percent does the term loan get back?', '%', full ? 100 : rc, 'The lender in front gets paid in full before the next one sees a dollar.', 'Recovery = money left when it is your turn / amount owed, up to 100%', `The credit line takes ${M(rv)} first.`, [`Left after the credit line: ${M(left)}.`, full ? `That covers all ${M(tl)}, so 100%.` : `${M(left)} / ${M(tl)} = ${pc(rc)}.`], [full ? null : [tot / tl * 100, 'watsenior', 'That skips the credit line, which gets paid first.'], full ? null : [tot / (rv + tl + sb) * 100, 'watshare', 'That splits the money evenly. Lenders get paid in order.'], full ? [left / tl * 100, 'watover', 'A lender never gets more than it is owed.'] : null]),
      L('What percent do the bonds get back?', '%', sr, 'The last in line gets only what nobody ahead of them needed.', 'Recovery = whatever is left / amount owed', full ? `After the term loan, ${M(left)} minus ${M(tl)} is left.` : 'See whether anything is left after the term loan.', [full ? `${M(sl)} / ${M(sb)} = ${pc(sr)}.` : 'The term loan was not paid in full, so nothing is left.'], [full ? [left / sb * 100 <= 100 ? left / sb * 100 : NaN, 'watjunior', 'That skips the term loan, which gets paid first.'] : [tot / (rv + tl + sb) * 100, 'watshare', 'That splits the money evenly. The bonds are last in line.']])],
    traps: [tr(`Healthy companies like it sell for ${m + R([3, 4])}x.`, 'It is in trouble, so use what it really sold for.'), tr(`Its stock was worth ${M(rg(300, 900, 100))} two years ago.`, 'Shareholders come after every lender.'), tr(`The bonds pay ${R([10, 11, 12])}%.`, 'A higher rate does not move them up the line.')] };
});

T('crd-hold', 'crd.dis', 1, () => {
  const mk = () => [rg(50, 500, 50), rg(50, 500, 50)], a = mk(), b = mk(), h = rg(50, 400, 50);
  const ra = Math.min(1, a[0] / a[1]), rb = Math.min(1, b[0] / b[1]), up = Math.max(0, a[0] - a[1]) + Math.max(0, b[0] - b[1]), rh = Math.min(1, up / h);
  if (ra >= 1 || rb < 1 || up <= 0 || rh >= 1 || !Number.isInteger(+(ra * 100).toFixed(6)) || !Number.isInteger(+(rh * 100).toFixed(6))) return;
  return { lead: 'A parent company in trouble owns two businesses. Each one owes its own lenders, and the parent does not guarantee their debt.', facts: [`Business A is worth ${M(a[0])} and owes ${M(a[1])}.`, `Business B is worth ${M(b[0])} and owes ${M(b[1])}.`, `The parent owes ${M(h)} of its own.`],
    parts: [
      L('What percent do Business A\'s lenders get back?', '%', ra * 100, 'They can only reach the business that borrowed from them.', 'Recovery = value of the business / its debt, up to 100%', `Compare ${M(a[0])} with ${M(a[1])}.`, [`${M(a[0])} / ${M(a[1])} = ${pc(ra * 100)}.`], [[Math.min(100, (a[0] + b[0]) / (a[1] + b[1]) * 100), 'holdpool', 'That pools the two businesses. Each one stands alone.']]),
      L('How much value is left to flow up to the parent?', 'M', up, 'The parent owns what is left of each business after that business pays its own lenders. It is never less than zero.', 'Value to parent = what is left of each business after its debt', `Business B has ${M(b[0])} minus ${M(b[1])} left.`, [`Business A: nothing left.`, `Business B: ${M(up)}.`], [[a[0] + b[0], 'holdgross', 'That sends up all of the value. Each business pays its own lenders first.'], [up - (a[1] - a[0]), 'holdneg', 'That takes A\'s shortfall out of B. A\'s lenders cannot reach B.']]),
      L('What percent do the parent\'s lenders get back?', '%', rh * 100, 'They only get what flows up from the businesses.', 'Recovery = value to parent / parent\'s debt', `Compare ${M(up)} with ${M(h)}.`, [`${M(up)} / ${M(h)} = ${pc(rh * 100)}.`], [[Math.min(100, (a[0] + b[0]) / (a[1] + b[1] + h) * 100), 'holdpool2', 'That pools everything. The parent\'s lenders stand behind each business\'s own lenders.']])],
    traps: [tr(`Business A earned ${M(R([10, 20, 30]))} last year.`, 'You already know what it is worth.'), tr(`The parent has ${R([2, 3, 4])} offices.`, 'The number of offices does not change what lenders get.'), tr(`Business B grew ${R([5, 10])}%.`, 'Its growth is already in its value.')] };
});

T('crd-swap', 'crd.dis', 1, () => {
  const f = rg(100, 1000, 100), h = R([40, 50, 60]), paid = f * h / 100, [mo, r] = R([[2, 15], [2.5, 20], [3, 25]]), need = paid * mo, w = R([10, 20, 25, 30, 40, 50]), eq = need * 100 / w;
  if (![paid, need, eq].every(okM)) return;
  return { lead: `Investors bought the debt of ${low(co())} at a discount because it is in trouble. They will trade it for shares if the return is good enough.`, facts: [`The debt has a face value of ${M(f)}.`, `The investors paid ${h} cents on the dollar.`, `The investors want about ${r}% a year over 5 years.`, `If the turnaround works, the equity will be worth ${M(eq)} in year 5.`],
    parts: [
      L('How much did the investors pay?', 'M', paid, 'Their return is measured on what they spent, not on what the debt says.', 'Cost = face value x price', `Take ${h}% of ${M(f)}.`, [`${M(f)} x ${h}% = ${M(paid)}.`], [[f, 'swapface', 'That is the face value. They paid less.']]),
      L('How much do they need back in year 5?', 'M', need, `Turn ${r}% over 5 years into a multiple of money.`, 'Money needed = cost x multiple of money', `${r}% over 5 years is about ${X(mo)}.`, [`${M(paid)} x ${mo} = ${M(need)}.`], [[f * mo, 'swapface', 'That starts from the face value. Start from what they paid.'], [paid * (1 + r / 100), 'oneyear', 'That is only one year of return.']], { tol: need * .03 }),
      L('What percent of the shares do they need?', '%', w, 'Ask what slice of the future pie is worth that much.', 'Ownership = money needed / future equity value', `Divide ${M(need)} by ${M(eq)}.`, [`${M(need)} / ${M(eq)} = ${w}%.`], [[paid / eq * 100, 'swapnow', 'That uses what they paid. They need the bigger number in year 5.']])],
    traps: [tr(`The debt pays ${R([8, 10, 12])}% interest.`, 'They give up the interest when they trade it for shares.'), tr(`EBITDA is ${M(R([20, 30, 40]))} now.`, 'What matters is the equity value in year 5.'), tr(`The old shareholders paid ${M(rg(200, 900, 100))} for the company.`, 'What they paid is gone.')] };
});

T('crd-el', 'crd.dis', 3, () => {
  const a = rg(200, 5000, 100), p = R([2, 4, 5, 10]), rc = R([40, 50, 60, 75, 80]), l = p * (100 - rc) / 100, s = R([300, 400, 500, 600, 800]);
  if (!Number.isInteger(l) || !okM(a * l / 100) || s / 100 - l < 1 || !okM(a * p / 100)) return;
  return { lead: 'A lender has a portfolio of loans to small companies.', facts: [`It has ${M(a)} of loans.`, `It expects ${p}% of its loans to default each year.`, `When a loan defaults, it gets back ${rc} cents on the dollar.`, `It earns ${s} basis points over its cost of money.`],
    parts: [
      L('Expected loss each year?', 'M', a * l / 100, 'A default is not a total loss. You only lose the part you do not get back.', 'Expected loss = loans x default rate x (1 - recovery rate)', `Loans that default: ${p}% of ${M(a)}.`, [`Defaults: ${M(a * p / 100)}.`, `Lost: ${100 - rc}% of that = ${M(a * l / 100)}.`], [[a * p / 100, 'elrec', 'That loses the whole loan. It gets some of it back.'], [a * p * rc / 10000, 'elflip', 'That is what it gets back. The loss is the other part.']]),
      L('What spread is left after losses, as a percent of loans?', '%', s / 100 - l, 'The extra interest has to pay for the loans that go bad.', 'Spread after losses = spread - default rate x (1 - recovery rate)', `The spread is ${s / 100}%. Take off the yearly loss rate.`, [`Loss rate: ${p}% x ${100 - rc}% = ${l}%.`, `${s / 100}% - ${l}% = ${s / 100 - l}%.`], [[s / 100 - p, 'elrec', 'That takes off the whole default rate. Some of the money comes back.'], [s / 100, 'elskip', 'That skips the losses.']])],
    traps: [tr(`The biggest loan is ${M(R([20, 30, 40]))}.`, 'It matters for risk, not for the average loss.'), tr(`Its own borrowing costs ${R([3, 4, 5, 6].filter(z => z !== l))}%.`, 'The spread is already over its cost of money.'), tr(`Last year ${p + 1}% of its loans defaulted.`, 'Use what it expects from here.', [0, a * (p + 1) * (100 - rc) / 10000, 'ellast', 'That uses last year\'s default rate.'])] };
});
