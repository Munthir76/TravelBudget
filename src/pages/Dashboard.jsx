import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TripCard from '../components/TripCard';
import TripForm from '../components/TripForm';
import TripDetail from '../components/TripDetail';

// In-memory data for the public demo
const sample = [
  {
    id: 'demo-trip',
    name: 'Weekend in Dubai',
    destination: 'Dubai, UAE',
    start: '2027-01-15',
    end: '2027-01-18',
    budget: 5000,
    currency: 'SAR',
    expenses: [
      { id: '1', description: 'Hotel reservation', category: 'Accommodation', amount: 1200, date: '2027-01-15' },
      { id: '2', description: 'Dinner', category: 'Food', amount: 250, date: '2027-01-15' },
      { id: '3', description: 'Airport transfer', category: 'Transport', amount: 450, date: '2027-01-15' }
    ]
  }
];

function read(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function TripWorkspace({ storageKey, demo, user }) {
  const [trips, setTrips] = useState(() => demo ? sample : read(storageKey));
  const [active, setActive] = useState(() => demo ? sample[0].id : read(storageKey)[0]?.id);
  const [mode, setMode] = useState(null); // null, 'new' or 'edit'
  const [storageError, setStorageError] = useState('');
  const selected = trips.find(t => t.id === active);

  // Save the signed-in user's trips whenever they change
  useEffect(() => {
    if (demo) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(trips));
      setStorageError('');
    } catch {
      setStorageError('Could not save locally. Your changes may be lost on refresh.');
    }
  }, [trips, storageKey, demo]);

  function save(trip) {
    setTrips(old => old.some(t => t.id === trip.id) ? old.map(t => t.id === trip.id ? trip : t) : [...old, trip]);
    setActive(trip.id);
    setMode(null);
  }

  function remove() {
    if (!window.confirm(`Delete trip and all expenses for ${selected.name}?`)) return;
    const next = trips.filter(t => t.id !== active);
    setTrips(next);
    setActive(next[0]?.id);
    setMode(null);
  }

  return (
    <section className="container page">
      <div className="page-heading split wrap">
        <div>
          <span className="eyebrow">{demo ? 'PUBLIC DEMO' : 'PERSONAL WORKSPACE'}</span>
          <h1>{demo ? 'Explore TravelBudget' : 'My trips'}</h1>
          <p className="muted">
            {demo
              ? 'Sample data only. Changes reset when you leave.'
              : `Signed in as ${user.email}. Your trips are stored on this browser.`}
          </p>
        </div>
        <button className="btn" onClick={() => setMode('new')}>+ New trip</button>
      </div>

      {demo && (
        <p className="notice">
          This is a public sandbox, not an authenticated account. <Link to="/register">Create an account</Link> to access
          the protected dashboard.
        </p>
      )}
      {storageError && <p role="alert" className="error">{storageError}</p>}

      {mode && (
        <section className="panel form-panel">
          <h2>{mode === 'new' ? 'Create a new trip' : 'Edit trip'}</h2>
          <TripForm
            key={mode === 'new' ? 'new' : selected?.id}
            trip={mode === 'edit' ? selected : undefined}
            onSave={save}
            onCancel={() => setMode(null)}
          />
        </section>
      )}

      <div className="workspace">
        <aside aria-label="Trip list">
          <h2 className="aside-title">Your trips ({trips.length})</h2>
          <div className="trip-list">
            {trips.map(t => (
              <TripCard
                key={t.id}
                trip={t}
                active={active === t.id}
                onSelect={id => {
                  setActive(id);
                  setMode(null);
                }}
              />
            ))}
          </div>
        </aside>

        {selected ? (
          <TripDetail
            key={selected.id}
            trip={selected}
            onUpdate={save}
            onEdit={() => setMode('edit')}
            onDelete={remove}
          />
        ) : (
          <div className="panel empty">
            <h2>No trips yet</h2>
            <p>Start by creating a trip and setting a budget.</p>
            <button className="btn" onClick={() => setMode('new')}>Create your first trip</button>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Dashboard({ demo = false }) {
  const { user } = useAuth();
  return (
    <TripWorkspace
      key={demo ? 'demo' : user.uid}
      demo={demo}
      user={user}
      storageKey={demo ? 'demo' : `travelbudget-v1-${user.uid}`}
    />
  );
}
