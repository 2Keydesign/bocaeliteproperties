/**
 * Florida cost-of-ownership calculator.
 *
 * Deliberately models more than the mortgage: in Florida, property insurance and
 * taxes are a large share of the real monthly cost, and most listing sites hide
 * that. Every output is an estimate and is labelled as such in the UI — the
 * defaults below are user-adjustable starting points, not quotes or advice.
 */

const usd = (n) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

/** Standard amortised payment. Handles the 0% case. */
export function monthlyMortgage(principal, annualRatePct, years) {
  if (principal <= 0 || years <= 0) return 0;
  const n = years * 12;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

export function initCalculator() {
  const form = document.getElementById('cost-calculator');
  if (!form) return;

  const el = (id) => document.getElementById(id);
  const price = el('calc-price');
  const down = el('calc-down');
  const rate = el('calc-rate');
  const term = el('calc-term');
  const ins = el('calc-ins');
  const tax = el('calc-tax');
  const hoa = el('calc-hoa');

  const outs = {
    down: el('calc-down-out'),
    rate: el('calc-rate-out'),
    term: el('calc-term-out'),
    ins: el('calc-ins-out'),
    tax: el('calc-tax-out'),
  };
  const res = {
    total: el('calc-total'),
    mortgage: el('calc-b-mortgage'),
    insurance: el('calc-b-insurance'),
    tax: el('calc-b-tax'),
    hoa: el('calc-b-hoa'),
    note: el('calc-note'),
  };

  function update() {
    const p = Math.max(0, Number(price.value) || 0);
    const downPct = Number(down.value);
    const ratePct = Number(rate.value);
    const years = Number(term.value);
    const insPct = Number(ins.value);
    const taxPct = Number(tax.value);
    const hoaM = Math.max(0, Number(hoa.value) || 0);

    outs.down.textContent = `${downPct}%`;
    outs.rate.textContent = `${ratePct.toFixed(2)}%`;
    outs.term.textContent = `${years} yrs`;
    outs.ins.textContent = `${insPct.toFixed(2)}%`;
    outs.tax.textContent = `${taxPct.toFixed(2)}%`;

    const loan = p * (1 - downPct / 100);
    const mMortgage = monthlyMortgage(loan, ratePct, years);
    const mIns = (p * (insPct / 100)) / 12;
    const mTax = (p * (taxPct / 100)) / 12;
    const total = mMortgage + mIns + mTax + hoaM;

    res.mortgage.textContent = usd(mMortgage);
    res.insurance.textContent = usd(mIns);
    res.tax.textContent = usd(mTax);
    res.hoa.textContent = usd(hoaM);
    res.total.textContent = usd(total);

    // The point of the tool: show how much of the payment is NOT the mortgage.
    const carrying = mIns + mTax + hoaM;
    const share = total > 0 ? Math.round((carrying / total) * 100) : 0;
    res.note.textContent = mMortgage > 0
      ? `Insurance, tax and HOA are ${share}% of this monthly figure — ${usd(carrying)} before a penny of the loan.`
      : `Paying cash still carries ${usd(carrying)} a month in insurance, tax and HOA.`;
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  update();
}
