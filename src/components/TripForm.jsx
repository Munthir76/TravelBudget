import { useState } from 'react';
import { currencies, makeId, positive, round, today } from '../lib/budget';

export default function TripForm({ onSave, onCancel, trip }) {
  const [name, setName] = useState(trip?.name || '');
  const [destination, setDestination] = useState(trip?.destination || '');
  const [start, setStart] = useState(trip?.start || today());
  const [end, setEnd] = useState(trip?.end || today());
  const [budget, setBudget] = useState(trip?.budget ?? '');
  const [currency, setCurrency] = useState(trip?.currency || 'SAR');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!name.trim() || !destination.trim() || !positive(budget) || end < start) {
      setError('Enter a valid trip, positive budget and end date on or after the start date.');
      return;
    }
    onSave({
      id: trip?.id || makeId(),
      name: name.trim(),
      destination: destination.trim(),
      start,
      end,
      budget: round(Number(budget)),
      currency,
      expenses: trip?.expenses || [],
    });
  }

  // Keyboard shortcut: Escape closes the form
  function handleKeyDown(e) {
    if (e.key === 'Escape') onCancel();
  }

  return (
    <form className="form-stack" onSubmit={submit} onKeyDown={handleKeyDown}>
      <div className="form-grid">
        <div>
          <label htmlFor="trip-name">Trip name</label>
          <input
            id="trip-name"
            autoFocus
            required
            maxLength={70}
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Summer vacation"
          />
        </div>
        <div>
          <label htmlFor="destination">Destination</label>
          <input
            id="destination"
            required
            maxLength={80}
            value={destination}
            onChange={e => setDestination(e.target.value)}
            placeholder="Dubai, UAE"
          />
        </div>
        <div>
          <label htmlFor="start">Start date</label>
          <input id="start" type="date" required value={start} onChange={e => setStart(e.target.value)} />
        </div>
        <div>
          <label htmlFor="end">End date</label>
          <input id="end" type="date" required min={start} value={end} onChange={e => setEnd(e.target.value)} />
        </div>
        <div>
          <label htmlFor="budget">Total budget</label>
          <input
            id="budget"
            type="number"
            min="0.01"
            max="1000000000"
            step="0.01"
            required
            value={budget}
            onChange={e => setBudget(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="currency">Budget currency</label>
          <select
            id="currency"
            disabled={!!trip?.expenses.length}
            value={currency}
            onChange={e => setCurrency(e.target.value)}
          >
            {currencies.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {!!trip?.expenses.length && (
        <small className="muted">Currency cannot change while the trip has expenses.</small>
      )}
      {error && <p className="error" role="alert">{error}</p>}

      <div className="actions">
        <button className="btn">{trip ? 'Save changes' : 'Create trip'}</button>
        <button className="btn outline" type="button" onClick={onCancel}>Cancel</button>
      </div>
      <small className="muted">Press Esc to cancel.</small>
    </form>
  );
}
