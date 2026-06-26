import { Link, useLocation } from 'react-router-dom';

const LABELS = {
  '':             'Home',
  destinations:   'Destinations',
  trips:          'Trip Details',
  'my-bookings':  'My Bookings',
  profile:        'Profile',
  admin:          'Admin Dashboard',
  login:          'Login',
  register:       'Register',
  booking:        'Booking',
};

export default function Breadcrumbs({ extra, light }) {
  const { pathname } = useLocation();
  const parts = pathname.split('/').filter(Boolean);

  const crumbs = [{ label: 'Home', to: '/' }];
  parts.forEach((p, i) => {
    crumbs.push({
      label: LABELS[p] || extra || p,
      to: '/' + parts.slice(0, i + 1).join('/'),
    });
  });

  if (crumbs.length < 2) return null;

  return (
    <nav style={{ display: 'flex', alignItems: 'center', gap: '.4rem', fontSize: '.82rem', marginBottom: '1.25rem', flexWrap: 'wrap' }} aria-label="breadcrumb">
      {crumbs.map((c, i) => (
        <span key={c.to} style={{ display: 'flex', alignItems: 'center', gap: '.4rem' }}>
          {i > 0 && <i className="fa-solid fa-chevron-right" style={{ fontSize: '.6rem', color: light ? 'rgba(255,255,255,.4)' : '#94a3b8' }} />}
          {i < crumbs.length - 1 ? (
            <Link to={c.to} style={{ color: light ? 'rgba(255,255,255,.75)' : '#2563eb', textDecoration: 'none', fontWeight: 500 }}>{c.label}</Link>
          ) : (
            <span style={{ color: light ? 'rgba(255,255,255,.55)' : '#64748b' }}>{c.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
