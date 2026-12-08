import { money, totals } from '../lib/budget';

export default function TripCard({ trip, active, onSelect }) {
  const { spent, remaining, percent } = totals(trip);

  return (
    <button
      type="button"
      aria-pressed={active}
      className={`trip-card ${active ? 'selected' : ''}`}
      onClick={() => onSelect(trip.id)}
    >
      <span className="trip-destination">{trip.destination}</span>
      <strong className="trip-name">{trip.name}</strong>
      <small>{trip.start} — {trip.end}</small>
      <span className="progress" aria-hidden="true">
        <span className={remaining < 0 ? 'over' : ''} style={{ width: `${Math.min(100, percent)}%` }} />
      </span>
      <span className="split">
        <span>{money(spent, trip.currency)} spent</span>
        <span>{percent}%</span>
      </span>
      <small>{money(trip.budget, trip.currency)} budget</small>
    </button>
  );
}
