import { useRef, useState } from 'react';
import { categories, makeId, positive, round, today } from '../lib/budget';

export default function ExpenseForm({ currency, onSave, expense, onCancel }) {
  const [description, setDescription] = useState(expense?.description || '');
  const [category, setCategory] = useState(expense?.category || categories[0]);
  const [detail, setDetail] = useState(expense?.detail || '');
  const [amount, setAmount] = useState(expense?.amount ?? '');
  const [date, setDate] = useState(expense?.date || today());
  const [error, setError] = useState('');
  const detailRef = useRef(null);
  const isOther = category === 'Other';

  function submit(e) {
    e.preventDefault();
    if (!description.trim() || !positive(amount) || !date) {
      setError('Provide a description, date and positive amount.');
      return;
    }
    if (isOther && !detail.trim()) {
      setError('Please write what this "Other" expense is.');
      return;
    }
    onSave({
      id: expense?.id || makeId(),
      description: description.trim(),
      category,
      detail: isOther ? detail.trim() : '',
      amount: round(Number(amount)),
      date,
    });
    setDescription('');
    setDetail('');
    setAmount('');
    setError('');
  }

  // Selecting "Other" reveals a text box and moves the cursor into it
  function changeCategory(e) {
    const value = e.target.value;
    setCategory(value);
    if (value === 'Other') setTimeout(() => detailRef.current?.focus(), 0);
  }

  // Keyboard shortcut: Escape leaves edit mode
  function handleKeyDown(e) {
    if (e.key === 'Escape' && expense) onCancel();
  }

  return (
    <form onSubmit={submit} onKeyDown={handleKeyDown} className="form-stack">
      <div className="form-grid">
        <div>
          <label htmlFor="description">Description</label>
          <input
            id="description"
            autoFocus={!!expense}
            placeholder="Hotel reservation"
            required
            maxLength={100}
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="category">Category</label>
          <select id="category" value={category} onChange={changeCategory}>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="expense-amount">Amount ({currency})</label>
          <input
            id="expense-amount"
            type="number"
            required
            min="0.01"
            max="1000000000"
            step="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="expense-date">Date</label>
          <input id="expense-date" type="date" required value={date} onChange={e => setDate(e.target.value)} />
        </div>
        {isOther && (
          <div className="full">
            <label htmlFor="expense-detail">What is this expense? (Other)</label>
            <input
              id="expense-detail"
              ref={detailRef}
              required
              maxLength={60}
              placeholder="e.g. Visa fees, gifts, tips"
              value={detail}
              onChange={e => setDetail(e.target.value)}
            />
          </div>
        )}
      </div>

      {error && <p role="alert" className="error">{error}</p>}

      <div className="actions">
        <button className="btn">{expense ? 'Save expense' : '+ Add expense'}</button>
        {expense && (
          <button type="button" className="btn outline" onClick={onCancel}>Cancel edit</button>
        )}
      </div>
      {expense && <small className="muted">Press Esc to cancel editing.</small>}
    </form>
  );
}
