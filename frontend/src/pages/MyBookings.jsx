import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';

const statusBadge = s => {
  if (s === 'confirmed') return 'badge-success';
  if (s === 'cancelled') return 'badge-danger';
  return 'badge-warning';
};

const statusIcon = s => {
  if (s === 'confirmed') return 'fa-circle-check';
  if (s === 'cancelled') return 'fa-circle-xmark';
  return 'fa-clock';
};

const statusColor = s => {
  if (s === 'confirmed') return '#10b981';
  if (s === 'cancelled') return '#ef4444';
  return '#f59e0b';
};

const CANCEL_REASONS = [
  { value: 'change_of_plans',   label: 'Change of plans' },
  { value: 'found_better_deal', label: 'Found a better deal' },
  { value: 'health_emergency',  label: 'Health emergency' },
  { value: 'work_conflict',     label: 'Work conflict' },
  { value: 'financial_reasons', label: 'Financial reasons' },
  { value: 'other',             label: 'Other' },
];

export default function MyBookings() {
  const [bookings,     setBookings]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [canceling,    setCanceling]    = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [view,         setView]         = useState('cards');
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    api.get('/bookings/my').then(r => setBookings(r.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCancelModal = booking => {
    setCancelTarget(booking);
    setCancelReason('');
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCanceling(cancelTarget.booking_id);
    try {
      await api.patch(`/bookings/${cancelTarget.booking_id}/cancel`, { reason: cancelReason });
      setCancelTarget(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
    } finally {
      setCanceling(null);
    }
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  const active    = bookings.filter(b => b.status !== 'cancelled').length;
  const cancelled = bookings.filter(b => b.status === 'cancelled').length;
  const totalSpent = bookings.filter(b => b.status === 'confirmed').reduce((s, b) => s + Number(b.total_price), 0);

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Hero */}
      <div className="page-hero" style={{ paddingTop: '7rem' }}>
        <div className="container">
          <Breadcrumbs light />
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1><i className="fa-solid fa-suitcase" style={{ marginRight: '.6rem', opacity: .9 }} />My Bookings</h1>
              <p>Track and manage all your travel bookings</p>
            </div>
            {bookings.length > 0 && (
              <div style={{ display: 'flex', gap: '.5rem' }}>
                <button
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem', padding: '.4rem .9rem', borderRadius: 9, border: '1px solid rgba(255,255,255,.3)', fontSize: '.82rem', fontWeight: 600, cursor: 'pointer', background: view === 'cards' ? 'rgba(255,255,255,.2)' : 'transparent', color: '#fff', backdropFilter: 'blur(4px)', transition: 'all .15s' }}
                  onClick={() => setView('cards')}>
                  <i className="fa-solid fa-grip" />Cards
                </button>
                <button
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem', padding: '.4rem .9rem', borderRadius: 9, border: '1px solid rgba(255,255,255,.3)', fontSize: '.82rem', fontWeight: 600, cursor: 'pointer', background: view === 'timeline' ? 'rgba(255,255,255,.2)' : 'transparent', color: '#fff', backdropFilter: 'blur(4px)', transition: 'all .15s' }}
                  onClick={() => setView('timeline')}>
                  <i className="fa-solid fa-timeline" />Timeline
                </button>
              </div>
            )}
          </div>

          {/* Inline stats in hero */}
          {bookings.length > 0 && (
            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.75rem', flexWrap: 'wrap' }}>
              {[
                ['fa-suitcase',    '#60a5fa', 'Total',     bookings.length],
                ['fa-circle-check','#34d399', 'Active',    active],
                ['fa-circle-xmark','#f87171', 'Cancelled', cancelled],
                ['fa-dollar-sign', '#fbbf24', 'Spent',     '$' + totalSpent.toLocaleString()],
              ].map(([icon, color, label, val]) => (
                <div key={label} style={{ background: 'rgba(255,255,255,.1)', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,.15)', borderRadius: 12, padding: '.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                  <i className={`fa-solid ${icon}`} style={{ color, fontSize: '1.1rem' }} />
                  <div>
                    <p style={{ fontSize: '.68rem', color: 'rgba(255,255,255,.55)', textTransform: 'uppercase', letterSpacing: '.05em', margin: 0 }}>{label}</p>
                    <p style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', margin: 0 }}>{val}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="container">

        {bookings.length === 0 ? (
          <div style={styles.empty}>
            <i className="fa-solid fa-suitcase-rolling" style={{ fontSize: '3.5rem', color: '#e2e8f0', marginBottom: '1rem' }} />
            <h2 style={{ fontWeight: 700, marginBottom: '.5rem' }}>No bookings yet</h2>
            <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Start exploring destinations and book your dream trip.</p>
            <button className="btn btn-primary" onClick={() => navigate('/destinations')}>
              <i className="fa-solid fa-compass" style={{ marginRight: '.5rem' }} />Browse Destinations
            </button>
          </div>
        ) : view === 'cards' ? (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {bookings.map(b => (
              <div key={b.booking_id} style={{ ...styles.card, borderLeft: `4px solid ${statusColor(b.status)}` }}>
                <img
                  src={b.image_url || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400'}
                  alt={b.destination_name}
                  style={styles.img}
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400'; }}
                />
                <div style={styles.info}>
                  <div style={styles.infoTop}>
                    <div>
                      <p style={{ fontSize: '.8rem', color: '#94a3b8' }}>
                        <i className="fa-solid fa-location-dot" style={{ marginRight: '.3rem', color: '#ef4444' }} />
                        {b.destination_name} · {b.city}, {b.country}
                      </p>
                      <h3 style={{ fontWeight: 700, fontSize: '1.1rem', margin: '.25rem 0' }}>{b.trip_title}</h3>
                      <p style={{ fontSize: '.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '.4rem' }}>
                        <i className="fa-regular fa-calendar" />
                        {new Date(b.start_date).toLocaleDateString('en-US', { month:'short', day:'numeric' })} –{' '}
                        {new Date(b.end_date).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                      </p>
                    </div>
                    <span className={`badge ${statusBadge(b.status)}`} style={{ height: 'fit-content', display: 'flex', alignItems: 'center', gap: '.3rem' }}>
                      <i className={`fa-solid ${statusIcon(b.status)}`} />
                      {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                    </span>
                  </div>
                  <div style={styles.infoBottom}>
                    <div style={styles.metaGrid}>
                      <div>
                        <p style={styles.metaLabel}><i className="fa-solid fa-users" style={{ marginRight: '.3rem' }} />Travelers</p>
                        <p style={styles.metaVal}>{b.num_travelers}</p>
                      </div>
                      <div>
                        <p style={styles.metaLabel}><i className="fa-solid fa-tag" style={{ marginRight: '.3rem' }} />Total Paid</p>
                        <p style={{ ...styles.metaVal, color: '#2563eb' }}>${Number(b.total_price).toLocaleString()}</p>
                      </div>
                      <div>
                        <p style={styles.metaLabel}><i className="fa-regular fa-calendar-check" style={{ marginRight: '.3rem' }} />Booked On</p>
                        <p style={styles.metaVal}>{new Date(b.booking_date).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p style={styles.metaLabel}><i className="fa-solid fa-hashtag" style={{ marginRight: '.3rem' }} />Booking</p>
                        <p style={styles.metaVal}>#{b.booking_id}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/trips/${b.trip_id}`)}>
                        <i className="fa-solid fa-eye" style={{ marginRight: '.3rem' }} />View Trip
                      </button>
                      {b.status !== 'cancelled' && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => openCancelModal(b)}
                          disabled={canceling === b.booking_id}
                        >
                          <i className="fa-solid fa-circle-xmark" style={{ marginRight: '.3rem' }} />
                          {canceling === b.booking_id ? 'Cancelling…' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ── TIMELINE VIEW ── */
          <div style={styles.timeline}>
            {bookings.map((b, i) => (
              <div key={b.booking_id} style={styles.timelineItem}>
                <div style={styles.timelineTrack}>
                  <div style={{ ...styles.timelineDot, background: statusColor(b.status) }}>
                    <i className={`fa-solid ${statusIcon(b.status)}`} style={{ color: '#fff', fontSize: '.65rem' }} />
                  </div>
                  {i < bookings.length - 1 && <div style={styles.timelineLine} />}
                </div>
                <div style={styles.timelineCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '.75rem', flexWrap: 'wrap', gap: '.5rem' }}>
                    <div>
                      <span style={{ fontSize: '.75rem', color: '#94a3b8', display: 'block', marginBottom: '.2rem' }}>
                        <i className="fa-solid fa-location-dot" style={{ marginRight: '.3rem', color: '#ef4444' }} />
                        {b.destination_name} · {b.city}, {b.country}
                      </span>
                      <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{b.trip_title}</h3>
                    </div>
                    <span className={`badge ${statusBadge(b.status)}`} style={{ display: 'flex', alignItems: 'center', gap: '.3rem' }}>
                      <i className={`fa-solid ${statusIcon(b.status)}`} />
                      {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '.82rem', color: '#64748b', marginBottom: '.75rem' }}>
                    <span><i className="fa-regular fa-calendar" style={{ marginRight: '.35rem' }} />
                      {new Date(b.start_date).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                      {' '}&ndash;{' '}
                      {new Date(b.end_date).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                    </span>
                    <span><i className="fa-solid fa-users" style={{ marginRight: '.35rem' }} />{b.num_travelers} traveler{b.num_travelers > 1 ? 's' : ''}</span>
                    <span><i className="fa-solid fa-dollar-sign" style={{ marginRight: '.35rem' }} />{Number(b.total_price).toLocaleString()}</span>
                    <span style={{ marginLeft: 'auto' }}>
                      <i className="fa-regular fa-calendar-check" style={{ marginRight: '.35rem' }} />
                      Booked {new Date(b.booking_date).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '.5rem' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/trips/${b.trip_id}`)}>
                      <i className="fa-solid fa-eye" style={{ marginRight: '.3rem' }} />View Trip
                    </button>
                    {b.status !== 'cancelled' && (
                      <button className="btn btn-danger btn-sm" onClick={() => openCancelModal(b)} disabled={canceling === b.booking_id}>
                        <i className="fa-solid fa-circle-xmark" style={{ marginRight: '.3rem' }} />Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── CANCEL REASON MODAL ── */}
      {cancelTarget && (
        <div style={styles.overlay} onClick={e => e.target === e.currentTarget && setCancelTarget(null)}>
          <div style={styles.cancelModal}>
            <div style={styles.cancelHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                <div style={{ width: 40, height: 40, background: '#fef2f2', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="fa-solid fa-triangle-exclamation" style={{ color: '#ef4444' }} />
                </div>
                <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>Cancel Booking</h3>
              </div>
              <button style={styles.closeBtn} onClick={() => setCancelTarget(null)}>
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <div style={{ padding: '1.5rem' }}>
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '1rem', marginBottom: '1.25rem' }}>
                <p style={{ fontWeight: 600, marginBottom: '.3rem', color: '#991b1b' }}>
                  <i className="fa-solid fa-plane" style={{ marginRight: '.4rem' }} />
                  {cancelTarget.trip_title}
                </p>
                <p style={{ fontSize: '.85rem', color: '#b91c1c' }}>
                  <i className="fa-regular fa-calendar" style={{ marginRight: '.4rem' }} />
                  {new Date(cancelTarget.start_date).toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' })}
                </p>
              </div>
              <p style={{ color: '#475569', marginBottom: '1.25rem', lineHeight: 1.6, fontSize: '.9rem' }}>
                This action will <strong>permanently cancel</strong> your booking and restore the seats.
                If you paid, a refund will be initiated as per our policy.
              </p>
              <div className="form-group">
                <label style={{ fontWeight: 600, marginBottom: '.5rem', display: 'block' }}>
                  <i className="fa-solid fa-comment" style={{ marginRight: '.4rem', color: '#64748b' }} />
                  Reason for cancellation <span style={{ color: '#94a3b8', fontWeight: 400 }}>(optional)</span>
                </label>
                <select className="form-control" value={cancelReason} onChange={e => setCancelReason(e.target.value)}>
                  <option value="">Select a reason…</option>
                  {CANCEL_REASONS.map(r => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '.75rem', marginTop: '1.5rem' }}>
                <button
                  className="btn btn-danger"
                  style={{ flex: 1 }}
                  onClick={confirmCancel}
                  disabled={canceling === cancelTarget.booking_id}
                >
                  {canceling === cancelTarget.booking_id
                    ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '.5rem' }} />Cancelling…</>
                    : <><i className="fa-solid fa-circle-xmark" style={{ marginRight: '.5rem' }} />Yes, Cancel Booking</>
                  }
                </button>
                <button className="btn btn-ghost" onClick={() => setCancelTarget(null)}>
                  <i className="fa-solid fa-arrow-left" style={{ marginRight: '.5rem' }} />Keep Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  empty:  { textAlign: 'center', padding: '5rem 1rem', background: 'var(--card-bg)', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,.06)' },
  card:   { background: 'var(--card-bg)', borderRadius: '16px', overflow: 'hidden', display: 'flex', gap: 0, boxShadow: '0 4px 20px rgba(0,0,0,.08)', border: '1px solid var(--border)', transition: 'transform .2s, box-shadow .2s' },
  img:    { width: '220px', height: '100%', minHeight: '160px', objectFit: 'cover', flexShrink: 0 },
  info:   { flex: 1, padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' },
  infoTop:    { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' },
  infoBottom: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' },
  metaGrid:   { display: 'flex', gap: '2rem', flexWrap: 'wrap' },
  metaLabel:  { fontSize: '.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '.05em', display: 'flex', alignItems: 'center' },
  metaVal:    { fontWeight: 600, fontSize: '.95rem' },

  timeline:      { display: 'flex', flexDirection: 'column', gap: 0 },
  timelineItem:  { display: 'flex', gap: '1.5rem' },
  timelineTrack: { display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 },
  timelineDot:   { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, zIndex: 1 },
  timelineLine:  { width: 2, flex: 1, background: '#e2e8f0', margin: '4px 0', minHeight: 24 },
  timelineCard:  { flex: 1, background: 'var(--card-bg)', borderRadius: '14px', padding: '1.25rem', marginBottom: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,.06)', border: '1px solid var(--border)' },

  overlay:     { position: 'fixed', inset: 0, background: 'rgba(15,23,42,.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500, padding: '1.5rem' },
  cancelModal: { background: 'var(--card-bg)', borderRadius: '16px', width: '100%', maxWidth: 480, boxShadow: '0 25px 60px rgba(0,0,0,.25)', overflow: 'hidden' },
  cancelHeader:{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' },
  closeBtn:    { width: 32, height: 32, background: '#f1f5f9', border: 'none', borderRadius: '50%', cursor: 'pointer', fontSize: '1rem', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' },
};
