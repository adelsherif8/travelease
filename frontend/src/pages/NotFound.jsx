import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.iconWrap}>
          <i className="fa-solid fa-map-location-dot" style={{ fontSize: '3rem', color: '#2563eb' }} />
        </div>
        <h1 style={styles.code}>404</h1>
        <h2 style={styles.title}>Page Not Found</h2>
        <p style={styles.sub}>Looks like this destination doesn't exist on our map. Let's get you back on track.</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            <i className="fa-solid fa-house" style={{ marginRight: '.5rem' }} />
            Go Home
          </Link>
          <Link to="/destinations" className="btn btn-outline">
            <i className="fa-solid fa-compass" style={{ marginRight: '.5rem' }} />
            Explore Destinations
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:    { minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' },
  card:    { textAlign: 'center', maxWidth: 480 },
  iconWrap:{ width: 80, height: 80, background: '#dbeafe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' },
  code:    { fontSize: '6rem', fontWeight: 900, color: '#e2e8f0', lineHeight: 1, marginBottom: '.5rem' },
  title:   { fontSize: '1.75rem', fontWeight: 800, marginBottom: '.75rem' },
  sub:     { color: '#64748b', marginBottom: '2rem', lineHeight: 1.7 },
};
