import { useState } from 'react';
import { currencies, positive, money } from '../lib/budget';
import { getRates } from '../lib/rates';

export default function Converter() {
  const [amount, setAmount] = useState('1000');
  const [from, setFrom] = useState('SAR');
  const [to, setTo] = useState('USD');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function convert(e) {
    e.preventDefault();
    if (!positive(amount)) {
      setError('Enter a positive amount.');
      return;
    }
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const data = await getRates(from);
      const rate = data.rates[to];
      if (!Number.isFinite(rate) || rate <= 0) throw new Error('Currency is not available.');
      setResult({
        amount: Number(amount),
        from,
        to,
        rate,
        converted: Number(amount) * rate,
        updated: data.time_last_update_utc
      });
    } catch (e) {
      setError(e.message || 'Could not load rates.');
    } finally {
      setBusy(false);
    }
  }

  function swap() {
    setFrom(to);
    setTo(from);
    setResult(null);
    setError('');
  }

  // Any input change clears the previous result and error
  function change(setter) {
    return e => {
      setter(e.target.value);
      setResult(null);
      setError('');
    };
  }

  return (
    <section className="container page">
      <div className="page-heading">
        <span className="eyebrow">TRAVEL TOOLS</span>
        <h1>Currency converter</h1>
        <p className="muted">Estimate your spending in another currency using daily exchange rates.</p>
      </div>

      <div className="panel converter">
        <form className="form-stack" onSubmit={convert}>
          <label htmlFor="amount">Amount</label>
          <input
            id="amount"
            type="number"
            min="0.01"
            max="1000000000"
            step="0.01"
            required
            value={amount}
            onChange={change(setAmount)}
            disabled={busy}
          />
          <div className="currency-row">
            <div>
              <label htmlFor="from">From</label>
              <select id="from" value={from} onChange={change(setFrom)} disabled={busy}>
                {currencies.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <button type="button" aria-label="Swap currencies" className="btn outline swap" onClick={swap} disabled={busy}>
              ⇄
            </button>
            <div>
              <label htmlFor="to">To</label>
              <select id="to" value={to} onChange={change(setTo)} disabled={busy}>
                {currencies.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <button className="btn" disabled={busy}>{busy ? 'Loading rates…' : 'Convert currency'}</button>
        </form>

        {error && <p className="error" role="alert">{error}</p>}

        <div aria-live="polite" className="conversion-result">
          {result ? (
            <>
              <span>{money(result.amount, result.from)} equals approximately</span>
              <div className="big-number">{money(result.converted, result.to)}</div>
              <p>1 {result.from} = {result.rate.toFixed(5)} {result.to}</p>
              <small>Updated: {result.updated}</small>
            </>
          ) : (
            <p className="muted">Your converted amount will appear here.</p>
          )}
        </div>

        <p className="muted fine">
          Indicative daily rates; bank fees are not included.{' '}
          <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">Rates By Exchange Rate API</a>.
        </p>
      </div>
    </section>
  );
}
