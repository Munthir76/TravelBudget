import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="container home">
      <section className="hero">
        <div>
          <span className="eyebrow">YOUR NEXT ADVENTURE STARTS HERE</span>
          <h1>Plan the trip.<br />Not the stress.</h1>
          <p>
            Set a travel budget, track every expense and convert currencies before you spend. One simple place for your
            next adventure.
          </p>
          <div className="actions">
            <Link className="btn" to={user ? '/dashboard' : '/register'}>
              Plan my trip <span aria-hidden="true">→</span>
            </Link>
            <Link className="btn outline" to="/demo">Explore demo</Link>
          </div>
        </div>

        <div className="hero-preview" aria-label="Example trip budget">
          <div className="preview-top">
            <span className="eyebrow">EXAMPLE TRIP</span>
            <span className="pill">On track</span>
          </div>
          <h2>Weekend in Dubai</h2>
          <p className="muted">Travel budget</p>
          <div className="big-number">SAR 5,000</div>
          <div className="progress">
            <span style={{ width: '38%' }} />
          </div>
          <div className="split">
            <span>Spent<br /><strong>SAR 1,900</strong></span>
            <span>Remaining<br /><strong>SAR 3,100</strong></span>
          </div>
          <div className="preview-line">Accommodation <strong>SAR 1,200</strong></div>
          <div className="preview-line">Food & transport <strong>SAR 700</strong></div>
        </div>
      </section>

      <section className="features">
        <div className="section-heading">
          <span className="eyebrow">BUILT FOR EVERY TRAVELER</span>
          <h2>Everything you need to stay on budget.</h2>
        </div>
        <div className="feature-grid">
          {[
            ['01', 'Plan a trip', 'Choose a destination, travel dates and a budget.'],
            ['02', 'Track spending', 'Record expenses and see your remaining balance.'],
            ['03', 'Convert currency', 'Check daily exchange rates before spending abroad.'],
          ].map(([n, t, d]) => (
            <article className="panel" key={n}>
              <span className="feature-number">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
