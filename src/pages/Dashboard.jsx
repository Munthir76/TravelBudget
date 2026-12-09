import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TripCard from '../components/TripCard';
import TripForm from '../components/TripForm';
import TripDetail from '../components/TripDetail';
import { addMember, createSharedTrip, deleteSharedTrip, updateSharedTrip, watchSharedTrips } from '../lib/sharedTrips';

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
  const [trips, setTrips] = useState(() => demo ? sample : read(storageKey)); // private trips (this browser)
  const [sharedTrips, setSharedTrips] = useState([]); // trips shared with friends (online)
  const [sharedError, setSharedError] = useState('');
  const [active, setActive] = useState(() => demo ? sample[0].id : read(storageKey)[0]?.id);
  const [mode, setMode] = useState(null); // null, 'new' or 'edit'
  const [storageError, setStorageError] = useState('');
  const email = demo ? '' : (user.email || '').toLowerCase();
  const selectedShared = sharedTrips.find(t => t.id === active);
  const selected = selectedShared || trips.find(t => t.id === active);

  // Save the signed-in user's private trips whenever they change
  useEffect(() => {
    if (demo) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(trips));
      setStorageError('');
    } catch {
      setStorageError('Could not save locally. Your changes may be lost on refresh.');
    }
  }, [trips, storageKey, demo]);

  // Listen live to the trips friends have shared with this email address
  useEffect(() => {
    if (demo) return;
    return watchSharedTrips(
      email,
      list => {
        setSharedTrips(list);
        setSharedError('');
      },
      () => setSharedError('Shared trips are not available right now. Your private trips still work.')
    );
  }, [demo, email]);

  // Select a shared trip automatically when there is nothing else to show
  useEffect(() => {
    if (!active && sharedTrips.length) setActive(sharedTrips[0].id);
  }, [active, sharedTrips]);

  function save(trip) {
    if (sharedTrips.some(t => t.id === trip.id)) {
      updateSharedTrip(trip).catch(() => setStorageError('Could not save the shared trip. Check your connection.'));
    } else {
      setTrips(old => old.some(t => t.id === trip.id) ? old.map(t => t.id === trip.id ? trip : t) : [...old, trip]);
    }
    setActive(trip.id);
    setMode(null);
  }

  function remove() {
    if (selectedShared) {
      if (selectedShared.ownerUid !== user.uid) {
        window.alert('Only the trip owner can delete a shared trip.');
        return;
      }
      if (!window.confirm(`Delete the shared trip "${selected.name}" for everyone?`)) return;
      deleteSharedTrip(selected.id).catch(() => setStorageError('Could not delete the shared trip.'));
      setActive(trips[0]?.id || sharedTrips.find(t => t.id !== active)?.id);
      setMode(null);
      return;
    }
    if (!window.confirm(`Delete trip and all expenses for ${selected.name}?`)) return;
    const next = trips.filter(t => t.id !== active);
    setTrips(next);
    setActive(next[0]?.id || sharedTrips[0]?.id);
    setMode(null);
  }

  // Invite a friend by email. A private trip becomes a shared trip the first time.
  async function shareTrip(friendInput) {
    const friend = friendInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(friend)) throw new Error('Enter a valid email address.');
    if (friend === email) throw new Error('That is your own email address.');
    if (selectedShared?.members.includes(friend)) throw new Error('This friend is already in the trip.');
    try {
      if (selectedShared) {
        await addMember(selectedShared.id, friend);
      } else {
        await createSharedTrip(selected, user, friend);
        setTrips(old => old.filter(t => t.id !== selected.id));
      }
    } catch (error) {
      throw new Error(
        error.code === 'permission-denied'
          ? 'Sharing is not set up yet: enable Firestore and publish firestore.rules in the Firebase console.'
          : 'Could not share the trip. Check your connection and try again.'
      );
    }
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
              : `Signed in as ${user.email}. Private trips stay on this browser; shared trips are stored online.`}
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

          {!demo && (
            <>
              <h2 className="aside-title shared-title">Shared trips ({sharedTrips.length})</h2>
              {sharedError && <p className="notice" role="status">{sharedError}</p>}
              {sharedTrips.length > 0 ? (
                <div className="trip-list">
                  {sharedTrips.map(t => (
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
              ) : (
                !sharedError && <p className="muted fine">Trips your friends share with you will appear here.</p>
              )}
            </>
          )}
        </aside>

        {selected ? (
          <TripDetail
            key={selected.id}
            trip={selected}
            shared={!!selectedShared}
            currentEmail={email}
            onShare={demo ? undefined : shareTrip}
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
