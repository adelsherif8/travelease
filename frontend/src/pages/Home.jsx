import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import TripCard from '../components/TripCard';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=1800',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1800',
  'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=1800',
];

const CATEGORIES = [
  { icon: 'fa-umbrella-beach', label: 'Beach',      bg: '#dbeafe', color: '#2563eb' },
  { icon: 'fa-mountain',       label: 'Adventure',  bg: '#dcfce7', color: '#16a34a' },
  { icon: 'fa-landmark',       label: 'Culture',    bg: '#fef9c3', color: '#d97706' },
  { icon: 'fa-city',           label: 'City Break', bg: '#fce7f3', color: '#db2777' },
  { icon: 'fa-leaf',           label: 'Nature',     bg: '#d1fae5', color: '#059669' },
  { icon: 'fa-gem',            label: 'Luxury',     bg: '#ede9fe', color: '#7c3aed' },
];

const WHY = [
  { icon: 'fa-shield-halved', title: 'Trusted & Secure',    desc: 'All bookings are protected with end-to-end encryption and a full money-back guarantee.' },
  { icon: 'fa-globe',         title: 'Global Destinations', desc: 'Choose from 50+ handpicked destinations across 6 continents with exclusive deals.' },
  { icon: 'fa-bullseye',      title: 'Tailored Experiences',desc: 'Every trip is curated by local experts to give you an authentic, unforgettable journey.' },
  { icon: 'fa-headset',       title: '24/7 Support',        desc: 'Our travel specialists are available around the clock to assist you anywhere in the world.' },
];

function StarRow({ rating }) {
  return (
    <span style={{ color: '#f59e0b' }}>
      {[1,2,3,4,5].map(i => (
        <i key={i} className={`fa-${i <= rating ? 'solid' : 'regular'} fa-star`} style={{ fontSize: '.85rem' }} />
      ))}
    </span>
  );
}

export default function Home() {
  const { user }                    = useAuth();
  const navigate                    = useNavigate();
  const [destinations, setDests]    = useState([]);
  const [trips,        setTrips]    = useState([]);
  const [reviews,      setReviews]  = useState([]);
  const [heroIdx,      setHeroIdx]  = useState(0);
  const [search,       setSearch]   = useState('');
  const [loading,      setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([api.get('/destinations'), api.get('/trips'), api.get('/reviews')])
      .then(([d, t, r]) => {
        setDests(d.data);
        setTrips(t.data.filter(x => x.status === 'active'));
        setReviews(r.data.slice(0, 6));
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setHeroIdx(i => (i + 1) % HERO_IMAGES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = e => {
    e.preventDefault();
    navigate(`/destinations${search ? `?q=${encodeURIComponent(search)}` : ''}`);
  };

  const popularDests  = destinations.slice(0, 6);
  const featuredTrips = trips.slice(0, 3);

  return (
    <div style={{ paddingTop: 0 }}>

      {/* ── HERO ── */}
      <section style={{ ...styles.hero, backgroundImage: `url(${HERO_IMAGES[heroIdx]})` }}>
        <div style={styles.heroOverlay} />
        <div style={styles.heroSlideIndicators}>
          {HERO_IMAGES.map((_, i) => (
            <button key={i} onClick={() => setHeroIdx(i)}
              style={{ ...styles.dot, opacity: i === heroIdx ? 1 : 0.4, width: i === heroIdx ? 24 : 8 }} />
          ))}
        </div>
        <div className="container" style={styles.heroContent}>
          <span style={styles.heroPill}>
            <i className="fa-solid fa-star" style={{ marginRight: '.4rem' }} />
            Trusted by 10,000+ travelers worldwide
          </span>
          <h1 style={styles.heroTitle}>
            Explore the World,<br />
            <span style={{ color: '#fbbf24' }}>Your Way</span>
          </h1>
          <p style={styles.heroSub}>
            Handcrafted travel experiences to the world's most breathtaking destinations.
            From hidden gems to iconic landmarks — we make every trip unforgettable.
          </p>

          <form onSubmit={handleSearch} style={styles.searchBox}>
            <div style={styles.searchInner}>
              <i className="fa-solid fa-magnifying-glass" style={styles.searchIcon} />
              <input
                type="text"
                placeholder="Where do you want to go?"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={styles.searchInput}
              />
              <button type="submit" className="btn btn-primary" style={{ borderRadius: '10px', padding: '.7rem 1.75rem', fontWeight: 700 }}>
                Search
              </button>
            </div>
            <div style={styles.searchTags}>
              {['Paris', 'Bali', 'Tokyo', 'Maldives', 'Safari'].map(tag => (
                <button key={tag} type="button" style={styles.searchTag}
                  onClick={() => { setSearch(tag); navigate(`/destinations?q=${tag}`); }}>
                  {tag}
                </button>
              ))}
            </div>
          </form>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section style={styles.statsBar}>
        <div className="container">
          <div style={styles.statsGrid} className="stats-grid-mobile">
            {[
              ['50+',  'Destinations',   'fa-compass'],
              ['200+', 'Trips/Year',     'fa-plane'],
              ['10K+', 'Happy Travelers','fa-users'],
              ['4.9',  'Avg. Rating',    'fa-star'],
              ['24/7', 'Support',        'fa-headset'],
            ].map(([num, label, icon]) => (
              <div key={label} style={styles.statItem}>
                <i className={`fa-solid ${icon}`} style={{ color: '#2563eb', marginBottom: '.3rem', fontSize: '1.1rem' }} />
                <span style={styles.statNum}>{num}</span>
                <span style={styles.statLabel}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section style={styles.section}>
        <div className="container">
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Browse by Style</h2>
              <p style={styles.sectionSub}>What kind of traveler are you?</p>
            </div>
          </div>
          <div style={styles.categoriesGrid} className="categories-grid-mobile">
            {CATEGORIES.map(c => (
              <button key={c.label} className="category-card" style={{ ...styles.categoryCard, background: c.bg }}
                onClick={() => navigate('/destinations')}>
                <div className="cat-icon-wrap" style={{ ...styles.categoryIconWrap, background: c.color + '20' }}>
                  <i className={`fa-solid ${c.icon}`} style={{ color: c.color, fontSize: '1.3rem' }} />
                </div>
                <span style={{ fontWeight: 700, fontSize: '.85rem', color: '#1e293b' }}>{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── POPULAR DESTINATIONS ── */}
      <section style={{ ...styles.section, background: 'var(--bg)' }}>
        <div className="container">
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Popular Destinations</h2>
              <p style={styles.sectionSub}>The world's most-loved travel spots, curated just for you</p>
            </div>
            <Link to="/destinations" style={styles.seeAll}>
              View all <i className="fa-solid fa-arrow-right" style={{ marginLeft: '.4rem' }} />
            </Link>
          </div>
          {loading ? <div className="loading-page"><div className="spinner" /></div> : (
            <div style={styles.destsGrid} className="dests-grid-mobile">
              {popularDests.map((d, i) => (
                <div key={d.destinationId} className="dest-card"
                  style={{ ...styles.destCard, gridColumn: i === 0 ? 'span 2' : 'span 1', gridRow: i === 0 ? 'span 2' : 'span 1' }}
                  onClick={() => navigate(`/destinations?id=${d.destinationId}`)}>
                  <img src={d.imageUrl} alt={d.name} className="dest-img" style={styles.destImg}
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'; }} />
                  <div style={styles.destOverlay}>
                    <p style={styles.destCountry}>
                      <i className="fa-solid fa-globe" style={{ marginRight: '.3rem' }} />{d.country}
                    </p>
                    <h3 style={styles.destName}>{d.name}</h3>
                    <p style={styles.destPrice}>
                      <i className="fa-solid fa-tag" style={{ marginRight: '.3rem' }} />
                      from ${Number(d.pricePerPerson).toLocaleString()}/person
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── FEATURED TRIPS ── */}
      <section style={styles.section}>
        <div className="container">
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Featured Trips</h2>
              <p style={styles.sectionSub}>Upcoming departures — secure your spot before they sell out</p>
            </div>
            <Link to="/destinations" style={styles.seeAll}>
              All trips <i className="fa-solid fa-arrow-right" style={{ marginLeft: '.4rem' }} />
            </Link>
          </div>
          {loading ? <div className="loading-page"><div className="spinner" /></div> : (
            <div className="grid-3">
              {featuredTrips.map(t => <TripCard key={t.trip_id} trip={t} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── WHY CHOOSE US ── */}
      <section style={{ ...styles.section, background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)' }}>
        <div className="container">
          <div style={{ ...styles.sectionHeader, justifyContent: 'center', textAlign: 'center', marginBottom: '3rem' }}>
            <div>
              <h2 style={{ ...styles.sectionTitle, color: '#fff' }}>Why Travelers Choose Us</h2>
              <p style={{ ...styles.sectionSub, color: 'rgba(255,255,255,.65)' }}>We go beyond booking — we create memories</p>
            </div>
          </div>
          <div style={styles.whyGrid}>
            {WHY.map(w => (
              <div key={w.title} style={styles.whyCard}>
                <div style={styles.whyIconWrap}>
                  <i className={`fa-solid ${w.icon}`} style={{ color: '#60a5fa', fontSize: '1.5rem' }} />
                </div>
                <h3 style={styles.whyTitle}>{w.title}</h3>
                <p style={styles.whyDesc}>{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      {reviews.length > 0 && (
        <section style={{ ...styles.section, background: '#f8fafc' }}>
          <div className="container">
            <div style={{ ...styles.sectionHeader, justifyContent: 'center', textAlign: 'center', marginBottom: '2.5rem' }}>
              <div>
                <h2 style={styles.sectionTitle}>What Our Travelers Say</h2>
                <p style={styles.sectionSub}>Real reviews from real adventurers</p>
              </div>
            </div>
            <div style={styles.reviewsGrid}>
              {reviews.map(r => (
                <div key={r.review_id} style={styles.reviewCard}>
                  <StarRow rating={r.rating} />
                  <p style={styles.reviewText}>"{r.comment || 'Amazing experience!'}"</p>
                  <div style={styles.reviewer}>
                    <div style={styles.reviewerAvatar}>{r.full_name?.charAt(0)}</div>
                    <div>
                      <p style={styles.reviewerName}>{r.full_name}</p>
                      <p style={styles.reviewerDest}>
                        <i className="fa-solid fa-location-dot" style={{ marginRight: '.3rem', color: '#ef4444' }} />
                        {r.destination_name}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA BANNER ── */}
      <section style={styles.ctaBanner}>
        <div style={styles.ctaOverlay} />
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <h2 style={styles.ctaTitle}>Your Next Adventure Starts Here</h2>
          <p style={styles.ctaSub}>Join thousands of happy travelers. Create a free account and unlock exclusive deals.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {user ? (
              <Link to="/destinations" className="btn btn-secondary btn-lg" style={{ fontWeight: 700 }}>
                <i className="fa-solid fa-plane" style={{ marginRight: '.5rem' }} />Browse Destinations
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-secondary btn-lg" style={{ fontWeight: 700 }}>
                  <i className="fa-solid fa-user-plus" style={{ marginRight: '.5rem' }} />Create Free Account
                </Link>
                <Link to="/destinations" className="btn btn-outline btn-lg" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.5)' }}>
                  <i className="fa-solid fa-compass" style={{ marginRight: '.5rem' }} />Explore First
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ── */}
      <section style={styles.newsletter}>
        <div className="container" style={{ maxWidth: 600, textAlign: 'center' }}>
          <div style={styles.newsletterIcon}>
            <i className="fa-solid fa-envelope" style={{ color: '#2563eb', fontSize: '1.5rem' }} />
          </div>
          <h3 style={{ fontWeight: 800, fontSize: '1.4rem', marginBottom: '.5rem' }}>Get Travel Inspiration</h3>
          <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Subscribe for exclusive deals, destination guides, and travel tips.</p>
          <form style={styles.newsletterForm} onSubmit={e => e.preventDefault()}>
            <input type="email" placeholder="Enter your email address" style={styles.newsletterInput} />
            <button type="submit" className="btn btn-primary" style={{ borderRadius: '10px', padding: '.7rem 1.5rem', fontWeight: 700 }}>
              <i className="fa-solid fa-paper-plane" style={{ marginRight: '.5rem' }} />Subscribe
            </button>
          </form>
          <p style={{ fontSize: '.78rem', color: '#94a3b8', marginTop: '.75rem' }}>
            <i className="fa-solid fa-shield-halved" style={{ marginRight: '.3rem' }} />No spam. Unsubscribe anytime.
          </p>
        </div>
      </section>

    </div>
  );
}

const styles = {
  hero: {
    minHeight: '100vh', backgroundSize: 'cover', backgroundPosition: 'center',
    display: 'flex', alignItems: 'center', position: 'relative',
    transition: 'background-image .8s ease',
  },
  heroOverlay:         { position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10,15,30,.85) 0%, rgba(30,58,95,.6) 60%, rgba(10,15,30,.4) 100%)' },
  heroSlideIndicators: { position: 'absolute', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '.4rem', zIndex: 2 },
  dot:         { height: 8, borderRadius: 9999, background: '#fff', border: 'none', cursor: 'pointer', transition: 'all .4s', padding: 0 },
  heroContent: { position: 'relative', zIndex: 1, color: '#fff', paddingTop: '5rem', paddingBottom: '4rem', maxWidth: 760 },
  heroPill:    { display: 'inline-flex', alignItems: 'center', gap: '.4rem', background: 'rgba(251,191,36,.15)', border: '1px solid rgba(251,191,36,.4)', color: '#fbbf24', borderRadius: 9999, padding: '.35rem 1rem', fontSize: '.8rem', fontWeight: 600, marginBottom: '1.5rem' },
  heroTitle:   { fontSize: 'clamp(2.2rem, 5.5vw, 4rem)', fontWeight: 900, lineHeight: 1.12, marginBottom: '1.25rem', letterSpacing: '-.02em' },
  heroSub:     { fontSize: '1.1rem', opacity: .85, marginBottom: '2.5rem', maxWidth: 560, lineHeight: 1.75 },
  searchBox:   { background: 'rgba(255,255,255,.1)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,.2)', borderRadius: 16, padding: '1.25rem' },
  searchInner: { display: 'flex', alignItems: 'center', gap: '.75rem', background: '#fff', borderRadius: 10, padding: '.5rem .5rem .5rem 1rem', marginBottom: '.75rem' },
  searchIcon:  { color: '#94a3b8', flexShrink: 0 },
  searchInput: { flex: 1, border: 'none', outline: 'none', fontSize: '1rem', background: 'transparent', color: '#1e293b' },
  searchTags:  { display: 'flex', gap: '.5rem', flexWrap: 'wrap' },
  searchTag:   { background: 'rgba(255,255,255,.15)', border: '1px solid rgba(255,255,255,.3)', color: '#fff', borderRadius: 9999, padding: '.25rem .75rem', fontSize: '.8rem', cursor: 'pointer', transition: 'background .2s' },

  statsBar:  { background: 'var(--card-bg)', borderBottom: '1px solid var(--border)', padding: '1.5rem 0' },
  statsGrid: { display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '1rem' },
  statItem:  { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.1rem' },
  statNum:   { fontSize: '1.5rem', fontWeight: 800, color: '#2563eb' },
  statLabel: { fontSize: '.78rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '.04em' },

  section:       { padding: '5rem 0' },
  sectionHeader: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' },
  sectionTitle:  { fontSize: '2rem', fontWeight: 800, marginBottom: '.35rem', letterSpacing: '-.02em' },
  sectionSub:    { color: '#64748b', fontSize: '1rem' },
  seeAll:        { color: '#2563eb', fontWeight: 600, fontSize: '.9rem', textDecoration: 'none', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' },

  categoriesGrid:   { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '1rem', gridTemplateRows: 'auto' },
  categoryCard:     { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.6rem', padding: '1.5rem .75rem 1.25rem', borderRadius: '16px', border: 'none', fontFamily: 'inherit' },
  categoryIconWrap: { width: 54, height: 54, borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' },

  destsGrid:    { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(2, 200px)', gap: '1rem' },
  destCard:     { borderRadius: '14px', overflow: 'hidden', position: 'relative' },
  destImg:      { objectFit: 'cover' },
  destOverlay:  { position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.7) 0%, transparent 50%)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '1.25rem', color: '#fff' },
  destCountry:  { fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.08em', opacity: .8, marginBottom: '.25rem', display: 'flex', alignItems: 'center' },
  destName:     { fontWeight: 800, fontSize: '1.15rem', marginBottom: '.25rem' },
  destPrice:    { fontSize: '.8rem', color: '#fbbf24', display: 'flex', alignItems: 'center' },

  whyGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))', gap: '1.5rem' },
  whyCard:    { background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: '16px', padding: '2rem 1.5rem' },
  whyIconWrap:{ width: 52, height: 52, background: 'rgba(96,165,250,.15)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' },
  whyTitle:   { fontWeight: 700, color: '#fff', fontSize: '1.1rem', marginBottom: '.6rem' },
  whyDesc:    { color: 'rgba(255,255,255,.65)', fontSize: '.9rem', lineHeight: 1.7 },

  reviewsGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: '1.25rem' },
  reviewCard:     { background: '#fff', borderRadius: '14px', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,.06)', border: '1px solid #f1f5f9' },
  reviewText:     { color: '#475569', lineHeight: 1.7, fontStyle: 'italic', margin: '.75rem 0 1.25rem', fontSize: '.95rem' },
  reviewer:       { display: 'flex', alignItems: 'center', gap: '.75rem' },
  reviewerAvatar: { width: 38, height: 38, background: '#6366f1', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 },
  reviewerName:   { fontWeight: 700, fontSize: '.875rem' },
  reviewerDest:   { fontSize: '.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center' },

  ctaBanner:  { position: 'relative', minHeight: 400, backgroundImage: "url('https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1600')", backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', alignItems: 'center', padding: '5rem 0' },
  ctaOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(37,99,235,.85), rgba(124,58,237,.8))' },
  ctaTitle:   { fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', fontWeight: 900, color: '#fff', marginBottom: '1rem', letterSpacing: '-.02em' },
  ctaSub:     { color: 'rgba(255,255,255,.85)', fontSize: '1.05rem', marginBottom: '2.5rem', maxWidth: 520, margin: '0 auto 2.5rem' },

  newsletter:     { background: 'var(--card-bg)', padding: '4rem 0', borderTop: '1px solid var(--border)' },
  newsletterIcon: { width: 60, height: 60, background: '#dbeafe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' },
  newsletterForm: { display: 'flex', gap: '.75rem', maxWidth: 480, margin: '0 auto', flexWrap: 'wrap' },
  newsletterInput:{ flex: 1, padding: '.7rem 1rem', border: '1.5px solid #e2e8f0', borderRadius: '10px', fontSize: '.95rem', outline: 'none', minWidth: '200px' },
};
