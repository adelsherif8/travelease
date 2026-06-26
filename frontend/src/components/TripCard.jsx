import { useNavigate } from 'react-router-dom';

function getStatusBadge(trip) {
  const { available_seats, total_seats, start_date } = trip;
  const daysUntil = Math.ceil((new Date(start_date) - new Date()) / 86400000);
  const pctLeft   = available_seats / total_seats;

  if (available_seats === 0)    return { label: 'Sold Out',      color: '#ef4444', bg: '#fef2f2', icon: 'fa-ban' };
  if (available_seats <= 3)     return { label: 'Last Seats',    color: '#ea580c', bg: '#fff7ed', icon: 'fa-fire' };
  if (pctLeft < 0.3)            return { label: 'Almost Full',   color: '#d97706', bg: '#fffbeb', icon: 'fa-bolt' };
  if (daysUntil <= 30)          return { label: 'Departing Soon',color: '#7c3aed', bg: '#f5f3ff', icon: 'fa-clock' };
  return null;
}

export default function TripCard({ trip }) {
  const navigate = useNavigate();
  const {
    trip_id, title, start_date, end_date,
    available_seats, total_seats, status,
    destination_name, city, country, image_url, price_per_person,
  } = trip;

  const nights  = Math.round((new Date(end_date) - new Date(start_date)) / 86400000);
  const pct     = ((total_seats - available_seats) / total_seats) * 100;
  const soldOut = available_seats === 0;
  const badge   = getStatusBadge(trip);
  const barColor = pct > 80 ? '#ef4444' : pct > 60 ? '#f59e0b' : '#2563eb';

  return (
    <div style={styles.card}>
      {/* Image */}
      <div style={styles.imgWrap}>
        <img
          src={image_url || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'}
          alt={title}
          style={{ ...styles.img, filter: soldOut ? 'brightness(.55)' : 'none' }}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'; }}
        />
        <div style={styles.gradient} />
        {soldOut && (
          <div style={styles.soldOutOverlay}>
            <i className="fa-solid fa-ban" style={{ fontSize: '1.5rem', marginBottom: '.3rem' }} />
            <span style={{ fontWeight: 700 }}>Sold Out</span>
          </div>
        )}
        {badge && !soldOut && (
          <span style={{ ...styles.badge, background: badge.color }}>
            <i className={`fa-solid ${badge.icon}`} style={{ marginRight: '.25rem', fontSize: '.65rem' }} />
            {badge.label}
          </span>
        )}
        {/* nights pill */}
        <span style={styles.nightsPill}>
          <i className="fa-solid fa-moon" style={{ marginRight: '.25rem', fontSize: '.65rem' }} />{nights}n
        </span>
      </div>

      {/* Body */}
      <div style={styles.body}>
        <p style={styles.dest}>
          <i className="fa-solid fa-location-dot" style={{ color: '#ef4444', marginRight: '.25rem', fontSize: '.72rem' }} />
          {destination_name} · {city}, {country}
        </p>
        <h3 style={styles.title}>{title}</h3>
        <p style={styles.dates}>
          <i className="fa-regular fa-calendar" style={{ marginRight: '.3rem' }} />
          {new Date(start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          {' '}–{' '}
          {new Date(end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </p>

        {/* Seats bar */}
        <div style={styles.seatsWrap}>
          <div style={styles.seatsBar}>
            <div style={{ width: `${pct}%`, height: '100%', background: barColor, borderRadius: 999, transition: 'width .3s' }} />
          </div>
          <p style={{ fontSize: '.75rem', color: '#64748b', margin: '.3rem 0 0', display: 'flex', alignItems: 'center', gap: '.3rem' }}>
            <i className="fa-solid fa-chair" style={{ fontSize: '.65rem' }} />
            <strong style={{ color: available_seats <= 3 ? '#ef4444' : 'inherit' }}>{available_seats}</strong> of {total_seats} seats left
          </p>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div>
            <span style={styles.from}>from</span>
            <span style={styles.price}>${Number(price_per_person).toLocaleString()}</span>
            <span style={styles.per}>/person</span>
          </div>
          <button
            style={{ ...styles.bookBtn, background: soldOut || status !== 'active' ? '#e2e8f0' : '#2563eb', color: soldOut || status !== 'active' ? '#94a3b8' : '#fff', cursor: soldOut || status !== 'active' ? 'not-allowed' : 'pointer' }}
            disabled={soldOut || status !== 'active'}
            onClick={() => navigate(`/trips/${trip_id}`)}>
            {soldOut ? 'Sold Out' : <><i className="fa-solid fa-arrow-right" style={{ marginRight: '.35rem' }} />Book Now</>}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card:          { background: 'var(--card-bg)', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 16px rgba(0,0,0,.08)', border: '1px solid var(--border)', height: '100%', transition: 'transform .2s, box-shadow .2s' },
  imgWrap:       { position: 'relative', height: 185, overflow: 'hidden', flexShrink: 0 },
  img:           { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .35s ease' },
  gradient:      { position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.55) 0%, transparent 55%)' },
  soldOutOverlay:{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff' },
  badge:         { position: 'absolute', top: 10, left: 10, color: '#fff', padding: '.22rem .6rem', borderRadius: 999, fontSize: '.72rem', fontWeight: 700, backdropFilter: 'blur(4px)' },
  nightsPill:    { position: 'absolute', bottom: 10, right: 10, background: 'rgba(0,0,0,.5)', backdropFilter: 'blur(4px)', color: '#fff', padding: '.2rem .55rem', borderRadius: 999, fontSize: '.72rem', fontWeight: 700 },
  body:          { padding: '1rem 1.1rem 1.1rem', display: 'flex', flexDirection: 'column', flex: 1 },
  dest:          { fontSize: '.75rem', color: '#64748b', marginBottom: '.3rem', display: 'flex', alignItems: 'center' },
  title:         { fontWeight: 800, fontSize: '1rem', marginBottom: '.4rem', lineHeight: 1.3 },
  dates:         { fontSize: '.8rem', color: '#475569', marginBottom: '.75rem', display: 'flex', alignItems: 'center' },
  seatsWrap:     { marginBottom: '1rem' },
  seatsBar:      { background: '#e2e8f0', borderRadius: 999, height: 6, overflow: 'hidden' },
  footer:        { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '.75rem', borderTop: '1px solid var(--border)' },
  from:          { fontSize: '.7rem', color: '#94a3b8', display: 'block' },
  price:         { fontSize: '1.2rem', fontWeight: 800, color: '#2563eb' },
  per:           { fontSize: '.7rem', color: '#94a3b8' },
  bookBtn:       { display: 'inline-flex', alignItems: 'center', border: 'none', borderRadius: 9, padding: '.42rem .9rem', fontSize: '.8rem', fontWeight: 700, transition: 'all .15s' },
};
