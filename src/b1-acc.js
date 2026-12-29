// ==================== ACCOUNTING ====================
const pre = 'That is the full pre-tax amount. The tax bill moves too, so take it after tax.';
const txo = 'That is only the change in tax. Net income moves by what is left.';

T('acc-opex', 'acc.exp', 4, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = -x * (100 - t) / 100, sv = x * t / 100, c = co();
  const [ev, what] = R([['hires a new sales team', 'The team costs'], ['signs a new office cleaning contract', 'The contract costs'], ['runs an ad campaign', 'The campaign costs'], ['starts paying for extra security', 'The security costs']]);
  return { lead: `${c} ${ev}.`, facts: [`${what} ${M(x)} this year, all paid in cash.`, tt(t)],
    parts: [
      C('Change in net income this year?', ni, 'An expense cuts profit, but it also cuts the tax bill. Only the after-tax part reaches net income.', 'Change in net income = -expense x (1 - tax rate)', `The company saves ${t}% of ${M(x)} in tax.`, [`Pre-tax income down ${M(x)}.`, `Tax saved: ${M(x)} x ${t}% = ${M(sv)}.`, `Net income down ${M(ni)}.`], [[-x, 'tax', pre], [-sv, 'taxpiece', txo]]),
      C('Change in cash this year?', ni, 'Cash follows net income unless part of the expense was non-cash. This one was all paid in cash.', 'Change in cash = net income + non-cash charges', `Start from net income, ${ud(ni)}. Then ask how much of the ${M(x)} was non-cash.`, [`Net income down ${M(ni)}, nothing to add back.`, `Cash down ${M(ni)}.`], [[-x, 'taxcash', 'That forgets the tax the company saves, which is real cash.'], [sv, 'noncash', 'That adds the expense back as if no cash went out. It was paid in cash.']])],
    traps: [tr(`${/team|campaign/.test(what) ? what.replace(' costs', '') + ' should bring in' : 'It expects'} ${M(b * 7)} of new revenue next year.`, 'That is next year\'s hope. Nothing is booked for it yet.', [0, (b * 7 - x) * (100 - t) / 100, 'future', 'That books next year\'s revenue now. Only this year\'s expense counts.']), ...bg()] };
});

T('acc-dep', 'acc.exp', 5, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), s = R([1, 1, 1, -1]), ni = -s * x * (100 - t) / 100, c = s * x * t / 100, cx = rg(60, 300, 20);
  return { lead: `${co()} ${s > 0 ? 'starts using equipment it already paid for' : 'extends the useful life of its equipment'}.`, facts: [`Depreciation goes ${s > 0 ? 'up' : 'down'} by ${M(x)}, for both book and tax.`, tt(t)],
    parts: [
      C('Change in net income?', ni, 'Depreciation is a real expense on the income statement, so it moves profit and the tax bill together.', 'Change in net income = -change in depreciation x (1 - tax rate)', `Pre-tax income goes ${s > 0 ? 'down' : 'up'} ${M(x)}. Now take ${t}% tax off that.`, [`Pre-tax income ${ud(-s * x)}.`, `After ${t}% tax, net income ${ud(ni)}.`], [[-s * x, 'tax', pre], [-c, 'taxpiece', txo]]),
      C('Change in cash?', c, 'No cash leaves when you depreciate. The only cash effect is the tax bill.', 'Change in cash = change in net income + change in depreciation', `Net income is ${ud(ni)}. The depreciation add-back is ${M(x)} ${s > 0 ? 'bigger' : 'smaller'}.`, [`Net income ${ud(ni)}, depreciation add-back ${ud(s * x)}.`, `Cash ${ud(c)}, which is just the tax.`], [[ni, 'addback', s > 0 ? 'That stops at net income. Depreciation is non-cash, so it gets added back.' : 'That stops at net income. Depreciation is non-cash, and now there is less of it to add back.'], [ni - s * x, 'dasign', s > 0 ? 'That subtracts the depreciation again. It is non-cash, so it gets added back.' : 'That adds the depreciation. It went down, so the add-back shrinks.'], [s * x, 'addbackonly', 'That is only the add-back. Net income moved too.']]),
      C('Change in total assets?', ni, 'Two assets move: cash and PP&E. The total has to match the change in equity.', 'Change in total assets = change in cash - change in depreciation', `Cash is ${ud(c)}. PP&E moves the full ${M(x)} the other way.`, [`Cash ${ud(c)}, PP&E ${ud(-s * x)}.`, `Total assets ${ud(ni)}, same as equity.`], [[c, 'onlycash', 'That is cash alone. PP&E moves by the depreciation too.'], [-s * x, 'onlyppe', 'That is PP&E alone. Cash moves too.']])],
    traps: [tr(`It plans ${M(cx)} of CapEx next year.`, 'CapEx is next year\'s cash. It is not part of this depreciation change.', [1, c - cx, 'capexcash', 'That takes out CapEx. Next year\'s spending is not part of this change.']), tr(`The equipment originally cost ${M(x * 10)}.`, 'The purchase was already recorded. Only the depreciation is changing.'), ...bg()] };
});

T('acc-wd', 'acc.exp', 4, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = -x * (100 - t) / 100, c = x * t / 100, r = x * R([2, 3]);
  const [who, what, acct] = R([['A toy company', 'toys nobody wants', 'inventory'], ['A clothing chain', 'last season\'s clothes', 'inventory'], ['A phone maker', 'outdated phones', 'inventory'], ['A steel company', 'a furnace it no longer uses', 'PP&E']]);
  return { lead: `${who} writes down ${what}.`, facts: [`The write-down is ${M(x)}. Assume it is deductible now.`, tt(t)],
    parts: [
      C('Change in net income?', ni, 'A write-down runs through the income statement as an expense, even though nobody writes a check.', 'Change in net income = -write-down x (1 - tax rate)', `Pre-tax income drops ${M(x)}. Take the ${t}% tax saving off that.`, [`Pre-tax income down ${M(x)}, tax down ${M(c)}.`, `Net income down ${M(ni)}.`], [[-x, 'tax', pre], [-c, 'taxpiece', txo]]),
      C('Change in cash?', c, 'Nothing was paid. The only cash effect is a lower tax bill.', 'Change in cash = change in net income + non-cash write-down', `Net income is down ${M(ni)}. Add back the ${M(x)} that never left the bank.`, [`Net income down ${M(ni)}, add back ${M(x)}.`, `Cash up ${M(c)}.`], [[ni, 'addback', 'That stops at net income. The write-down is non-cash, so add it back.'], [-x, 'wdcash', 'That treats the write-down as cash paid. No cash went out.']]),
      C('Change in total assets?', ni, 'One asset is marked down while cash gets a little better.', `Change in total assets = change in cash - write-down`, `Cash is up ${M(c)}. The ${acct} is down ${M(x)}.`, [`Cash up ${M(c)}, ${acct} down ${M(x)}.`, `Total assets down ${M(ni)}, same as equity.`], [[-x, 'onlyppe', `That is only the ${acct}. Cash went up from the tax saving.`], [c, 'onlycash', `That is only cash. The ${acct} came down too.`]])],
    traps: [tr(`It had hoped to sell ${acct === 'PP&E' ? 'it' : 'them'} for ${M(r)}.`, 'A sale that never happened is never booked. Only the recorded value gets written down.', [0, -r * (100 - t) / 100, 'lostsale', 'That uses the hoped-for sale price. The write-down is based on what was on the balance sheet.']), ...bg()] };
});

T('acc-sbc', 'acc.exp', 3, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = -x * (100 - t) / 100, c = x * t / 100, bb = rg(20, 90, 10);
  return { lead: `${R(['A software company', 'A biotech company', 'A chip designer', 'An online retailer'])} pays part of its staff in stock.`, facts: [`Stock-based compensation goes up ${M(x)}. Assume it is deductible now.`, tt(t)],
    parts: [
      C('Change in net income?', ni, 'Paying people in stock is still a compensation expense on the income statement.', 'Change in net income = -expense x (1 - tax rate)', `Expense up ${M(x)}. Now take off the ${t}% tax saving.`, [`Pre-tax income down ${M(x)}, tax down ${M(c)}.`, `Net income down ${M(ni)}.`], [[-x, 'tax', pre], [-c, 'taxpiece', txo]]),
      C('Change in cash?', c, 'The employees got shares, not cash. What is left is the tax saving.', 'Change in cash = change in net income + stock-based compensation', `Net income is down ${M(ni)}. Add back the ${M(x)} paid in shares.`, [`Net income down ${M(ni)}, add back ${M(x)}.`, `Cash up ${M(c)}.`], [[ni, 'addback', 'That stops at net income. Stock comp is non-cash, so add it back.'], [-x, 'wdcash', 'That treats the stock as cash paid out. No cash went out.']]),
      C('Change in total equity?', c, 'Two parts of equity move: retained earnings falls with net income, and common stock rises by the shares given out.', 'Change in equity = change in net income + stock issued to employees', `Retained earnings is down ${M(ni)}. Common stock goes up ${M(x)}.`, [`Retained earnings down ${M(ni)}, common stock up ${M(x)}.`, `Equity up ${M(c)}, same as cash.`], [[ni, 'apic', 'That is only retained earnings. The shares handed out add to common stock.'], [x, 'onlyapic', 'That is only common stock. Retained earnings fell too.']])],
    traps: [tr(`It is also authorized to buy back up to ${M(bb)} of stock.`, 'An authorization is only permission. Nothing has been bought.', [1, c - bb, 'authbuy', 'That takes out the buyback. Being authorized is not the same as buying.']), ...bg()] };
});

T('acc-accr', 'acc.exp', 3, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = -x * (100 - t) / 100, c = x * t / 100, ly = x * 2;
  return { lead: `It is year end at ${low(co())}, and employees have earned their bonuses.`, facts: [`The bonuses total ${M(x)} and get paid next year. Assume they are deductible now.`, tt(t)],
    parts: [
      C('Change in net income this year?', ni, 'A bonus is an expense when employees earn it, not when it is paid.', 'Change in net income = -expense x (1 - tax rate)', `The full ${M(x)} hits pre-tax income this year.`, [`Pre-tax income down ${M(x)}, tax down ${M(c)}.`, `Net income down ${M(ni)}.`], [[0, 'accrual', 'The bonuses were earned this year, so the expense is booked this year even though cash goes out later.'], [-x, 'tax', pre], [-c, 'taxpiece', txo]]),
      C('Change in cash this year?', c, 'The company took the deduction but has not paid anyone yet.', 'Change in cash = change in net income + increase in accrued expenses', `Net income is down ${M(ni)}. The unpaid ${M(x)} sits in accrued expenses.`, [`Net income down ${M(ni)}, accrued expenses up ${M(x)}.`, `Cash up ${M(c)}.`], [[ni, 'accrued', 'That acts as if the bonuses were paid. They are still owed, so accrued expenses goes up.'], [-x, 'wdcash', 'That pays the bonuses this year. They go out next year.']])],
    traps: [tr(`Last year's bonuses came to ${M(ly)} and were paid before this year began.`, 'Those were expensed and paid already. This is about the new ones.'), tr(`Salaries next year are expected to rise ${M(x + b)}.`, 'Next year\'s raises are next year\'s expense.'), ...bg()] };
});

T('acc-prepaid', 'acc.exp', 2, () => {
  const n = R([2, 3, 4, 5]), y = rg(10, 80, 10), x = n * y, rent = rg(20, 90, 10);
  return { lead: `${co()} buys insurance up front.`, facts: [`It pays ${M(x)} in cash today.`, `The policy covers the next ${n} years evenly. Ignore taxes.`],
    parts: [
      C('Change in net income today?', 0, 'Paying early is not the same as using something up. The expense comes as the coverage is used.', 'Expense today = coverage used so far', 'Ask how much of the coverage has been used on day one.', ['No coverage has been used yet, so nothing is expensed.'], [[-x, 'prepaidexp', 'That expenses the whole policy on day one. It is an asset until the coverage is used.'], [-y, 'yearone', 'That is a full year of coverage. Today none of it has been used.']]),
      C('Change in cash today?', -x, 'Cash does not care about the coverage period. It leaves when the bill is paid.', 'Change in cash = -amount paid', 'Ask how much of the bill was paid today.', [`Prepaid expenses up ${M(x)}, cash down ${M(x)}.`], [[-y, 'spread', 'That spreads the cash over the policy. The spreading is for the expense, not the cash.']]),
      L('Insurance expense in the first year?', 'M', y, 'Each year uses up one year of coverage.', 'Yearly expense = amount prepaid / years covered', `Spread ${M(x)} over ${n} years.`, [`${M(x)} / ${n} = ${M(y)} a year.`], [[x, 'prepaidexp', 'That is the whole policy. Only one year of coverage is used in year one.'], [0, 'neverexp', 'After a year, one year of coverage has been used, so that part becomes an expense.']])],
    traps: [tr(`It also pays ${M(rent)} a year in rent.`, 'Rent is a separate bill that was there before.', [2, y + rent, 'rentadd', 'That adds the rent. The question is about the insurance.']), ...bg()] };
});

T('acc-ar', 'acc.rev', 5, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = x * (100 - t) / 100, c = -x * t / 100;
  return { lead: `${R(['A furniture maker', 'A tool maker', 'A bicycle maker', 'A printer company', 'A medical device maker'])} delivers an order, but the customer has not paid yet.`, facts: [`The sale is ${M(x)}. Ignore the cost of the goods. Tax on the sale is paid now.`, tt(t)],
    parts: [
      C('Change in net income?', ni, 'Revenue counts when you deliver, whether or not the customer has paid.', 'Change in net income = sale x (1 - tax rate)', `Book the full ${M(x)} as revenue, then take ${t}% tax.`, [`Revenue up ${M(x)}, tax ${M(c)}.`, `Net income up ${M(ni)}.`], [[0, 'cashbasis', 'The product was delivered, so the sale is booked now, before the cash arrives.'], [x, 'tax', pre], [-c, 'taxpiece', txo]]),
      C('Change in cash?', c, 'The company has not collected anything, but it still owes tax on the sale.', 'Change in cash = change in net income - increase in receivables', `Net income is up ${M(ni)}. Now take out the ${M(x)} it has not collected.`, [`Net income up ${M(ni)}, receivables up ${M(x)}.`, `Cash down ${M(c)}, the tax bill.`], [[ni, 'ar', 'That treats the sale as collected. The money is still a receivable.'], [0, 'taxoncredit', 'Close, but tax is due on the sale even though the customer has not paid.'], [-x, 'arfull', 'That takes out the whole receivable but skips the net income that came with it.']]),
      C('Change in total assets?', ni, 'Cash and receivables both move. The total matches the change in equity.', 'Change in total assets = change in cash + change in receivables', `Cash is down ${M(c)}. Receivables go up by the full sale.`, [`Cash down ${M(c)}, receivables up ${M(x)}.`, `Total assets up ${M(ni)}.`], [[x, 'onlyar', 'That is receivables alone. Cash fell because of the tax.'], [c, 'onlycash', 'That is cash alone. The receivable is an asset too.']])],
    traps: [tr(`Its other customers owe it ${M(x * 3)}.`, 'Those receivables came from earlier sales. Only the new one changes.'), tr('The customer has 60 days to pay.', 'Payment terms tell you when cash comes, not whether the sale counts today.'), ...bg()] };
});

T('acc-collect', 'acc.rev', 3, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = x * (100 - t) / 100;
  return { lead: `A customer finally pays ${low(mf())} for goods delivered last quarter.`, facts: [`The payment is ${M(x)}. Look only at the day the cash arrives.`, tt(t)],
    parts: [
      C('Change in net income?', 0, 'The sale was booked when the goods were delivered. Collecting on it is not a new sale.', 'Revenue is recorded at delivery', 'Ask when this sale first hit the income statement.', ['The revenue and the tax were recorded last quarter. Nothing new is earned today.'], [[ni, 'rebook', 'That books the sale a second time. It was recorded when the goods were delivered.'], [x, 'rebook2', 'That is new cash, not new revenue. The sale was booked last quarter.']]),
      C('Change in cash?', x, 'Follow only the cash that moves today. The tax was settled when the sale was booked.', 'Change in cash = decrease in receivables', 'Ask how much of the receivable was collected.', [`Receivables down ${M(x)}, cash up ${M(x)}.`], [[ni, 'taxagain', 'That taxes the payment again. The tax was owed when the sale was booked.'], [0, 'nocash', 'The customer paid, so cash does come in.']]),
      C('Change in total assets?', 0, 'One asset turned into another.', 'Change in total assets = change in cash + change in receivables', `Cash goes up ${M(x)}. Look at what happens to receivables.`, [`Cash up ${M(x)}, receivables down ${M(x)}.`, 'Total assets unchanged.'], [[x, 'onlycash', 'That is cash alone. The receivable went away at the same time.'], [ni, 'rebook3', 'That books the sale again, after tax. Today one asset just replaces another.']])],
    traps: [tr(`The goods cost ${M(x / 2)} to make.`, 'That cost was booked with the sale last quarter.', [1, x / 2, 'cogsagain', 'That takes the cost out of the payment. The cost was recorded last quarter.']), ...bg()] };
});

T('acc-defcollect', 'acc.rev', 4, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), c = b * R([.5, 1]), ni = x * (100 - t) / 100;
  return { lead: `${R(['A software company sells a one-year subscription', 'A gym sells annual memberships', 'A magazine sells one-year subscriptions', 'A security company sells a one-year service plan'])} and bills up front.`, facts: [`Customers pay ${M(x)} in cash on January 1. Look only at that day, and ignore tax on the payment.`],
    parts: [
      C('Change in net income?', 0, 'Cash in the bank is not revenue until the service is delivered.', 'Revenue = service delivered so far', 'Ask how much service has been delivered on January 1.', ['Nothing has been delivered yet, so nothing is earned.'], [[x, 'defrev', 'That books it all as revenue on day one. None of the service has been delivered.']]),
      C('Change in cash?', x, 'The money is real, even before the work is done.', 'Change in cash = cash collected', 'Ask how much customers paid on January 1.', [`Cash up ${M(x)}.`], [[0, 'nocash', 'The customers did pay. The cash is real even though it is not revenue yet.']]),
      C('Change in total liabilities?', x, 'The company now owes its customers a year of service.', 'Change in deferred revenue = cash collected - revenue earned', 'Start with the cash collected. Then ask how much of it has been earned.', [`Deferred revenue up ${M(x)}, which balances the cash.`], [[0, 'defliab', 'It owes customers a year of service, and that is a liability.'], [-x, 'defsign', 'Deferred revenue goes up when cash is collected early. It comes down as service is delivered.']])],
    traps: [tr(`Delivering the service will cost ${M(c)} over the year.`, 'Those costs come later, as the service is delivered.', [0, x - c, 'defrev2', 'That books the sale and its costs early. No service has been delivered yet.'], [0, -c, 'costearly', 'That books the delivery cost early. Costs come as the service is delivered.'], [1, x - c, 'costearly2', 'That takes out the delivery costs. Those come later in the year. On January 1 only the payment has happened.']), ...bg()] };
});

T('acc-defearn', 'acc.rev', 3, () => {
  const [t, b] = TX(), k = R([2, 3, 4, 5]), c = b * R([1, 2]), x = c + b * k, ni = b * k * (100 - t) / 100, cash = ni - x;
  return { lead: `${R(['A software company', 'A training company', 'An event planner', 'A maintenance company'])} was paid in full last year for work it does this year.`, facts: [`The contract for this year's work is ${M(x)}. Look only at this year.`, `Doing the work costs ${M(c)} in cash.`, `${tt(t)} Tax is paid as the revenue is earned.`],
    parts: [
      C('Change in net income this year?', ni, 'The revenue is earned now because the work happens now.', 'Change in net income = (revenue - cost) x (1 - tax rate)', `Pre-tax profit is ${M(x)} minus ${M(c)}.`, [`${M(x)} - ${M(c)} = ${M(b * k)} pre-tax.`, `After ${t}% tax: up ${M(ni)}.`], [[b * k, 'tax', pre], [x * (100 - t) / 100, 'cogs', 'That skips the cost of doing the work.'], [-c * (100 - t) / 100, 'revcash', 'That books only the cost. The revenue is earned this year, even though it was paid for last year.']]),
      C('Change in cash this year?', cash, 'The customer\'s cash came last year. This year cash only goes out.', 'Change in cash = net income - decrease in deferred revenue', `Net income is up ${M(ni)}, but the ${M(x)} of revenue in it was collected last year.`, [`Net income up ${M(ni)}, deferred revenue down ${M(x)}.`, `Cash down ${M(cash)}: the costs plus the tax.`], [[ni, 'defunwind', 'That counts the customer\'s cash again. It arrived last year, so deferred revenue comes down.'], [-c, 'taxcash', 'That is only the cost. The company also pays tax this year.'], [-x, 'defonly', 'That is only deferred revenue coming down. Net income counts too.']])],
    traps: [tr(`It just signed next year's contract for ${M(x + b * 2)}, with nothing paid yet.`, 'A signed contract with no work and no cash does not touch the statements.', [1, cash + x + b * 2, 'signedcash', 'That adds the new contract. No cash has come in for it.']), ...bg()] };
});

T('acc-defyear', 'acc.rev', 3, () => {
  const [t, b] = TX(), k = R([2, 3, 4, 5]), c = b * R([1, 2]), x = c + b * k, p = b * k, ni = p * (100 - t) / 100;
  return { lead: `${R(['A software company', 'A streaming company', 'A data provider', 'A parking operator'])} collects a year of fees on January 1 and delivers all year.`, facts: [`The fees are ${M(x)}, all in cash. Look at the full year, start to finish.`, `Delivering the service costs ${M(c)} in cash.`, tt(t)],
    parts: [
      C('Change in net income for the year?', ni, 'By year end the whole contract has been delivered, so all of it is earned.', 'Change in net income = (revenue - cost) x (1 - tax rate)', `Pre-tax profit is ${M(x)} minus ${M(c)}.`, [`${M(x)} - ${M(c)} = ${M(p)} pre-tax.`, `After ${t}% tax: up ${M(ni)}.`], [[p, 'tax', pre], [x * (100 - t) / 100, 'cogs', 'That skips the cost of delivering the service.'], [0, 'defall', 'By year end the service has been delivered, so the revenue is earned.']]),
      C('Change in cash for the year?', ni, 'Deferred revenue goes up in January and is gone by December, so it washes out over the year.', 'Change in cash = net income + change in deferred revenue', `Net income is up ${M(ni)}. Ask where deferred revenue stands at year end.`, [`Deferred revenue up ${M(x)}, then down ${M(x)}.`, `Cash up ${M(ni)}, same as net income.`], [[p, 'taxcash', 'That forgets the tax paid on the profit.'], [ni + x, 'deftwice', 'That adds the deferred revenue on top. It has already turned into revenue by year end.'], [x, 'gross', 'That is what came in on January 1. Costs and tax went out during the year.']])],
    traps: [tr(`Next year's fees are already set at ${M(x + b)}.`, 'Nothing for next year has been paid or delivered.'), ...bg()] };
});

T('acc-invbuy', 'acc.inv', 4, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), s = x * 2, ni = -x * (100 - t) / 100;
  return { lead: `${R(['A sporting goods store', 'A wine shop', 'A shoe store', 'An electronics retailer', 'A garden center'])} stocks up before the season.`, facts: [`It buys ${M(x)} of inventory with cash. Nothing has sold yet.`, tt(t)],
    parts: [
      C('Change in net income?', 0, 'Inventory becomes an expense when it sells, not when it is bought.', 'Cost of goods sold = inventory that sold', 'Ask how much of this inventory has sold.', ['None of it has sold, so there is no revenue and no cost of goods sold.'], [[ni, 'invexp', 'That expenses the inventory. It stays on the balance sheet until it sells.'], [-x, 'invexp2', 'That is an expense only when the goods sell. Right now it is an asset.']]),
      C('Change in cash?', -x, 'The supplier was paid today. There is no expense yet, so no tax saving either.', 'Change in cash = -increase in inventory', 'Ask how the store paid for the goods.', [`Inventory up ${M(x)}, cash down ${M(x)}.`], [[ni, 'taxoninv', 'That takes a tax saving. There is no deduction until the goods sell.'], [0, 'nocash', 'The store paid cash for it, so cash does fall.']]),
      C('Change in total assets?', 0, 'It swapped one asset for another.', 'Change in total assets = change in cash + change in inventory', `Cash is down ${M(x)}. Inventory moves the other way.`, [`Cash down ${M(x)}, inventory up ${M(x)}.`, 'Total assets unchanged.'], [[-x, 'onlycash', 'That is cash alone. The inventory is now an asset.'], [x, 'onlyinv', 'That is inventory alone. Cash went down to pay for it.']])],
    traps: [tr(`It expects to sell all of it for ${M(s)}.`, 'An expected sale is not booked until it happens.', [0, (s - x) * (100 - t) / 100, 'futuresale', 'That books the sale already. Nothing has sold yet.']), ...bg()] };
});

T('acc-invsell', 'acc.inv', 5, () => {
  const [t, b] = TX(), c = rg(50, 400, 50), p = b * R([1, 2, 3, 4]), s = c + p, ni = p * (100 - t) / 100;
  return { lead: `${R(['A bike shop', 'A jewelry store', 'A lumber yard', 'A furniture store'])} sells inventory it bought with cash last month.`, facts: [`The goods cost ${M(c)}.`, `The goods sell for ${M(s)} in cash. Look only at the sale.`, tt(t)],
    parts: [
      C('Change in net income?', ni, 'You are taxed on the profit, not on the sale price.', 'Change in net income = (sale - cost of goods) x (1 - tax rate)', `Pre-tax profit is ${M(s)} minus ${M(c)}.`, [`${M(s)} - ${M(c)} = ${M(p)} pre-tax.`, `After ${t}% tax: up ${M(ni)}.`], [[p, 'tax', pre], [s * (100 - t) / 100, 'cogs', 'That skips the cost of the goods that were sold.']]),
      C('Change in cash from the sale, after tax?', ni + c, 'The goods were paid for last month, so in this step their cost is not a cash cost.', 'Change in cash = net income + decrease in inventory', `Net income is up ${M(ni)}. Add back the ${M(c)} of inventory that was already paid for.`, [`Net income up ${M(ni)}, inventory down ${M(c)}.`, `Cash up ${M(ni + c)}.`], [[ni, 'invrelease', 'That stops at net income. The goods were paid for last month, so inventory coming down adds cash back.'], [s, 'taxcash', 'That is the sale price. The company still owes tax on the profit.']]),
      C('Change in total assets?', ni, 'Cash goes up and inventory goes away. The total matches the change in equity.', 'Change in total assets = change in cash - inventory sold', `Cash is up ${M(ni + c)}. The inventory is gone.`, [`Cash up ${M(ni + c)}, inventory down ${M(c)}.`, `Total assets up ${M(ni)}.`], [[ni + c, 'onlycash', 'That is cash alone. The inventory left the balance sheet.'], [s, 'grossassets', 'That counts the sale price as a gain in assets. Tax went out and inventory is gone.']])],
    traps: [tr(`The list price was ${M(s + b)} before a discount.`, 'Only the price the customer paid gets booked.', [0, (p + b) * (100 - t) / 100, 'listprice', 'That uses the list price. Book what the customer paid.']), tr(`It still has ${M(c * 2)} of other inventory in the back.`, 'Goods that did not sell stay where they are.'), ...bg()] };
});

T('acc-invnet', 'acc.inv', 3, () => {
  const [t, b] = TX(), c = rg(50, 400, 50), p = b * R([1, 2, 3, 4]), s = c + p, ni = p * (100 - t) / 100;
  return { lead: `${R(['A pop-up shop', 'A watch dealer', 'A surf shop', 'A coin dealer'])} buys inventory with cash and sells all of it a month later.`, facts: [`It buys the goods for ${M(c)}.`, `It sells them for ${M(s)} in cash.`, tt(t)],
    parts: [
      C('Change in cash at the low point, right after the purchase?', -c, 'Before anything sells, the only thing that has happened is the purchase.', 'Change in cash = -increase in inventory', 'Ask what has happened so far, before any sale.', [`Cash down ${M(c)}, inventory up ${M(c)}.`], [[-c * (100 - t) / 100, 'taxoninv', 'That takes a tax saving. There is no deduction until the goods sell.'], [0, 'nocash', 'The purchase was in cash, so cash falls first.']]),
      C('Change in cash over both steps?', ni, 'Inventory goes up and then back down, so what is left is the after-tax profit.', 'Change in cash = (sale - cost) x (1 - tax rate)', `Total pre-tax profit is ${M(s)} minus ${M(c)}.`, [`${M(s)} - ${M(c)} = ${M(p)} of profit, ${M(p * t / 100)} of tax.`, `Cash up ${M(ni)}.`], [[p, 'taxcash', 'That forgets the tax on the profit.'], [ni + c, 'steptwo', 'That is cash from the sale step alone. Take off what it paid for the goods.'], [s, 'gross', 'That is the sale price alone. The goods and the tax cost money.']])],
    traps: [tr(`Similar shops turn their inventory ${R([4, 5, 6, 8])} times a year.`, 'Turnover tells you about speed, not about this trade.'), ...bg()] };
});

T('acc-invcr', 'acc.inv', 3, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]);
  return { lead: `${R(['A car dealer', 'A drugstore chain', 'A department store', 'An auto parts chain'])} takes delivery of new inventory.`, facts: [`The goods cost ${M(x)}, bought on credit.`, 'The supplier gets paid in 90 days. Nothing has sold yet.', tt(t)],
    parts: [
      C('Change in cash today?', 0, 'Cash moves when a bill is paid, not when goods arrive.', 'Change in cash = -increase in inventory + increase in payables', `Inventory goes up ${M(x)}. Look at what payables does.`, [`Inventory up ${M(x)} uses cash, payables up ${M(x)} gives it back.`, 'Cash unchanged.'], [[-x, 'apoffset', 'That pays the supplier today. It is on credit, so payables offsets it.'], [x, 'aponly', 'That counts only the payable. The inventory went up by the same amount.']]),
      C('Change in total assets?', x, 'The goods are in the building, so they are an asset, matched by what is owed.', 'Change in total assets = change in cash + change in inventory', `Cash did not move. Inventory is up ${M(x)}.`, [`Inventory up ${M(x)}.`, `Payables up ${M(x)} on the other side.`], [[0, 'swap', 'It would be a swap if cash had paid for it. Here a payable did, so both sides grow.'], [-x, 'assetsign', 'Check the direction. The inventory arrived, and no cash went out.']])],
    traps: [tr(`The goods should sell for ${M(x * 4)}.`, 'A sale that has not happened is not booked.'), tr(`It already owed the same supplier ${M(x * 2)}.`, 'That older bill is not changing today.', [1, x * 3, 'oldbill', 'That adds the older bill. Only the new delivery changes anything.']), ...bg()] };
});

T('acc-supp', 'acc.inv', 5, () => {
  const [t, b] = TX(), c = rg(50, 400, 50), o = R([10, 20, 30, 40, 50]), p = b * R([1, 2, 3, 4]), s = c + o + p, ni = p * (100 - t) / 100;
  return { lead: `${R(['A grocery chain', 'A hardware chain', 'A big-box retailer', 'A toy store'])} sells inventory it bought on credit, then pays the supplier in full.`, facts: [`The goods cost ${M(c)}.`, `The goods sell for ${M(s)} in cash.`, `The sale takes ${M(o)} of cash operating costs.`, `${tt(t)} Look at the sale and the payment together, not the original purchase.`],
    parts: [
      C('Change in net income?', ni, 'Paying the supplier is not an expense. The cost of the goods is, and it is booked at the sale.', 'Change in net income = (sale - cost of goods - operating costs) x (1 - tax rate)', `Pre-tax profit is ${M(s)} minus ${M(c)} minus ${M(o)}.`, [`${M(s)} - ${M(c)} - ${M(o)} = ${M(p)} pre-tax.`, `After ${t}% tax: up ${M(ni)}.`], [[p, 'tax', pre], [(p + o) * (100 - t) / 100, 'opex', 'That leaves out the operating costs of making the sale.'], [(p - c) * (100 - t) / 100, 'suppexp', 'That counts the goods twice, once as cost of goods sold and again when the supplier is paid.']]),
      C('Change in cash?', ni, 'Selling inventory frees up cash, but paying the supplier uses the same amount.', 'Change in cash = net income + decrease in inventory - decrease in payables', `Net income is up ${M(ni)}. Inventory and payables each come down ${M(c)}.`, [`Net income up ${M(ni)}, inventory adds ${M(c)}, payables takes ${M(c)}.`, `Cash up ${M(ni)}.`], [[ni + c, 'supplier', 'That forgets paying the supplier. Payables coming down is a cash outflow.'], [ni - c, 'invrelease', 'That pays the supplier but skips the inventory coming down, which adds cash.'], [p, 'taxcash', 'That forgets the tax on the profit.']]),
      C('Change in total assets?', ni - c, 'Cash rises, the inventory leaves, and the payable disappears on the other side.', 'Change in total assets = change in cash - inventory sold', `Cash is up ${M(ni)}. Inventory is down ${M(c)}.`, [`Cash up ${M(ni)}, inventory down ${M(c)}.`, `Total assets ${ud(ni - c)}. Payables down ${M(c)} and equity up ${M(ni)} match it.`], [[ni, 'onlycash', 'That is cash alone. The inventory left too.'], [-c, 'onlyinv', 'That is inventory alone. Cash went up.']])],
    traps: [tr(`The supplier has raised prices for next season by ${M(10)}.`, 'Next season\'s prices do not change what is owed for these goods.'), ...bg()] };
});

T('acc-bill', 'acc.inv', 3, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = -x * (100 - t) / 100, c = x * t / 100;
  return { lead: `${R(['A law firm', 'An IT contractor', 'A marketing agency', 'An engineering firm'])} finishes a job for ${low(co())} and sends the bill.`, facts: [`The bill is ${M(x)}, due in 60 days, and it is an operating expense. Assume it is deductible now.`, tt(t)],
    parts: [
      C('Change in the client\'s net income?', ni, 'The work is done, so the expense is booked now, before the bill is paid.', 'Change in net income = -expense x (1 - tax rate)', `Pre-tax income drops the full ${M(x)} today.`, [`Expense up ${M(x)}, tax down ${M(c)}.`, `Net income down ${M(ni)}.`], [[0, 'accrual', 'The work is finished, so the expense counts now, even though the bill is unpaid.'], [-x, 'tax', pre], [-c, 'taxpiece', txo]]),
      C('Change in the client\'s cash, before the bill is paid?', c, 'It gets the tax deduction before it pays the bill.', 'Change in cash = change in net income + increase in payables', `Net income is down ${M(ni)}. The unpaid ${M(x)} goes into payables.`, [`Net income down ${M(ni)}, payables up ${M(x)}.`, `Cash up ${M(c)}.`], [[ni, 'accrued', 'That pays the bill already. It is still sitting in payables.'], [-x, 'wdcash', 'That pays the bill today. It is due in 60 days.'], [0, 'taxtiming', 'No cash went to the vendor, but the deduction lowers the tax bill.']])],
    traps: [tr(`The client gets similar work done every year for about ${M(x + b)}.`, 'Only the job that was finished is being booked.'), ...bg()] };
});

T('acc-paybill', 'acc.inv', 3, () => {
  const [t, b] = TX(), x = b * R([1, 2, 3, 4, 5]), ni = -x * (100 - t) / 100, o = x + b * R([1, 2, 3]);
  return { lead: `${co()} pays a vendor bill it recorded last quarter.`, facts: [`The bill is ${M(x)}. Look only at the day it is paid.`, tt(t)],
    parts: [
      C('Change in net income?', 0, 'The expense was booked when the work was done. Paying the bill is not a second expense.', 'Expense is recorded when the work is done', 'Ask when this cost first hit the income statement.', ['The expense and the tax saving were recorded last quarter.'], [[ni, 'rebook', 'That books the expense again. It was recorded last quarter.'], [-x, 'rebook2', 'That is cash going out, not a new expense.']]),
      C('Change in cash?', -x, 'Follow only the cash that moves today. The tax saving came last quarter with the expense.', 'Change in cash = -decrease in payables', 'Ask which bill is being paid today.', [`Payables down ${M(x)}, cash down ${M(x)}.`], [[ni, 'taxagain', 'That takes the tax saving again. It came when the expense was booked.'], [0, 'nocash', 'The bill gets paid today, so cash does fall.']]),
      C('Change in total liabilities?', -x, 'The company owes less than it did yesterday.', 'Change in liabilities = change in payables', 'Ask what happens to payables when this bill is paid.', [`Payables down ${M(x)}, matching the drop in cash.`], [[0, 'nopay', 'The bill was a liability. Paying it takes it off the balance sheet.'], [x, 'defsign', 'Payables go down when a bill is paid.']])],
    traps: [tr(`It owes other vendors another ${M(o)}, not due yet.`, 'Bills that are not being paid today do not move.', [1, -x - o, 'allbills', 'That pays every vendor. Only one bill is being paid.']), ...bg()] };
});

T('acc-sale', 'acc.ast', 4, () => {
  const [t, b] = TX(), g = R([1, 1, 1, -1]) * b * R([1, 2]), bk = rg(100, 400, 50), p = bk + g, ni = g * (100 - t) / 100, cash = p - g * t / 100, up = g > 0, w = up ? 'gain' : 'loss', oc = bk + rg(100, 400, 50);
  if (p < 40) return;
  const [pl, pn] = R([['a warehouse', 'The warehouse'], ['a factory', 'The factory'], ['an office building', 'The building'], ['a distribution center', 'The center']]);
  return { lead: `${co()} sells ${pl} for cash.`, facts: [`${pn} is on the books at ${M(bk)}.`, `The buyer pays ${M(p)}.`, tt(t)],
    parts: [
      C('Pre-tax gain or loss on the sale?', g, 'A gain is measured against what is on the books, not against zero.', 'Gain = sale price - book value', `Compare ${M(p)} with ${M(bk)}.`, [`${M(p)} - ${M(bk)} = a ${w} of ${M(g)}.`], [[p, 'gainprice', 'That is the whole sale price. Take off the book value.'], [p - oc, 'origcost', 'That uses the original cost. Book value is what is left after depreciation.']], GL),
      C('Change in net income?', ni, 'Only the gain or loss is taxed and booked, never the full price.', 'Change in net income = gain or loss x (1 - tax rate)', `The ${w} is ${M(g)} before tax.`, [`${M(g)} x ${100 - t}% = ${ud(ni)}.`], [[g, 'tax', pre], [g * t / 100, 'taxpiece', txo], [p * (100 - t) / 100, 'taxprice', 'That taxes the whole price. Only the gain or loss counts for tax.']]),
      C('Change in cash?', cash, up ? 'The buyer hands over the full price. The only other cash is the tax on the gain.' : 'The buyer hands over the full price. The only other cash is the tax the loss saves.', up ? 'Change in cash = sale price - tax on the gain' : 'Change in cash = sale price + tax saved on the loss', up ? `Start with the ${M(p)} the buyer pays, then take off ${t}% tax on the gain.` : `Start with the ${M(p)} the buyer pays, then add the tax saved, ${t}% of the loss.`, [`${M(p)} received, tax ${up ? 'of' : 'saving of'} ${M(g * t / 100)}.`, `Cash up ${M(cash)}.`], [[p, 'gaintax', up ? 'That skips the tax on the gain.' : 'That skips the tax saved on the loss.'], up ? null : [p + g * t / 100, 'losstax', 'That pays tax on the loss. A loss saves tax.'], [p + ni, 'gaintwice', `That counts the ${w} twice. It is already inside the sale price.`], [ni, 'proceeds', 'That is net income. Cash includes the full sale price.']])],
    traps: [tr(`${pn} originally cost ${M(oc)} to build.`, 'Depreciation since then is already in the book value.'), ...bg()] };
});

T('acc-facbuy', 'acc.ast', 4, () => {
  const x = rg(100, 900, 50), r = R([5, 8, 10]), n = R([10, 20]);
  return { lead: `${mf()} buys a new plant and borrows the whole price.`, facts: [`The plant costs ${M(x)}, paid for with ${M(x)} of new debt. Look only at the day it closes.`],
    parts: [
      C('Change in net income today?', 0, 'Buying an asset is not an expense. It gets expensed over time as depreciation.', 'Expense today = depreciation and interest so far', 'Ask how much depreciation and interest there has been on day one.', ['No depreciation and no interest yet, so nothing hits the income statement.'], [[-x, 'capexexp', 'That expenses the plant. It goes on the balance sheet instead.']]),
      C('Change in cash today?', 0, 'Two things move cash on closing day: the loan and the purchase.', 'Change in cash = debt raised - CapEx', `${M(x)} comes in from the lender. ${M(x)} goes to the seller.`, [`Financing up ${M(x)}, investing down ${M(x)}.`, 'Cash unchanged.'], [[-x, 'debtin', 'That is only the purchase. The loan brought in the same amount.'], [x, 'capexout', 'That is only the loan. It was spent on the plant.']]),
      C('Change in total assets?', x, 'The company has a plant it did not have yesterday, and a loan to match.', 'Change in total assets = change in cash + change in PP&E', `Cash did not move. PP&E is up ${M(x)}.`, [`PP&E up ${M(x)}, debt up ${M(x)} on the other side.`], [[0, 'swap', 'It would be a swap if the company used its own cash. Here debt paid, so both sides grow.'], [2 * x, 'doublecount', 'That counts the loan as an asset too. The loan is the other side of the balance sheet.']])],
    traps: [tr(`The debt costs ${r}% a year.`, 'Interest builds up over the year. None is owed on day one.', [0, -x * r / 100, 'intearly', 'That books a year of interest. No time has passed.']), tr(`The plant will be depreciated over ${n} years.`, 'Depreciation starts after day one.', [0, -x / n, 'depearly', 'That books a year of depreciation. No time has passed.']), ...bg()] };
});

T('acc-facyr', 'acc.ast', 4, () => {
  const [t] = TX(), x = rg(100, 800, 100), r = R([5, 10]), n = R([5, 10, 20]), k = R([0, 5, 10, 20]), i = x * r / 100, d = x / n, q = x * k / 100, ni = -(i + d) * (100 - t) / 100, c = ni + d - q, rev = rg(200, 900, 100);
  if (same(c, 0) || same(i, d) && q === i) return;
  return { lead: `${mf()} bought a plant with debt a year ago. Look only at the first full year after that.`, facts: [`The plant cost ${M(x)}, all borrowed at ${r}%.`, `The plant depreciates evenly over ${n} years.`, `${k ? `At year end it repays ${M(q)} of the loan.` : 'None of the loan is repaid yet.'}`, tt(t)],
    parts: [
      C('Change in net income?', ni, 'Two costs hit the income statement: interest on the loan and depreciation on the plant.', 'Change in net income = -(interest + depreciation) x (1 - tax rate)', `Interest is ${M(x)} x ${r}%. Depreciation is ${M(x)} / ${n}.`, [`Interest ${M(i)} + depreciation ${M(d)} = ${M(i + d)}.`, `After ${t}% tax: down ${M(ni)}.`], [[-(i + d), 'tax', pre], [-i * (100 - t) / 100, 'depmiss', 'That is only interest. Depreciation on the plant counts too.'], [-d * (100 - t) / 100, 'intmiss', 'That is only depreciation. Interest on the loan counts too.'], k ? [-(i + d + q) * (100 - t) / 100, 'principal', 'That expenses the loan repayment. Principal never hits the income statement.'] : null]),
      C('Change in cash?', c, 'Add back what was not paid in cash. Then take out anything paid to the lender beyond interest.', 'Change in cash = net income + depreciation - principal repaid', `Net income is down ${M(ni)}. Add back ${M(d)} of depreciation.`, [`Net income down ${M(ni)}, + ${M(d)} depreciation${k ? `, - ${M(q)} principal` : ''}.`, `Cash ${ud(c)}.`], [[ni - q, 'addback', 'That does not add back depreciation, which is non-cash.'], k ? [c + q, 'principalcash', 'That skips the loan repayment. It is not an expense, but it is cash going out.'] : null]),
      C('Change in total assets since the day after it bought the plant?', c - d, 'Cash moved and the plant wore down a little.', 'Change in total assets = change in cash - depreciation', `Cash is ${ud(c)}. PP&E is down ${M(d)}.`, [`Cash ${ud(c)}, PP&E down ${M(d)}.`, `Total assets ${ud(c - d)}.`], [[c, 'onlycash', 'That is cash alone. The plant is worth less on the books too.'], [-d, 'onlyppe', 'That is the plant alone. Cash moved too.']])],
    traps: [tr(`The land next door is for sale at ${M(x + 50)}.`, 'It has not been bought, so it does not touch the statements.'), ...bg()] };
});

T('acc-facsell', 'acc.ast', 2, () => {
  const [t, b] = TX(), g = b * R([1, 2]), bk = rg(100, 400, 50), p = bk + g, db = bk + R([-50, 0, 50]), ni = g * (100 - t) / 100, c = p - g * t / 100 - db, r = R([5, 8, 10]);
  if (same(c, 0) || db < 50) return;
  return { lead: `${mf()} sells a plant and pays off the loan on it.`, facts: [`The plant is on the books at ${M(bk)}.`, `The plant sells for ${M(p)} in cash.`, `The remaining loan is ${M(db)}, repaid in full.`, tt(t)],
    parts: [
      C('Change in net income?', ni, 'Only the gain is income. Paying back a loan is never an expense.', 'Change in net income = (price - book value) x (1 - tax rate)', `The gain is ${M(p)} minus ${M(bk)}.`, [`Gain of ${M(g)}, tax ${M(g * t / 100)}.`, `Net income up ${M(ni)}.`], [[g, 'tax', pre], [(g - db) * (100 - t) / 100, 'principal', 'That expenses the loan payoff. Principal never hits the income statement.']]),
      C('Change in cash?', c, 'Count every dollar that moves: the price comes in, tax and the loan go out.', 'Change in cash = price - tax on the gain - loan repaid', `${M(p)} comes in. Tax on the gain is ${t}% of ${M(g)}.`, [`${M(p)} - ${M(g * t / 100)} tax - ${M(db)} loan.`, `Cash ${ud(c)}.`], [[p - db, 'gaintax', 'That skips the tax on the gain.'], [c + db, 'principalcash', 'That skips paying off the loan.'], [c + g, 'gaintwice', 'That counts the gain on top of the price. It is already inside the price.']])],
    traps: [tr(`The loan charged ${r}% interest, paid up to date.`, 'Past interest was already paid. Only the payoff happens now.'), tr(`A new plant would cost ${M(p * 2)}.`, 'Nothing new is being bought.'), ...bg()] };
});

T('acc-debtyr', 'acc.ast', 4, () => {
  const [t] = TX(), x = rg(100, 1000, 100), r = R([5, 8, 10]), k = R([0, 10, 20, 25]), i = x * r / 100, q = x * k / 100, ni = -i * (100 - t) / 100, c = x + ni - q;
  return { lead: `${co()} borrows money on January 1 and leaves the cash in the bank. Look at the full year.`, facts: [`It borrows ${M(x)}.`, `Interest is ${r}%, paid in cash.`, k ? `At year end it repays ${M(q)} of the principal.` : 'No principal is due until later.', `${tt(t)} Assume the cash earns nothing.`],
    parts: [
      C('Change in net income?', ni, 'Interest is the only piece of a loan that is an expense.', 'Change in net income = -interest x (1 - tax rate)', `Interest for the year is ${M(x)} x ${r}%.`, [`Interest ${M(i)}, tax saving ${M(i * t / 100)}.`, `Net income down ${M(ni)}.`], [[-i, 'tax', pre], k ? [-(i + q) * (100 - t) / 100, 'principal', 'That expenses the principal. Only interest is an expense.'] : null, [(x - i) * (100 - t) / 100, 'loanincome', 'That books the loan as income. Borrowed money is owed back.']]),
      C('Change in cash?', c, 'The loan is still in the bank. Take off the after-tax interest and any principal paid back.', 'Change in cash = net income + debt raised - principal repaid', `${M(x)} came in. Net income is down ${M(ni)}.`, [`${M(x)} raised - ${M(ni)} after-tax interest${k ? ` - ${M(q)} repaid` : ''}.`, `Cash up ${M(c)}.`], [[ni - q, 'loanin', 'That leaves out the money that was borrowed.'], k ? [x + ni, 'principalcash', 'That skips the principal paid back at year end.'] : null, [x - i - q, 'taxcash', 'That skips the tax saved on the interest.']])],
    traps: [tr(`The loan matures in ${R([5, 7, 10])} years.`, 'The maturity date does not change anything in year one.'), tr(`The bank offered up to ${M(x + 200)}.`, 'Only the amount borrowed counts.', [1, c + 200, 'offered', 'That uses the amount offered. It only took part of it.']), ...bg()] };
});

T('acc-stkdiv', 'acc.ast', 2, () => {
  const n = rg(50, 300, 50), m = R([10, 20, 30, 50, 100]), p = R([5, 10, 20, 30, 40]), d = R([1, 2, 3]), raise = m * p, div = (n + m) * d, ni = rg(200, 800, 50);
  if (m > n) return;
  return { lead: `${co()} sells new shares in January and pays a dividend in December.`, facts: [`It had ${N(n)}M shares to start.`, `It sells ${N(m)}M new shares at ${D(p)} each.`, `The dividend is ${D(d)} a share.`],
    parts: [
      C('Change in cash from selling the shares?', raise, 'New shares bring in cash straight from investors. None of it is income.', 'Cash raised = new shares x price', `Multiply ${N(m)}M new shares by ${D(p)}.`, [`${N(m)}M x ${D(p)} = ${M(raise)}.`], [[n * p, 'oldissue', 'That uses the old shares. Only the new ones raise money.'], [(n + m) * p, 'allissue', 'That prices every share. Only the new ones were sold.']]),
      C('Change in cash from the dividend?', -div, 'Everyone holding a share in December gets paid, old and new.', 'Dividends = total shares x dividend per share', `Total shares are now ${N(n)}M plus ${N(m)}M.`, [`${N(n + m)}M x ${D(d)} = ${M(div)}.`], [[-n * d, 'olddiv', 'That pays only the old shares. The new shareholders get the dividend too.'], [-m * d, 'newdiv', 'That pays only the new shares. The old shareholders get it too.']])],
    traps: [tr(`Net income for the year is ${M(ni)}.`, 'Net income does not change what the sale raised or what the dividend cost.', [1, ni - div, 'nidiv', 'That adds net income. The question is only about the dividend.']), tr(`The shares traded at ${D(p + 5)} a month later.`, 'The company keeps what it sold them for. Later trading is between investors.', [0, m * (p + 5), 'laterprice', 'That uses the later price. The company got the issue price.']), tr('The dividend is paid in cash, not in extra shares.', 'That only confirms it is a cash payment.')] };
});

// [lease liability, rate, years, yearly payment]. Each liability is within about 2% of what the payments are really worth
const OPL = [[1000, 10, 10, 160], [500, 10, 10, 80], [1000, 5, 20, 80], [600, 10, 10, 100], [600, 10, 5, 160], [300, 10, 5, 80], [1000, 10, 20, 120]], FNL = [[1000, 10, 10, 160], [800, 10, 10, 130], [500, 10, 10, 80], [1000, 5, 20, 80], [400, 10, 10, 65], [600, 10, 10, 100], [2000, 5, 20, 160]];
const PLACE = ['a store', 'a warehouse', 'a fleet of trucks', 'an office tower', 'a distribution center'];
T('acc-oplease', 'acc.ast', 2, () => {
  const [l, r, n, y] = R(OPL), t = 25, i = l * r / 100, pr = y - i, ni = -y * .75;
  return { lead: `${co()} signs an operating lease for ${R(PLACE)} under U.S. GAAP. Look at the first full year.`, facts: [`Rent is ${M(y)} a year, paid in cash, for ${n} years.`, `The lease goes on the balance sheet at ${M(l)}, using a ${r}% rate.`, tt(t)],
    parts: [
      C('Change in net income?', ni, 'Under U.S. GAAP, the income statement shows an operating lease as one line of rent.', 'Change in net income = -rent x (1 - tax rate)', `Rent expense is ${M(y)}. Take off ${t}% tax.`, [`Rent ${M(y)}, tax saving ${M(y * .25)}.`, `Net income down ${M(ni)}.`], [[-y, 'tax', pre], [-(y + i) * .75, 'leaseint', 'That adds interest on top of the rent. For an operating lease the rent is the whole expense.'], [-i * .75, 'leaseintonly', 'That is only the interest piece. The full rent is the expense.']]),
      C('Change in cash?', ni, 'The rent is paid in cash. The lease asset and liability offset each other.', 'Change in cash = change in net income', `Net income is down ${M(ni)}. Look for anything non-cash.`, [`Nothing to add back. Cash down ${M(ni)}.`], [[-y, 'taxcash', 'That forgets the tax saved on the rent.'], [ni + l, 'leasecash', 'Signing a lease puts an asset and a liability on the books. No cash comes in.']]),
      L('Lease liability at the end of the year?', 'M', l - pr, 'Part of each payment is interest. Only the rest brings the liability down.', 'Ending liability = starting liability - (payment - rate x liability)', `The interest piece is ${r}% of ${M(l)}.`, [`Interest piece ${M(i)}, so ${M(y)} - ${M(i)} = ${M(pr)} of paydown.`, `${M(l)} - ${M(pr)} = ${M(l - pr)}.`], [[l - y, 'leaseprin', 'That uses the full payment. Part of it is interest.'], [l - i, 'leaseswap', 'That takes off the interest piece. Take off the rest of the payment instead.']])],
    traps: [tr(`Buying the property would cost ${M(l + 200)}.`, 'It is leasing, not buying.'), ...bg()] };
});

T('acc-finlease', 'acc.ast', 2, () => {
  const [l, r, n, y] = R(FNL), t = 25, i = l * r / 100, dp = l / n, pr = y - i, ni = -(dp + i) * .75, c = ni + dp - pr;
  return { lead: `${co()} signs a finance lease for ${R(PLACE)}. Look at the first full year.`, facts: [`Payments are ${M(y)} a year in cash for ${n} years.`, `The lease goes on the balance sheet at ${M(l)}, using a ${r}% rate, and the asset depreciates evenly over those years.`, tt(t)],
    parts: [
      L('Interest expense in year one?', 'M', i, 'Interest is charged on what you owe, and what you owe is the lease liability.', 'Interest = rate x lease liability', `Take ${r}% of the ${M(l)} liability.`, [`${r}% x ${M(l)} = ${M(i)}.`], [[y, 'leaserent', 'That is the whole payment. Only part of it is interest.'], [y * r / 100, 'leasebase', 'That charges interest on the payment. It is charged on the liability.']]),
      C('Change in net income?', ni, 'Treat it as if the company borrowed money and bought the asset, so the costs are depreciation and interest, not rent.', 'Change in net income = -(depreciation + interest) x (1 - tax rate)', `Depreciation is ${M(l)} / ${n}. Add the interest.`, [`Depreciation ${M(dp)} + interest ${M(i)} = ${M(dp + i)}.`, `After tax: down ${M(ni)}.`], [[-(dp + i), 'tax', pre], [-y * .75, 'rentstyle', 'That treats the payment as rent. A finance lease books depreciation and interest instead.'], [-i * .75, 'depmiss', 'That counts only one of the two costs. A finance lease books both depreciation and interest.']]),
      C('Change in cash?', c, 'Add back the depreciation, then take out the part of the payment that pays down the liability.', 'Change in cash = net income + depreciation - principal paid', `The principal piece is ${M(y)} minus ${M(i)}.`, [`Down ${M(ni)}, + ${M(dp)}, - ${M(pr)} of principal.`, `Cash down ${M(c)}.`], [[ni + dp, 'principalcash', 'That skips the principal part of the payment.'], [ni - pr, 'addback', 'That does not add back depreciation, which is non-cash.'], [-y, 'taxcash', 'That is the payment with no tax saving.']])],
    traps: [tr(`Rent on a similar space runs ${M(y + 20)}.`, 'What others pay does not change this lease.'), ...bg()] };
});

T('acc-is', 'acc.lnk', 4, () => {
  const [t, b] = TX(), rev = rg(300, 1200, 100), cg = rg(100, 600, 50), op = rg(50, 300, 50), i = R([10, 20, 30, 40, 50]), e = rev - cg - op, p = e - i, ni = p * (100 - t) / 100, da = R([15, 25, 35, 45, 60, 70]), dv = R([10, 20, 25, 35, 45]), cx = rg(20, 140, 10);
  if (p <= 0 || p % b) return;
  return { lead: `Here is a year at ${low(co())}.`, facts: [['Revenue', M(rev)], ['Cost of goods sold', M(cg)], ['Operating expenses', M(op)], ['Interest expense', M(i)], ['Tax rate', pc(t)]],
    parts: [
      L('Operating income?', 'M', e, 'Operating income is what the business earns before anyone thinks about lenders or taxes.', 'Operating income = revenue - cost of goods sold - operating expenses', `Gross profit is ${M(rev)} minus ${M(cg)}.`, [`${M(rev)} - ${M(cg)} = ${M(rev - cg)} gross profit.`, `Minus ${M(op)} = ${M(e)}.`], [[p, 'ebitint', 'That already takes out interest. Operating income comes before interest.'], [rev - cg, 'gross', 'That is gross profit. Operating expenses still come out.']]),
      L('Net income?', 'M', ni, 'Lenders get paid first, then the government, then what is left belongs to shareholders.', 'Net income = (operating income - interest) x (1 - tax rate)', `Pre-tax income is ${M(e)} minus ${M(i)}.`, [`${M(e)} - ${M(i)} = ${M(p)} pre-tax.`, `After ${t}% tax: ${M(ni)}.`], [[e * (100 - t) / 100, 'intmiss', 'That skips the interest expense.'], [p, 'tax', 'That is pre-tax income. Taxes still come out.'], [e * (100 - t) / 100 - i, 'intafter', 'That takes interest out after tax. Interest comes out first, so it lowers the tax.']])],
    traps: [
      tr(['D&A, already counted in the costs listed here', M(da)], 'It is already inside the costs, so taking it out again would count it twice.', [0, e - da, 'datwice', 'That subtracts D&A a second time. It is already inside the costs.'], [1, (p - da) * (100 - t) / 100, 'datwice', 'That subtracts D&A a second time. It is already inside the costs.']),
      tr(['Common dividends paid', M(dv)], 'Dividends are paid out of net income. They are not an expense.', [1, ni - dv, 'divexp', 'That subtracts dividends. They come out of net income after it is calculated.']),
      tr(['CapEx', M(cx)], 'CapEx goes on the balance sheet, not the income statement.', [0, e - cx, 'capexis', 'That subtracts CapEx. Buying equipment is not an expense on the income statement.'], [1, (p - cx) * (100 - t) / 100, 'capexis', 'That runs CapEx through the income statement. It goes on the balance sheet.']),
      tr(['Debt principal repaid', M(dv + 5)], 'Paying back principal is not an expense. Only interest is.', [1, (p - dv - 5) * (100 - t) / 100, 'principal', 'That expenses principal. Only interest hits the income statement.'])] };
});

T('acc-ppe', 'acc.lnk', 3, () => {
  const bg0 = rg(200, 900, 50), cx = rg(40, 200, 10), d = rg(20, 150, 10), e = bg0 + cx - d, am = R([15, 25, 35, 45]), v = R([0, 0, 1]), iv = R([55, 65, 75]);
  if (cx === d) return;
  const facts = [`PP&E started the year at ${M(bg0)}.`, `Depreciation was ${M(d)}.`, v ? `PP&E ended the year at ${M(e)}, with nothing sold.` : `CapEx was ${M(cx)}, and nothing was sold.`];
  return { lead: `You are looking at ${low(co())}'s balance sheet.`, facts,
    parts: [v ? L('How much was CapEx?', 'M', cx, 'PP&E grows by what you buy and shrinks by what wears out. Solve for the missing piece.', 'CapEx = ending PP&E - beginning PP&E + depreciation', `PP&E went from ${M(bg0)} to ${M(e)}, even after ${M(d)} of depreciation.`, [`${M(e)} - ${M(bg0)} + ${M(d)} = ${M(cx)}.`], [[Math.abs(e - bg0), 'depmissppe', 'That is only the change in PP&E. Depreciation pulled it down, so add that back.'], [e - bg0 - d, 'ppesign', 'That subtracts depreciation. It already lowered the ending balance, so add it back.']])
      : L('Ending PP&E?', 'M', e, 'PP&E grows by what you buy and shrinks by what wears out.', 'Ending PP&E = beginning + CapEx - depreciation', `Start at ${M(bg0)} and add the ${M(cx)} of purchases.`, [`${M(bg0)} + ${M(cx)} - ${M(d)} = ${M(e)}.`], [[bg0 + cx, 'depmissppe', 'That skips depreciation.'], [bg0 - d, 'capexppe', 'That skips CapEx. New equipment adds to PP&E.'], [bg0 + cx + d, 'ppesign', 'That adds depreciation. It wears PP&E down.'], [bg0 - cx + d, 'ppeflip', 'That has both signs flipped. CapEx adds, depreciation takes away.']])],
    traps: [
      tr(`Amortization of customer lists was ${M(am)}.`, 'Amortization is for intangible assets. It never touches PP&E.', [0, v ? cx + am : e - am, 'amort', 'That includes amortization. Only depreciation comes off PP&E. Amortization is for intangibles.']),
      tr(`Inventory grew by ${M(iv)}.`, 'Inventory is a different line on the balance sheet.', [0, v ? cx - iv : e + iv, 'invppe', 'That mixes in inventory, which is its own line.']),
      tr(`It spent ${M(am + 5)} on repairs, all expensed.`, 'Routine repairs are an expense, so they never reach PP&E.', [0, v ? cx - am - 5 : e + am + 5, 'repair', 'That adds the repairs. They were expensed, not capitalized.'])] };
});

T('acc-re', 'acc.lnk', 3, () => {
  const b0 = rg(200, 900, 50), ni = rg(60, 300, 10), dv = rg(20, 120, 10), e = b0 + ni - dv, v = R([0, 0, 1]), st = R([25, 35, 45, 55]), sb = R([5, 15, 65]);
  if (ni <= dv) return;
  return { lead: `You are tying out equity at ${low(co())}.`, facts: [`Retained earnings started the year at ${M(b0)}.`, `Net income was ${M(ni)}.`, v ? `Retained earnings ended the year at ${M(e)}.` : `It paid ${M(dv)} of dividends.`],
    parts: [v ? L('How much did it pay in dividends?', 'M', dv, 'Profit that did not stay in the company went out to shareholders.', 'Dividends = beginning balance + net income - ending balance', `Without dividends it would have ended at ${M(b0)} plus ${M(ni)}.`, [`${M(b0)} + ${M(ni)} = ${M(b0 + ni)}.`, `Minus the ${M(e)} it ended with = ${M(dv)}.`], [[e - b0, 'rechange', 'That is how much retained earnings grew. Compare that growth with net income.']])
      : L('Ending retained earnings?', 'M', e, 'Retained earnings is the running total of profit the company kept.', 'Ending balance = beginning + net income - dividends', `Start at ${M(b0)} and add ${M(ni)} of profit.`, [`${M(b0)} + ${M(ni)} - ${M(dv)} = ${M(e)}.`], [[b0 + ni, 'divre', 'That skips dividends, which are profit the company did not keep.'], [b0 + ni + dv, 'divsign', 'That adds dividends. Paying them out lowers retained earnings.'], [b0 - dv, 'nire', 'That skips net income for the year.']])],
    traps: [
      tr(`It issued ${M(st)} of new stock.`, 'New stock goes into common stock, a separate line of equity.', [0, v ? dv + st : e + st, 'stockre', 'That puts new stock into retained earnings. It goes into common stock.']),
      tr(`It recorded ${M(sb)} of stock-based compensation.`, 'The expense is already inside net income, and the shares go to common stock.', [0, v ? dv + sb : e + sb, 'sbcre', 'That adds stock comp to retained earnings. Its expense is already in net income.']),
      tr(`It repaid ${M(st + sb)} of debt.`, 'Repaying debt moves cash and debt, not equity.', [0, v ? dv - st - sb : e - st - sb, 'debtre', 'That takes out the debt repayment. It never touches equity.'])] };
});

T('acc-cash', 'acc.lnk', 3, () => {
  const b0 = rg(50, 300, 50), cfo = rg(100, 400, 10), cx = rg(30, 150, 10), aq = R([0, 0, 40, 60, 80]), db = R([-1, 1]) * rg(20, 100, 10), dv = rg(10, 60, 10), ch = cfo - cx - aq + db - dv, da = R([15, 25, 35, 45, 55]), rv = rg(400, 900, 100);
  if (ch <= 0) return;
  return { lead: `Here is a year of cash at ${low(co())}.`, facts: [['Cash at the start', M(b0)], ['Cash flow from operations', M(cfo)], ['CapEx', M(cx)], ...(aq ? [['Acquisitions, paid in cash', M(aq)]] : []), [db > 0 ? 'New debt raised' : 'Debt repaid', M(db)], ['Dividends paid', M(dv)]],
    parts: [
      C('Net change in cash?', ch, 'Three buckets add up to the change in cash: operations, investing and financing.', 'Change in cash = operating + investing + financing cash flow', `Start with ${M(cfo)} from operations. Investing takes out ${M(cx + aq)}.`, [`Operating ${M(cfo)}, investing -${M(cx + aq)}, financing ${db - dv < 0 ? '-' : ''}${M(db - dv)}.`, `Cash up ${M(ch)}.`], [[ch + cx, 'capexmiss', 'That leaves out CapEx.'], [ch + dv, 'divmiss', 'That leaves out the dividends.'], [ch - 2 * db, 'debtsign', db > 0 ? 'That subtracts the new debt. Borrowing brings cash in.' : 'That adds the debt repayment. Paying debt back uses cash.'], [cfo - cx - aq, 'finmiss', 'That stops after investing. Debt and dividends move cash too.']]),
      L('Cash at the end of the year?', 'M', b0 + ch, 'The balance sheet cash is last year\'s balance plus everything that happened.', 'Ending cash = beginning cash + change in cash', `Add the change to the ${M(b0)} it started with.`, [`${M(b0)} + ${M(ch)} = ${M(b0 + ch)}.`], [[ch, 'begcash', 'That is the change. Add the starting balance.'], [Math.abs(b0 - ch), 'cashsign', 'That subtracts one number from the other. Cash went up, so add the change to the starting balance.']])],
    traps: [
      tr(['Depreciation', M(da)], 'It is already added back inside cash flow from operations.', [0, ch + da, 'datwice2', 'That adds depreciation again. It is already inside cash flow from operations.']),
      tr(['Revenue', M(rv)], 'Revenue is already the starting point for net income and operating cash flow.'),
      tr(['Stock-based compensation', M(da + 10)], 'No cash leaves when people are paid in stock, and operating cash flow already counts that.', [0, ch + da + 10, 'datwice2', 'That adds stock comp again. It is already inside cash flow from operations.'])] };
});

T('acc-nol', 'acc.lnk', 1, () => {
  const t = 25, n = rg(200, 800, 40), u = rg(40, 200, 40), p = u + rg(40, 400, 40);
  if (u >= n || u > p * .8) return;      // U.S. rules cap the use at 80% of income
  return { lead: `${co()} lost money for years and is now profitable.`, facts: [`It started the year with ${M(n)} of past tax losses it can use.`, `This year it earns ${M(p)} pre-tax and uses ${M(u)} of those losses.`, tt(t)],
    parts: [
      L('How big was its deferred tax asset at the start of the year?', 'M', n / 4, 'A tax loss is worth the tax it will save you later, not its full size.', 'Deferred tax asset = losses x tax rate', `Take ${t}% of the ${M(n)}.`, [`${M(n)} x ${t}% = ${M(n / 4)}.`], [[n, 'nolfull', 'That is the size of the losses. The asset is only the tax they save.'], [n * .75, 'taxrate', 'That multiplies by one minus the tax rate. The asset is the tax saved.']]),
      L('How much cash tax does it pay this year?', 'M', (p - u) / 4, 'Old losses shield this year\'s income before the tax rate applies.', 'Cash tax = (pre-tax income - losses used) x tax rate', `Taxable income is ${M(p)} minus ${M(u)}.`, [`${M(p)} - ${M(u)} = ${M(p - u)} taxable.`, `${M(p - u)} x ${t}% = ${M((p - u) / 4)}.`], [[p / 4, 'nolskip', 'That is the book tax. The losses lower what it pays in cash.'], [p / 4 - u, 'nolcredit', 'That takes the losses off the tax bill. They come off income, before the rate.']])],
    traps: [tr(`Its revenue grew ${R([10, 15, 20])}% this year.`, 'Tax is on income, not revenue growth.'), tr(`It depreciated ${M(R([30, 50, 70]))} of equipment, the same for book and tax.`, 'It is already inside pre-tax income.'), ...bg().slice(0, 2)] };
});

T('acc-dtl', 'acc.lnk', 1, () => {
  const t = 25, bd = rg(40, 120, 40), x = rg(40, 160, 40), td = bd + x, p = td + rg(40, 400, 40);
  return { lead: `${co()} depreciates its equipment faster for taxes than for its books.`, facts: [`Before any depreciation it earns ${M(p)} pre-tax.`, `Book depreciation is ${M(bd)}.`, `Tax depreciation is ${M(td)}.`, tt(t)],
    parts: [
      L('Tax expense on the income statement?', 'M', (p - bd) / 4, 'The income statement uses book numbers, whatever the tax return says.', 'Book tax = (income - book depreciation) x tax rate', `Book pre-tax income is ${M(p)} minus ${M(bd)}.`, [`${M(p - bd)} x ${t}% = ${M((p - bd) / 4)}.`], [[(p - td) / 4, 'booktax', 'That uses tax depreciation. The income statement uses book depreciation.'], [p / 4, 'depskip', 'That skips depreciation.']]),
      L('Tax paid in cash?', 'M', (p - td) / 4, 'The tax return uses tax depreciation, which is bigger here, so less tax is due today.', 'Cash tax = (income - tax depreciation) x tax rate', `Taxable income is ${M(p)} minus ${M(td)}.`, [`${M(p - td)} x ${t}% = ${M((p - td) / 4)}.`], [[(p - bd) / 4, 'cashtax', 'That uses book depreciation. The tax return uses the faster one.'], [(p - bd - td) / 4, 'depboth', 'That takes out both. Each set of books uses only its own depreciation.']]),
      C('Change in the deferred tax liability?', x / 4, 'It booked more tax than it paid, so it owes the difference later.', 'Change in deferred tax liability = book tax - cash tax', `Compare ${M((p - bd) / 4)} on the books with ${M((p - td) / 4)} in cash.`, [`${M((p - bd) / 4)} - ${M((p - td) / 4)} = up ${M(x / 4)}.`], [[x, 'dtlfull', 'That is the depreciation gap. The liability is only the tax on it.'], [0, 'dtlzero', 'It paid less tax than it booked. The difference is owed later.']])],
    traps: [tr(`The equipment cost ${M(R([600, 800, 900]))}.`, 'Only this year\'s depreciation matters for this year\'s tax.'), ...bg().slice(0, 3)] };
});

T('acc-roic', 'acc.lnk', 2, () => {
  const [t] = TX(), ic = R([400, 500, 600, 800, 1000, 1200, 1500, 2000]), r = R([5, 6, 8, 9, 10, 12, 15, 20, 24, 25, 30]), np = ic * r / 100, e = np * 100 / (100 - t), cash = R([50, 100, 150, 200]), db = R([100, 200, 300, 400]), eq = ic + cash - db, ta = ic + rg(300, 900, 100);
  if (eq < 150) return;
  return { lead: `How well does ${low(co())} use its money?`, facts: [`Operating income is ${M(e)}.`, tt(t), `It is funded with ${M(eq)} of equity and ${M(db)} of debt.`, `It holds ${M(cash)} of cash.`],
    parts: [
      L('After-tax operating profit?', 'M', np, 'This is what the business would earn if it had no debt at all.', 'After-tax operating profit = operating income x (1 - tax rate)', `Take ${t}% tax off ${M(e)}.`, [`${M(e)} x ${100 - t}% = ${M(np)}.`], [[e, 'tax', 'That is before tax.'], [e * t / 100, 'taxpiece', 'That is the tax itself. Keep the other part.']]),
      L('Return on invested capital, treating cash as not invested?', '%', r, 'Compare after-tax profit with the money investors have tied up in the business. Cash sitting in the bank is not tied up.', 'Return = after-tax operating profit / (equity + debt - cash)', `Invested capital is ${M(eq)} + ${M(db)} - ${M(cash)}.`, [`Invested capital is ${M(ic)}.`, `${M(np)} / ${M(ic)} = ${r}%.`], [[np / (ic + cash) * 100, 'iccash', 'That leaves cash in invested capital. Take it out.'], [np / eq * 100, 'icdebt', 'That divides by equity alone. Lenders put money in too.'], [e / ic * 100, 'tax', 'That uses pre-tax profit. Take the tax off first.']])],
    traps: [tr(`Total assets are ${M(ta)}.`, 'Total assets include things suppliers paid for. Invested capital is only what investors put in.', [1, np / ta * 100, 'roa', 'That divides by total assets. Use the money investors put in.']), tr(`It paid ${M(R([10, 15, 25]))} of dividends.`, 'Dividends are a use of profit, not a measure of it.'), tr(`It trades at ${R([8, 10, 12])}x EBITDA.`, 'A trading multiple says nothing about the return on capital.')] };
});

T('acc-roe', 'acc.lnk', 2, () => {
  const eq = R([200, 300, 400, 500, 600, 800, 1000]), r = R([5, 10, 12, 15, 20, 25, 30]), ni = eq * r / 100, m = R([2, 3, 4, 5]), a = eq * m, ra = r / m, i = R([10, 20, 30]), rv = ni * R([5, 10]);
  if (!Number.isInteger(ra)) return;
  return { lead: `Two quick returns for ${low(co())}.`, facts: [`Net income is ${M(ni)}.`, `Total assets are ${M(a)}.`, `Shareholders' equity is ${M(eq)}.`],
    parts: [
      L('Return on equity?', '%', r, 'How much profit do shareholders get for each dollar they have in the company?', 'Return on equity = net income / equity', `Divide ${M(ni)} by the shareholders' ${M(eq)}.`, [`${M(ni)} / ${M(eq)} = ${r}%.`], [[ra, 'roeassets', 'That divides by total assets. Shareholders only own the equity.'], [ni / (a - eq) * 100, 'roeliab', 'That divides by liabilities. Use equity.']]),
      L('Return on assets?', '%', ra, 'Same profit, spread over everything the company owns, whoever paid for it.', 'Return on assets = net income / total assets', `Divide ${M(ni)} by ${M(a)}.`, [`${M(ni)} / ${M(a)} = ${pc(ra)}.`], [[r, 'roaequity', 'That divides by equity again. Use total assets.'], [ni / (a + eq) * 100, 'roasum', 'That adds equity to assets. Equity is already part of how the assets were funded.']])],
    traps: [tr(`Revenue is ${M(rv)}.`, 'Net income over revenue is a margin, not a return.', [0, ni / rv * 100, 'margin', 'That is the net margin. Divide by equity, not revenue.'], [1, ni / rv * 100, 'margin', 'That is the net margin. Divide by assets, not revenue.']), tr(`Interest expense was ${M(i)}.`, 'Interest is already taken out of net income.', [0, (ni - i) / eq * 100, 'intagain', 'That takes interest out again. Net income is already after interest.']), tr(`It has ${N(R([50, 100, 200]))}M shares.`, 'Share count is for per-share numbers.')] };
});
