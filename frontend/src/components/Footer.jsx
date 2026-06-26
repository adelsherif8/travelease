import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div className="container">
        <div style={styles.grid}>
          <div>
            <div style={styles.logo}>
              <i className="fa-solid fa-plane" style={{ marginRight: '.5rem' }} />
              TravelEase
            </div>
            <p style={styles.tagline}>Your dream trip, perfectly planned.</p>
            <div style={{ display: 'flex', gap: '.75rem', marginTop: '1rem' }}>
              {[['fa-facebook', '#1877f2'], ['fa-instagram', '#e1306c'], ['fa-twitter', '#1da1f2'], ['fa-youtube', '#ff0000']].map(([icon, color]) => (
                <a key={icon} href="#" style={{ ...styles.social, background: color + '22' }}>
                  <i className={`fa-brands ${icon}`} style={{ color }} />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 style={styles.heading}>Explore</h4>
            <Link to="/destinations" style={styles.link}>
              <i className="fa-solid fa-compass" style={{ marginRight: '.4rem' }} />Destinations
            </Link>
            <Link to="/my-bookings" style={styles.link}>
              <i className="fa-solid fa-suitcase" style={{ marginRight: '.4rem' }} />My Bookings
            </Link>
          </div>
          <div>
            <h4 style={styles.heading}>Account</h4>
            <Link to="/login"    style={styles.link}>
              <i className="fa-solid fa-right-to-bracket" style={{ marginRight: '.4rem' }} />Login
            </Link>
            <Link to="/register" style={styles.link}>
              <i className="fa-solid fa-user-plus" style={{ marginRight: '.4rem' }} />Sign Up
            </Link>
            <Link to="/profile"  style={styles.link}>
              <i className="fa-solid fa-circle-user" style={{ marginRight: '.4rem' }} />Profile
            </Link>
          </div>
          <div>
            <h4 style={styles.heading}>Contact</h4>
            <p style={styles.link}>
              <i className="fa-solid fa-envelope" style={{ marginRight: '.4rem' }} />info@travelease.com
            </p>
            <p style={styles.link}>
              <i className="fa-solid fa-phone" style={{ marginRight: '.4rem' }} />+1-800-TRAVEL-1
            </p>
            <p style={styles.link}>
              <i className="fa-solid fa-location-dot" style={{ marginRight: '.4rem' }} />New York, NY
            </p>
          </div>
        </div>
        <div style={styles.bottom}>
          <p>
            <i className="fa-regular fa-copyright" style={{ marginRight: '.3rem' }} />
            {new Date().getFullYear()} TravelEase. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer:  { background: '#0f172a', color: '#94a3b8', marginTop: '4rem', paddingTop: '3rem' },
  grid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: '2rem', paddingBottom: '2rem' },
  logo:    { fontSize: '1.3rem', fontWeight: 800, color: '#fff', marginBottom: '.5rem', display: 'flex', alignItems: 'center' },
  tagline: { fontSize: '.85rem', lineHeight: 1.6 },
  heading: { color: '#fff', fontWeight: 600, marginBottom: '.75rem', fontSize: '.9rem' },
  link:    { display: 'flex', alignItems: 'center', fontSize: '.85rem', marginBottom: '.5rem', color: '#94a3b8', transition: 'color .2s', cursor: 'pointer', textDecoration: 'none' },
  social:  { width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.9rem', transition: 'transform .2s', cursor: 'pointer', textDecoration: 'none' },
  bottom:  { borderTop: '1px solid #1e293b', paddingTop: '1.25rem', paddingBottom: '1.25rem', textAlign: 'center', fontSize: '.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center' },
};
