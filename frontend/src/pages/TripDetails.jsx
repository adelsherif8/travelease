import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';

function StarRow({ rating, showEmpty = true }) {
  return (
    <span>
      {[1,2,3,4,5].map(i => (
        <i key={i}
          className={`fa-${i <= rating ? 'solid' : (showEmpty ? 'regular' : 'solid')} fa-star`}
          style={{ color: i <= rating ? '#f59e0b' : '#d1d5db', marginRight: '.1rem', fontSize: '.85rem' }} />
      ))}
    </span>
  );
}

export default function TripDetails() {
  const { id }                        = useParams();
  const { user }                      = useAuth();
  const navigate                      = useNavigate();
  const [trip,     setTrip]           = useState(null);
  const [reviews,  setReviews]        = useState([]);
  const [hotels,   setHotels]         = useState([]);
  const [guides,   setGuides]         = useState([]);
  const [loading,  setLoading]        = useState(true);
  const [travelers, setTravelers] = useState(1);
  const [reviewForm, setReviewForm]   = useState({ rating: 5, comment: '' });
  const [revMsg,   setRevMsg]         = useState({ type: '', text: '' });

  useEffect(() => {
    Promise.all([api.get(`/trips/${id}`)]).then(async ([tripRes]) => {
      const t = tripRes.data;
      setTrip(t);
      const [revRes, hotRes, guiRes] = await Promise.all([
        api.get(`/reviews/destination/${t.destination_id}`),
        api.get(`/hotels/destination/${t.destination_id}`),
        api.get(`/guides/destination/${t.destination_id}`),
      ]);
      setReviews(revRes.data);
      setHotels(hotRes.data);
      setGuides(guiRes.data);
    }).catch(() => navigate('/destinations'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = () => {
    if (!user) { navigate('/login'); return; }
    navigate('/payment', {
      state: { trip_id: id, travelers, trip, total },
    });
  };

  const handleReview = async e => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setRevMsg({ type: '', text: '' });
    try {
      const r = await api.post('/reviews', { destination_id: trip.destination_id, ...reviewForm });
      setReviews(prev => [r.data, ...prev]);
      setReviewForm({ rating: 5, comment: '' });
      setRevMsg({ type: 'success', text: 'Review posted!' });
    } catch (err) {
      setRevMsg({ type: 'error', text: err.response?.data?.message || 'Could not post review.' });
    }
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;
  if (!trip)   return null;

  const nights    = Math.round((new Date(trip.end_date) - new Date(trip.start_date)) / 86400000);
  const total     = Number(trip.price_per_person) * travelers;
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container">
        <Breadcrumbs />

        {/* Hero image */}
        <div style={{ ...styles.hero, backgroundImage: `url(${trip.image_url || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600'})` }}>
          <div style={styles.heroOverlay}>
            <span style={styles.pill}>
              <i className="fa-solid fa-location-dot" style={{ marginRight: '.35rem', color: '#ef4444' }} />
              {trip.destination_name} · {trip.city}, {trip.country}
            </span>
            <h1 style={styles.heroTitle}>{trip.title}</h1>
            {avgRating && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', color: '#fbbf24' }}>
                <StarRow rating={Math.round(avgRating)} showEmpty={false} />
                <span style={{ fontWeight: 700 }}>{avgRating}</span>
                <span style={{ opacity: .8, fontSize: '.9rem' }}>({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
              </div>
            )}
          </div>
        </div>

        <div style={styles.layout}>
          {/* Left column */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Info cards */}
            <div style={styles.infoGrid}>
              {[
                ['fa-plane-departure', '#2563eb', 'Departure',  new Date(trip.start_date).toLocaleDateString('en-US', { weekday:'short', month:'long', day:'numeric', year:'numeric' })],
                ['fa-plane-arrival',   '#059669', 'Return',     new Date(trip.end_date).toLocaleDateString('en-US', { weekday:'short', month:'long', day:'numeric', year:'numeric' })],
                ['fa-moon',            '#7c3aed', 'Duration',   `${nights} nights`],
                ['fa-chair',           '#d97706', 'Seats Left', `${trip.available_seats} / ${trip.total_seats}`],
              ].map(([icon, color, label, val]) => (
                <div key={label} style={styles.infoCard}>
                  <div style={{ ...styles.infoCardIcon, background: color + '18' }}>
                    <i className={`fa-solid ${icon}`} style={{ color, fontSize: '1.1rem' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</p>
                    <p style={{ fontWeight: 600, fontSize: '.9rem' }}>{val}</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={styles.section}>
              <h2 style={styles.h2}>
                <i className="fa-solid fa-circle-info" style={{ marginRight: '.5rem', color: '#2563eb' }} />
                About This Destination
              </h2>
              <p style={{ lineHeight: 1.8, color: '#475569' }}>{trip.description}</p>
            </div>

            {/* Hotels */}
            {hotels.length > 0 && (
              <div style={styles.section}>
                <h2 style={styles.h2}>
                  <i className="fa-solid fa-hotel" style={{ marginRight: '.5rem', color: '#0891b2' }} />
                  Recommended Hotels
                </h2>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {hotels.map(h => (
                    <div key={h.hotel_id} style={styles.hotelCard}>
                      <div style={styles.hotelIcon}>
                        <i className="fa-solid fa-hotel" style={{ color: '#0891b2' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 700 }}>{h.name}</p>
                        <p style={{ fontSize: '.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '.3rem', marginTop: '.2rem' }}>
                          <i className="fa-solid fa-location-dot" style={{ color: '#ef4444' }} />
                          {h.address}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <StarRow rating={Math.round(h.rating)} showEmpty={false} />
                        <p style={{ fontSize: '.85rem', fontWeight: 700, color: '#2563eb', marginTop: '.3rem' }}>
                          ${Number(h.pricePerNight || h.price_per_night || 0).toLocaleString()}
                          <span style={{ fontWeight: 400, color: '#94a3b8', fontSize: '.78rem' }}>/night</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Guides */}
            {guides.length > 0 && (
              <div style={styles.section}>
                <h2 style={styles.h2}>
                  <i className="fa-solid fa-person-hiking" style={{ marginRight: '.5rem', color: '#16a34a' }} />
                  Your Tour Guides
                </h2>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {guides.map(g => (
                    <div key={g.guide_id} style={styles.hotelCard}>
                      <div style={styles.guideAvatar}>{g.full_name?.charAt(0)}</div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 700 }}>{g.full_name}</p>
                        <p style={{ fontSize: '.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '.4rem', marginTop: '.2rem' }}>
                          <i className="fa-solid fa-language" style={{ color: '#7c3aed' }} />
                          {g.languages}
                        </p>
                        <p style={{ fontSize: '.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '.4rem', marginTop: '.2rem' }}>
                          <i className="fa-solid fa-briefcase" style={{ color: '#d97706' }} />
                          {g.experience_years} years experience
                        </p>
                        <p style={{ fontSize: '.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '.4rem', marginTop: '.2rem' }}>
                          <i className="fa-regular fa-envelope" style={{ color: '#0891b2' }} />
                          {g.contact_email}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div style={styles.section}>
              <h2 style={styles.h2}>
                <i className="fa-solid fa-comments" style={{ marginRight: '.5rem', color: '#f59e0b' }} />
                Reviews ({reviews.length})
              </h2>
              {user && (
                <form onSubmit={handleReview} style={styles.reviewForm}>
                  <h3 style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <i className="fa-solid fa-pen" style={{ color: '#2563eb' }} />Share Your Experience
                  </h3>
                  {revMsg.text && (
                    <div className={`alert alert-${revMsg.type === 'error' ? 'error' : 'success'}`}>
                      <i className={`fa-solid ${revMsg.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`} style={{ marginRight: '.5rem' }} />
                      {revMsg.text}
                    </div>
                  )}
                  <div className="form-group">
                    <label><i className="fa-solid fa-star" style={{ marginRight: '.4rem', color: '#f59e0b' }} />Rating</label>
                    <select className="form-control" value={reviewForm.rating}
                      onChange={e => setReviewForm(f => ({ ...f, rating: e.target.value }))}>
                      {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Star{n !== 1 ? 's' : ''}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label><i className="fa-regular fa-comment" style={{ marginRight: '.4rem' }} />Comment</label>
                    <textarea className="form-control" rows={3} placeholder="Tell us about your trip…"
                      value={reviewForm.comment}
                      onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    <i className="fa-solid fa-paper-plane" style={{ marginRight: '.5rem' }} />Post Review
                  </button>
                </form>
              )}
              <div style={{ marginTop: '1.5rem', display: 'grid', gap: '1rem' }}>
                {reviews.map(r => (
                  <div key={r.review_id} style={styles.reviewCard}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.5rem', flexWrap: 'wrap', gap: '.5rem' }}>
                      <div style={styles.reviewer}>
                        <div style={styles.revAvatar}>{r.full_name?.charAt(0)}</div>
                        <span style={{ fontWeight: 600 }}>{r.full_name}</span>
                      </div>
                      <StarRow rating={r.rating} />
                    </div>
                    <p style={{ color: '#475569', fontSize: '.9rem', lineHeight: 1.6 }}>{r.comment}</p>
                    <p style={{ fontSize: '.75rem', color: '#94a3b8', marginTop: '.5rem', display: 'flex', alignItems: 'center', gap: '.3rem' }}>
                      <i className="fa-regular fa-clock" />
                      {new Date(r.created_at).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}
                    </p>
                  </div>
                ))}
                {reviews.length === 0 && (
                  <p style={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <i className="fa-regular fa-comment-dots" />No reviews yet. Be the first!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Booking sidebar */}
          <div style={styles.sidebar}>
            <div style={styles.sidebarCard}>
                <div style={styles.priceHeader}>
                  <div>
                    <p style={styles.priceLabel}>
                      <i className="fa-solid fa-tag" style={{ marginRight: '.3rem' }} />Price per person
                    </p>
                    <p style={styles.price}>${Number(trip.price_per_person).toLocaleString()}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={styles.priceLabel}>
                      <i className="fa-solid fa-moon" style={{ marginRight: '.3rem' }} />Duration
                    </p>
                    <p style={{ fontWeight: 700 }}>{nights} nights</p>
                  </div>
                </div>

                <div style={styles.dateRow}>
                  <div style={styles.dateBox}>
                    <p style={styles.priceLabel}>Departure</p>
                    <p style={{ fontWeight: 600, fontSize: '.9rem' }}>
                      {new Date(trip.start_date).toLocaleDateString('en-US', { month:'short', day:'numeric' })}
                    </p>
                  </div>
                  <i className="fa-solid fa-arrow-right" style={{ color: '#94a3b8' }} />
                  <div style={styles.dateBox}>
                    <p style={styles.priceLabel}>Return</p>
                    <p style={{ fontWeight: 600, fontSize: '.9rem' }}>
                      {new Date(trip.end_date).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                    </p>
                  </div>
                </div>

                <hr style={{ margin: '1.25rem 0', borderColor: 'var(--border)' }} />

                <div className="form-group">
                  <label>
                    <i className="fa-solid fa-users" style={{ marginRight: '.4rem' }} />Number of Travelers
                  </label>
                  <select className="form-control" value={travelers}
                    onChange={e => setTravelers(Number(e.target.value))}
                    disabled={trip.available_seats === 0}>
                    {Array.from({ length: Math.min(trip.available_seats, 10) }, (_, i) => i + 1)
                      .map(n => <option key={n} value={n}>{n} Traveler{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>

                <div style={styles.breakdown}>
                  <div style={styles.breakdownRow}>
                    <span style={{ color: '#64748b' }}>
                      ${Number(trip.price_per_person).toLocaleString()} × {travelers} traveler{travelers > 1 ? 's' : ''}
                    </span>
                    <span>${(Number(trip.price_per_person) * travelers).toLocaleString()}</span>
                  </div>
                  <div style={styles.breakdownRow}>
                    <span style={{ color: '#64748b' }}>Taxes & fees</span>
                    <span style={{ color: '#10b981' }}>Included</span>
                  </div>
                  <hr style={{ margin: '.75rem 0', borderColor: 'var(--border)' }} />
                  <div style={{ ...styles.breakdownRow, fontWeight: 800, fontSize: '1.1rem' }}>
                    <span>Total</span>
                    <span style={{ color: '#2563eb' }}>${total.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  className="btn btn-primary w-full btn-lg"
                  style={{ marginTop: '1rem' }}
                  disabled={trip.available_seats === 0 || trip.status !== 'active'}
                  onClick={handleBook}
                >
                  {trip.available_seats === 0
                    ? <><i className="fa-solid fa-ban" style={{ marginRight: '.5rem' }} />Sold Out</>
                    : <><i className="fa-solid fa-credit-card" style={{ marginRight: '.5rem' }} />Continue to Payment — ${total.toLocaleString()}</>
                  }
                </button>

                {!user && (
                  <p style={{ textAlign: 'center', fontSize: '.8rem', color: '#94a3b8', marginTop: '.75rem' }}>
                    <span style={{ color: '#2563eb', cursor: 'pointer' }} onClick={() => navigate('/login')}>Sign in</span> to book this trip
                  </p>
                )}

                <div style={styles.seatsBadge}>
                  <i className={`fa-solid ${trip.available_seats < 5 ? 'fa-fire' : 'fa-chair'}`}
                    style={{ marginRight: '.4rem', color: trip.available_seats < 5 && trip.available_seats > 0 ? '#ef4444' : '#64748b' }} />
                  <span style={{ color: trip.available_seats < 5 ? '#ef4444' : '#64748b', fontSize: '.8rem' }}>
                    {trip.available_seats} seat{trip.available_seats !== 1 ? 's' : ''} left
                  </span>
                </div>

                <div style={styles.features}>
                  {[
                    ['fa-circle-check', '#10b981', 'Free cancellation'],
                    ['fa-circle-check', '#10b981', 'Instant confirmation'],
                    ['fa-lock',         '#64748b', 'Secure payment'],
                  ].map(([icon, color, label]) => (
                    <p key={label} style={{ fontSize: '.8rem', color, display: 'flex', gap: '.5rem', alignItems: 'center' }}>
                      <i className={`fa-solid ${icon}`} style={{ color }} /> {label}
                    </p>
                  ))}
                </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  hero:        { height: '400px', backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '16px', overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'flex-end', marginBottom: '2.5rem' },
  heroOverlay: { background: 'linear-gradient(to top, rgba(0,0,0,.8), transparent)', width: '100%', padding: '2rem', color: '#fff' },
  pill:        { display: 'inline-flex', alignItems: 'center', background: 'rgba(255,255,255,.2)', padding: '.2rem .8rem', borderRadius: '9999px', fontSize: '.8rem', marginBottom: '.5rem' },
  heroTitle:   { fontSize: '2rem', fontWeight: 900, marginBottom: '.5rem' },
  layout:      { display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' },
  infoGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: '1rem', marginBottom: '2rem' },
  infoCard:    { background: 'var(--card-bg)', borderRadius: '12px', padding: '1rem', display: 'flex', gap: '.75rem', alignItems: 'center', border: '1px solid var(--border)' },
  infoCardIcon:{ width: 44, height: 44, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  section:     { marginBottom: '2.5rem' },
  h2:          { fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '.5rem', borderBottom: '2px solid var(--border)', display: 'flex', alignItems: 'center' },
  hotelCard:   { display: 'flex', gap: '1rem', alignItems: 'center', background: 'var(--card-bg)', borderRadius: '10px', padding: '1rem', border: '1px solid var(--border)' },
  hotelIcon:   { width: 40, height: 40, background: '#e0f2fe', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  guideAvatar: { width: 44, height: 44, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 },
  reviewForm:  { background: 'var(--card-bg)', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid var(--border)' },
  reviewCard:  { background: 'var(--card-bg)', borderRadius: '10px', padding: '1rem', border: '1px solid var(--border)' },
  reviewer:    { display: 'flex', alignItems: 'center', gap: '.5rem' },
  revAvatar:   { width: 32, height: 32, background: '#6366f1', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '.85rem' },
  sidebar:     { width: '340px', flexShrink: 0, position: 'sticky', top: '80px' },
  sidebarCard: { background: 'var(--card-bg)', borderRadius: '16px', padding: '1.75rem', boxShadow: '0 8px 30px rgba(0,0,0,.12)', border: '1px solid var(--border)' },
  priceHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' },
  priceLabel:  { fontSize: '.78rem', color: '#94a3b8', marginBottom: '.2rem', textTransform: 'uppercase', letterSpacing: '.04em', display: 'flex', alignItems: 'center' },
  price:       { fontSize: '1.75rem', fontWeight: 900, color: '#2563eb' },
  dateRow:     { display: 'flex', alignItems: 'center', gap: '.75rem', background: '#f8fafc', borderRadius: '10px', padding: '.75rem 1rem' },
  dateBox:     { flex: 1 },
  breakdown:   { background: '#f8fafc', borderRadius: '10px', padding: '1rem', marginTop: '.5rem' },
  breakdownRow:{ display: 'flex', justifyContent: 'space-between', fontSize: '.875rem', marginBottom: '.4rem' },
  seatsBadge:  { textAlign: 'center', marginTop: '.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  features:    { marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '.4rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' },
};
