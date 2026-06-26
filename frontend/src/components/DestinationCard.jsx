import { Link } from 'react-router-dom';

export default function DestinationCard({ destination, avgRating, reviewCount }) {
  const { destinationId, name, country, city, imageUrl, pricePerPerson, description } = destination;

  return (
    <div style={styles.card} className="dest-card">
      <div style={styles.imgWrap}>
        <img
          src={imageUrl || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'}
          alt={name}
          className="dest-card-img"
          style={styles.img}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'; }}
        />
        {/* gradient overlay */}
        <div style={styles.gradient} />
        <span style={styles.countryBadge}>
          <i className="fa-solid fa-globe" style={{ marginRight: '.25rem', fontSize: '.65rem' }} />{country}
        </span>
        {avgRating && (
          <span style={styles.ratingBadge}>
            <i className="fa-solid fa-star" style={{ color: '#fbbf24', marginRight: '.2rem', fontSize: '.65rem' }} />
            {avgRating}
          </span>
        )}
        <div style={styles.imgBottom}>
          <h3 style={styles.imgTitle}>{name}</h3>
          <p style={styles.imgCity}>
            <i className="fa-solid fa-location-dot" style={{ marginRight: '.25rem', color: '#f87171' }} />
            {city}, {country}
          </p>
        </div>
      </div>

      <div style={styles.body}>
        {reviewCount > 0 && (
          <p style={styles.reviews}>
            <i className="fa-regular fa-star" style={{ marginRight: '.3rem', color: '#fbbf24' }} />
            {avgRating} · {reviewCount} review{reviewCount !== 1 ? 's' : ''}
          </p>
        )}
        <p style={styles.desc}>{description?.slice(0, 85)}…</p>
        <div style={styles.footer}>
          <div>
            <span style={styles.from}>from</span>
            <span style={styles.price}>${Number(pricePerPerson).toLocaleString()}</span>
            <span style={styles.per}>/person</span>
          </div>
          <Link to={`/destinations?id=${destinationId}`} style={styles.btn}>
            <i className="fa-solid fa-plane" style={{ marginRight: '.35rem' }} />View Trips
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card:        { background: 'var(--card-bg)', borderRadius: 18, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 20px rgba(0,0,0,.08)', border: '1px solid var(--border)', transition: 'transform .25s, box-shadow .25s', height: '100%' },
  imgWrap:     { position: 'relative', height: 220, overflow: 'hidden', flexShrink: 0 },
  img:         { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .4s ease' },
  gradient:    { position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.7) 0%, rgba(0,0,0,.1) 55%, transparent 100%)' },
  countryBadge:{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,.45)', color: '#fff', backdropFilter: 'blur(6px)', padding: '.2rem .6rem', borderRadius: 999, fontSize: '.72rem', fontWeight: 600 },
  ratingBadge: { position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,.45)', color: '#fff', backdropFilter: 'blur(6px)', padding: '.2rem .55rem', borderRadius: 999, fontSize: '.72rem', fontWeight: 700, display: 'flex', alignItems: 'center' },
  imgBottom:   { position: 'absolute', bottom: 0, left: 0, right: 0, padding: '.9rem 1.1rem .85rem' },
  imgTitle:    { color: '#fff', fontWeight: 800, fontSize: '1.05rem', margin: 0, textShadow: '0 1px 3px rgba(0,0,0,.4)' },
  imgCity:     { color: 'rgba(255,255,255,.8)', fontSize: '.78rem', margin: '.15rem 0 0', display: 'flex', alignItems: 'center' },
  body:        { padding: '1rem 1.1rem 1.1rem', display: 'flex', flexDirection: 'column', flex: 1 },
  reviews:     { fontSize: '.78rem', color: '#f59e0b', fontWeight: 600, marginBottom: '.5rem' },
  desc:        { fontSize: '.85rem', color: '#64748b', lineHeight: 1.65, flex: 1, marginBottom: '1rem' },
  footer:      { display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '.75rem', borderTop: '1px solid var(--border)' },
  from:        { fontSize: '.7rem', color: '#94a3b8', display: 'block' },
  price:       { fontSize: '1.25rem', fontWeight: 800, color: '#2563eb' },
  per:         { fontSize: '.7rem', color: '#94a3b8' },
  btn:         { display: 'inline-flex', alignItems: 'center', background: '#2563eb', color: '#fff', borderRadius: 9, padding: '.42rem .9rem', fontSize: '.8rem', fontWeight: 700, textDecoration: 'none', transition: 'background .15s' },
};
