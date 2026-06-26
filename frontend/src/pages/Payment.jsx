import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

// ── Card detection ───────────────────────────────────────────────────────────
function detectType(num) {
  const n = num.replace(/\s/g, '');
  if (/^4/.test(n))        return 'visa';
  if (/^5[1-5]/.test(n))   return 'mastercard';
  if (/^3[47]/.test(n))    return 'amex';
  if (/^6(?:011|5)/.test(n)) return 'discover';
  return 'unknown';
}

function formatNumber(val, type) {
  const digits = val.replace(/\D/g, '');
  if (type === 'amex') {
    const p1 = digits.slice(0, 4);
    const p2 = digits.slice(4, 10);
    const p3 = digits.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(' ');
  }
  return digits.slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

function maskNumber(num, type) {
  const d = num.replace(/\s/g, '');
  const max = type === 'amex' ? 15 : 16;
  const padded = d.padEnd(max, '•');
  if (type === 'amex') {
    return `${padded.slice(0,4)} ${padded.slice(4,10)} ${padded.slice(10,15)}`;
  }
  return padded.match(/.{1,4}/g).join(' ');
}

// ── Animated card face ───────────────────────────────────────────────────────
function CardVisual({ number, name, expiry, flipped, type }) {
  const gradients = {
    visa:       'linear-gradient(135deg, #1a1f71 0%, #2563eb 100%)',
    mastercard: 'linear-gradient(135deg, #eb001b 0%, #f79e1b 100%)',
    amex:       'linear-gradient(135deg, #007bc1 0%, #00bcd4 100%)',
    discover:   'linear-gradient(135deg, #e65100 0%, #ff9800 100%)',
    unknown:    'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
  };

  return (
    <div style={cardVisual.scene}>
      <div style={{ ...cardVisual.card, transform: flipped ? 'rotateY(180deg)' : 'rotateY(0)' }}>
        {/* Front */}
        <div style={{ ...cardVisual.face, background: gradients[type] }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={cardVisual.chip}>
              <div style={cardVisual.chipLine} />
              <div style={cardVisual.chipLine} />
              <div style={cardVisual.chipLine} />
            </div>
            <div style={{ textAlign: 'right' }}>
              {type === 'visa'       && <span style={cardVisual.cardLogo}>VISA</span>}
              {type === 'mastercard' && (
                <div style={{ display: 'flex', gap: '-8px' }}>
                  <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#eb001b', opacity: .9 }} />
                  <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#f79e1b', opacity: .9, marginLeft: -10 }} />
                </div>
              )}
              {type === 'amex'      && <span style={{ ...cardVisual.cardLogo, letterSpacing: '-.02em' }}>AMEX</span>}
              {type === 'discover'  && <span style={cardVisual.cardLogo}>DISCOVER</span>}
              {type === 'unknown'   && <i className="fa-solid fa-credit-card" style={{ color: 'rgba(255,255,255,.6)', fontSize: '1.5rem' }} />}
            </div>
          </div>
          <div style={cardVisual.contactless}>
            <i className="fa-solid fa-wifi" style={{ fontSize: '.95rem', transform: 'rotate(90deg)', color: 'rgba(255,255,255,.7)' }} />
          </div>
          <p style={cardVisual.cardNum}>{maskNumber(number, type)}</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <p style={cardVisual.cardLabel}>Card Holder</p>
              <p style={cardVisual.cardValue}>{name || 'FULL NAME'}</p>
            </div>
            <div>
              <p style={cardVisual.cardLabel}>Expires</p>
              <p style={cardVisual.cardValue}>{expiry || 'MM/YY'}</p>
            </div>
          </div>
        </div>
        {/* Back */}
        <div style={{ ...cardVisual.face, ...cardVisual.back, background: gradients[type] }}>
          <div style={cardVisual.magStripe} />
          <div style={cardVisual.cvvRow}>
            <div style={cardVisual.cvvStripe} />
            <div style={cardVisual.cvvBox}>
              <p style={{ fontSize: '.65rem', color: '#64748b', marginBottom: '.15rem' }}>CVV</p>
              <p style={{ fontFamily: 'monospace', letterSpacing: '.12em' }}>•••</p>
            </div>
          </div>
          <p style={{ fontSize: '.65rem', color: 'rgba(255,255,255,.5)', textAlign: 'center', marginTop: '1rem' }}>
            This card is property of TravelEase Bank. Misuse is subject to prosecution.
          </p>
        </div>
      </div>
    </div>
  );
}

const cardVisual = {
  scene:      { perspective: '1000px', width: '100%', maxWidth: 360, margin: '0 auto 2rem' },
  card:       { width: '100%', aspectRatio: '1.586', position: 'relative', transformStyle: 'preserve-3d', transition: 'transform .6s ease', borderRadius: 16, boxShadow: '0 20px 50px rgba(0,0,0,.35)' },
  face:       { position: 'absolute', inset: 0, borderRadius: 16, padding: '1.5rem', backfaceVisibility: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: '#fff' },
  back:       { transform: 'rotateY(180deg)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', padding: 0, paddingTop: '1.5rem' },
  chip:       { width: 44, height: 34, background: 'linear-gradient(135deg, #d4a726, #f0d060)', borderRadius: 6, padding: '4px 5px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
  chipLine:   { height: '3px', background: 'rgba(0,0,0,.25)', borderRadius: 2 },
  contactless:{ position: 'absolute', top: '1.5rem', left: '4rem' },
  cardLogo:   { fontSize: '1.4rem', fontWeight: 900, color: '#fff', fontStyle: 'italic', letterSpacing: '.02em' },
  cardNum:    { fontFamily: 'monospace', fontSize: '1.15rem', letterSpacing: '.18em', textAlign: 'center', padding: '.75rem 0' },
  cardLabel:  { fontSize: '.6rem', textTransform: 'uppercase', letterSpacing: '.1em', color: 'rgba(255,255,255,.65)', marginBottom: '.2rem' },
  cardValue:  { fontWeight: 600, fontSize: '.85rem', textTransform: 'uppercase', letterSpacing: '.04em' },
  magStripe:  { height: 50, background: '#1a1a1a', margin: '0 0 1.5rem' },
  cvvRow:     { padding: '0 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' },
  cvvStripe:  { flex: 1, height: 42, background: 'repeating-linear-gradient(90deg, #fff 0px, #fff 6px, #e2e8f0 6px, #e2e8f0 10px)', borderRadius: 4 },
  cvvBox:     { background: '#fff', borderRadius: 6, padding: '.35rem .75rem', textAlign: 'center', fontSize: '.85rem', color: '#1e293b', minWidth: 60 },
};

// ── Payment methods ──────────────────────────────────────────────────────────
const METHODS = [
  { id: 'credit_card',  label: 'Credit Card',     icon: 'fa-credit-card' },
  { id: 'debit_card',   label: 'Debit Card',       icon: 'fa-credit-card' },
  { id: 'paypal',       label: 'PayPal',           icon: 'fa-paypal',   brand: true },
  { id: 'bank_transfer',label: 'Bank Transfer',    icon: 'fa-building-columns' },
];

// ── Main page ────────────────────────────────────────────────────────────────
export default function Payment() {
  const location = useLocation();
  const navigate  = useNavigate();
  const { user }  = useAuth();

  const state = location.state;
  useEffect(() => { if (!state?.trip_id) navigate('/destinations'); }, []);

  const { trip_id, travelers, trip, total } = state || {};

  const [method,  setMethod]  = useState('credit_card');
  const [flipped, setFlipped] = useState(false);
  const [paying,  setPaying]  = useState(false);
  const [done,    setDone]    = useState(false);
  const [booking, setBooking] = useState(null);
  const [error,   setError]   = useState('');

  const [card, setCard] = useState({
    number: '', name: '', expiry: '', cvv: '',
  });

  const [paypal, setPaypal] = useState({ email: '' });
  const [bank, setBank]     = useState({ account: '', routing: '' });

  const cardType = detectType(card.number);

  const handleCard = e => {
    const { name, value } = e.target;
    if (name === 'number') {
      setCard(c => ({ ...c, number: formatNumber(value, detectType(value)) }));
    } else if (name === 'expiry') {
      const d = value.replace(/\D/g, '').slice(0, 4);
      setCard(c => ({ ...c, expiry: d.length > 2 ? d.slice(0,2) + '/' + d.slice(2) : d }));
    } else if (name === 'cvv') {
      setCard(c => ({ ...c, cvv: value.replace(/\D/g, '').slice(0, cardType === 'amex' ? 4 : 3) }));
    } else {
      setCard(c => ({ ...c, [name]: value }));
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!user) { navigate('/login'); return; }

    if ((method === 'credit_card' || method === 'debit_card') && card.number.replace(/\s/g,'').length < 13) {
      setError('Please enter a valid card number.'); return;
    }
    if ((method === 'credit_card' || method === 'debit_card') && !card.expiry.includes('/')) {
      setError('Please enter a valid expiry date.'); return;
    }

    setPaying(true);
    try {
      const res = await api.post('/bookings', {
        trip_id,
        num_travelers: travelers,
        payment_method: method,
      });
      setBooking(res.data);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  if (!state?.trip_id) return null;

  // ── Success screen ──
  if (done && booking) {
    return (
      <div style={styles.page}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>
            <i className="fa-solid fa-circle-check" style={{ fontSize: '3rem', color: '#10b981' }} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '.5rem' }}>Payment Successful!</h1>
          <p style={{ color: '#64748b', marginBottom: '2rem' }}>Your booking is confirmed. Check your email for details.</p>

          <div style={styles.receiptBox}>
            <div style={styles.receiptHeader}>
              <i className="fa-solid fa-receipt" style={{ marginRight: '.5rem' }} />
              Booking Receipt
            </div>
            {[
              ['Booking ID',   `#${booking.booking_id}`],
              ['Trip',         trip?.title],
              ['Travelers',    `${travelers} person${travelers > 1 ? 's' : ''}`],
              ['Payment',      method.replace(/_/g, ' ')],
              ['Total Paid',   `$${Number(total).toLocaleString()}`],
              ['Status',       'Confirmed'],
            ].map(([label, val]) => (
              <div key={label} style={styles.receiptRow}>
                <span style={{ color: '#64748b', fontSize: '.85rem' }}>{label}</span>
                <span style={{ fontWeight: 600, fontSize: '.9rem', color: label === 'Total Paid' ? '#2563eb' : label === 'Status' ? '#10b981' : 'inherit' }}>{val}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => navigate('/my-bookings')}>
              <i className="fa-solid fa-suitcase" style={{ marginRight: '.5rem' }} />My Bookings
            </button>
            <button className="btn btn-ghost" onClick={() => navigate('/destinations')}>
              <i className="fa-solid fa-compass" style={{ marginRight: '.5rem' }} />Explore More
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.layout}>

        {/* ── Order Summary ── */}
        <div style={styles.summary}>
          <h2 style={styles.summaryTitle}>
            <i className="fa-solid fa-receipt" style={{ marginRight: '.5rem', color: '#2563eb' }} />
            Order Summary
          </h2>

          <div style={styles.tripCard}>
            {trip?.image_url && (
              <img src={trip.image_url} alt={trip.title}
                style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: '10px 10px 0 0' }}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'; }} />
            )}
            <div style={{ padding: '1rem' }}>
              <p style={{ fontSize: '.8rem', color: '#94a3b8', marginBottom: '.2rem' }}>
                <i className="fa-solid fa-location-dot" style={{ marginRight: '.3rem', color: '#ef4444' }} />
                {trip?.destination_name} · {trip?.city}, {trip?.country}
              </p>
              <h3 style={{ fontWeight: 700, marginBottom: '.5rem' }}>{trip?.title}</h3>
              <div style={{ display: 'flex', gap: '1rem', fontSize: '.82rem', color: '#64748b' }}>
                <span>
                  <i className="fa-regular fa-calendar" style={{ marginRight: '.3rem' }} />
                  {trip?.start_date && new Date(trip.start_date).toLocaleDateString('en-US', { month:'short', day:'numeric' })}
                  {' – '}
                  {trip?.end_date && new Date(trip.end_date).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                </span>
              </div>
            </div>
          </div>

          <div style={styles.breakdown}>
            <div style={styles.bRow}>
              <span style={{ color: '#64748b' }}>
                ${Number(trip?.price_per_person).toLocaleString()} × {travelers} traveler{travelers > 1 ? 's' : ''}
              </span>
              <span>${Number(total).toLocaleString()}</span>
            </div>
            <div style={styles.bRow}>
              <span style={{ color: '#64748b' }}>Taxes & fees</span>
              <span style={{ color: '#10b981' }}>
                <i className="fa-solid fa-circle-check" style={{ marginRight: '.3rem' }} />Included
              </span>
            </div>
            <div style={styles.bRow}>
              <span style={{ color: '#64748b' }}>Cancellation</span>
              <span style={{ color: '#10b981' }}>Free</span>
            </div>
            <hr style={{ margin: '.75rem 0', borderColor: 'var(--border)' }} />
            <div style={{ ...styles.bRow, fontWeight: 800, fontSize: '1.2rem' }}>
              <span>Total Due</span>
              <span style={{ color: '#2563eb' }}>${Number(total).toLocaleString()}</span>
            </div>
          </div>

          {/* Trust badges */}
          <div style={styles.badges}>
            <div style={styles.badge}>
              <i className="fa-solid fa-lock" style={{ color: '#10b981', fontSize: '.9rem' }} />
              <span>SSL Secured</span>
            </div>
            <div style={styles.badge}>
              <i className="fa-solid fa-shield-halved" style={{ color: '#2563eb', fontSize: '.9rem' }} />
              <span>256-bit Encryption</span>
            </div>
            <div style={styles.badge}>
              <i className="fa-solid fa-rotate-left" style={{ color: '#7c3aed', fontSize: '.9rem' }} />
              <span>Free Cancellation</span>
            </div>
          </div>

          {/* Card brands */}
          <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
            {[
              ['fa-cc-visa',       '#1a1f71'],
              ['fa-cc-mastercard', '#eb001b'],
              ['fa-cc-amex',       '#007bc1'],
              ['fa-cc-discover',   '#e65100'],
              ['fa-cc-paypal',     '#003087'],
            ].map(([icon, color]) => (
              <i key={icon} className={`fa-brands ${icon}`} style={{ fontSize: '2rem', color }} />
            ))}
          </div>
        </div>

        {/* ── Payment Form ── */}
        <div style={styles.formPanel}>
          <h2 style={styles.formTitle}>
            <i className="fa-solid fa-credit-card" style={{ marginRight: '.5rem', color: '#2563eb' }} />
            Payment Details
          </h2>

          {/* Method tabs */}
          <div style={styles.methodTabs}>
            {METHODS.map(m => (
              <button key={m.id}
                style={{ ...styles.methodTab, ...(method === m.id ? styles.methodTabActive : {}) }}
                onClick={() => setMethod(m.id)}>
                <i className={`fa-${m.brand ? 'brands' : 'solid'} ${m.icon}`}
                  style={{ marginRight: '.4rem', color: method === m.id ? '#2563eb' : '#94a3b8' }} />
                {m.label}
              </button>
            ))}
          </div>

          {/* Card form */}
          {(method === 'credit_card' || method === 'debit_card') && (
            <form onSubmit={handleSubmit}>
              <CardVisual
                number={card.number}
                name={card.name.toUpperCase()}
                expiry={card.expiry}
                flipped={flipped}
                type={cardType}
              />

              {error && (
                <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                  <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.5rem' }} />{error}
                </div>
              )}

              <div className="form-group">
                <label style={styles.label}>
                  <i className="fa-solid fa-hashtag" style={{ marginRight: '.4rem', color: '#64748b' }} />Card Number
                </label>
                <div style={styles.cardInputWrap}>
                  <input
                    name="number"
                    type="text"
                    className="form-control"
                    placeholder="1234 5678 9012 3456"
                    value={card.number}
                    onChange={handleCard}
                    inputMode="numeric"
                    maxLength={cardType === 'amex' ? 17 : 19}
                    required
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <div style={styles.cardTypeIcon}>
                    {cardType === 'visa'       && <i className="fa-brands fa-cc-visa"       style={{ color: '#1a1f71', fontSize: '1.3rem' }} />}
                    {cardType === 'mastercard' && <i className="fa-brands fa-cc-mastercard" style={{ color: '#eb001b', fontSize: '1.3rem' }} />}
                    {cardType === 'amex'       && <i className="fa-brands fa-cc-amex"       style={{ color: '#007bc1', fontSize: '1.3rem' }} />}
                    {cardType === 'discover'   && <i className="fa-brands fa-cc-discover"   style={{ color: '#e65100', fontSize: '1.3rem' }} />}
                    {cardType === 'unknown'    && <i className="fa-solid fa-credit-card"    style={{ color: '#94a3b8', fontSize: '1.1rem' }} />}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label style={styles.label}>
                  <i className="fa-solid fa-user" style={{ marginRight: '.4rem', color: '#64748b' }} />Cardholder Name
                </label>
                <input
                  name="name"
                  type="text"
                  className="form-control"
                  placeholder="John Smith"
                  value={card.name}
                  onChange={handleCard}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label style={styles.label}>
                    <i className="fa-regular fa-calendar" style={{ marginRight: '.4rem', color: '#64748b' }} />Expiry Date
                  </label>
                  <input
                    name="expiry"
                    type="text"
                    className="form-control"
                    placeholder="MM/YY"
                    value={card.expiry}
                    onChange={handleCard}
                    maxLength={5}
                    required
                  />
                </div>
                <div className="form-group">
                  <label style={styles.label}>
                    <i className="fa-solid fa-lock" style={{ marginRight: '.4rem', color: '#64748b' }} />
                    CVV
                  </label>
                  <input
                    name="cvv"
                    type="text"
                    className="form-control"
                    placeholder={cardType === 'amex' ? '4 digits' : '3 digits'}
                    value={card.cvv}
                    onChange={handleCard}
                    onFocus={() => setFlipped(true)}
                    onBlur={() => setFlipped(false)}
                    inputMode="numeric"
                    required
                  />
                </div>
              </div>

              <div style={styles.secureNote}>
                <i className="fa-solid fa-lock" style={{ color: '#10b981' }} />
                <span>Your payment info is encrypted and never stored on our servers.</span>
              </div>

              <button type="submit" className="btn btn-primary w-full btn-lg" disabled={paying} style={{ marginTop: '.5rem', fontSize: '1rem' }}>
                {paying
                  ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '.5rem' }} />Processing payment…</>
                  : <><i className="fa-solid fa-lock" style={{ marginRight: '.5rem' }} />Pay ${Number(total).toLocaleString()} Securely</>
                }
              </button>
            </form>
          )}

          {/* PayPal form */}
          {method === 'paypal' && (
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                  <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.5rem' }} />{error}
                </div>
              )}
              <div style={styles.paypalBox}>
                <i className="fa-brands fa-paypal" style={{ fontSize: '3rem', color: '#003087' }} />
                <p style={{ fontWeight: 600, fontSize: '1.1rem', marginTop: '.75rem' }}>Pay with PayPal</p>
                <p style={{ color: '#64748b', fontSize: '.9rem', marginTop: '.3rem' }}>Enter your PayPal email to complete the payment</p>
              </div>
              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label style={styles.label}>
                  <i className="fa-regular fa-envelope" style={{ marginRight: '.4rem', color: '#64748b' }} />PayPal Email
                </label>
                <input type="email" className="form-control" placeholder="you@paypal.com"
                  value={paypal.email} onChange={e => setPaypal({ email: e.target.value })} required />
              </div>
              <div style={styles.secureNote}>
                <i className="fa-brands fa-paypal" style={{ color: '#003087' }} />
                <span>You'll be charged ${Number(total).toLocaleString()} through your PayPal account.</span>
              </div>
              <button type="submit" className="btn w-full btn-lg" style={{ background: '#003087', color: '#fff', marginTop: '.5rem', fontSize: '1rem' }} disabled={paying}>
                {paying
                  ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '.5rem' }} />Processing…</>
                  : <><i className="fa-brands fa-paypal" style={{ marginRight: '.5rem' }} />Pay ${Number(total).toLocaleString()} with PayPal</>
                }
              </button>
            </form>
          )}

          {/* Bank transfer form */}
          {method === 'bank_transfer' && (
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                  <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.5rem' }} />{error}
                </div>
              )}
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '10px', padding: '1rem', marginBottom: '1.5rem' }}>
                <p style={{ fontWeight: 600, marginBottom: '.75rem', color: '#065f46' }}>
                  <i className="fa-solid fa-building-columns" style={{ marginRight: '.5rem' }} />Bank Details
                </p>
                {[
                  ['Bank Name',      'TravelEase International Bank'],
                  ['Account Name',   'TravelEase LLC'],
                  ['Account Number', '****  ****  1234'],
                  ['Routing Number', '021000021'],
                  ['Reference',      `TRV-${trip_id}-${travelers}P`],
                ].map(([label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.85rem', marginBottom: '.4rem' }}>
                    <span style={{ color: '#64748b' }}>{label}</span>
                    <span style={{ fontWeight: 600 }}>{val}</span>
                  </div>
                ))}
              </div>
              <div className="form-group">
                <label style={styles.label}>Your Account Number (last 4 digits)</label>
                <input type="text" className="form-control" placeholder="e.g. 5678"
                  value={bank.account} onChange={e => setBank(b => ({ ...b, account: e.target.value.replace(/\D/g,'').slice(0,4) }))}
                  inputMode="numeric" required />
              </div>
              <div style={styles.secureNote}>
                <i className="fa-solid fa-circle-info" style={{ color: '#0891b2' }} />
                <span>Bank transfers may take 1-3 business days to process. Your booking will be held for 48 hours.</span>
              </div>
              <button type="submit" className="btn btn-primary w-full btn-lg" disabled={paying} style={{ marginTop: '.5rem' }}>
                {paying
                  ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '.5rem' }} />Processing…</>
                  : <><i className="fa-solid fa-building-columns" style={{ marginRight: '.5rem' }} />Confirm Bank Transfer</>
                }
              </button>
            </form>
          )}

          <p style={{ textAlign: 'center', fontSize: '.78rem', color: '#94a3b8', marginTop: '1.25rem' }}>
            <i className="fa-solid fa-arrow-left" style={{ marginRight: '.4rem' }} />
            <span style={{ cursor: 'pointer', color: '#2563eb' }} onClick={() => navigate(-1)}>Go back</span>
            {' '}to trip details
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:       { minHeight: '100vh', padding: '3rem 1rem 5rem', background: 'var(--bg)' },
  layout:     { display: 'flex', gap: '2rem', maxWidth: 1000, margin: '0 auto', alignItems: 'flex-start', flexWrap: 'wrap' },

  summary:      { width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: 80 },
  summaryTitle: { fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center' },
  tripCard:     { background: 'var(--card-bg)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' },
  breakdown:    { background: 'var(--card-bg)', borderRadius: '12px', padding: '1.25rem', border: '1px solid var(--border)' },
  bRow:         { display: 'flex', justifyContent: 'space-between', fontSize: '.875rem', marginBottom: '.5rem', alignItems: 'center' },
  badges:       { display: 'flex', flexDirection: 'column', gap: '.5rem', background: 'var(--card-bg)', borderRadius: '12px', padding: '1rem', border: '1px solid var(--border)' },
  badge:        { display: 'flex', alignItems: 'center', gap: '.6rem', fontSize: '.82rem', color: '#475569' },

  formPanel:  { flex: 1, minWidth: 320, background: 'var(--card-bg)', borderRadius: '16px', padding: '2rem', boxShadow: '0 8px 30px rgba(0,0,0,.1)', border: '1px solid var(--border)' },
  formTitle:  { fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center' },
  methodTabs: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '.5rem', marginBottom: '1.5rem' },
  methodTab:  { background: 'var(--bg)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '.6rem', cursor: 'pointer', fontSize: '.8rem', fontWeight: 600, color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s', fontFamily: 'inherit' },
  methodTabActive: { background: '#eff6ff', borderColor: '#2563eb', color: '#2563eb' },
  label:      { display: 'flex', alignItems: 'center', fontWeight: 600, fontSize: '.875rem' },
  cardInputWrap: { position: 'relative' },
  cardTypeIcon:  { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' },
  secureNote: { display: 'flex', alignItems: 'center', gap: '.6rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '.6rem .9rem', fontSize: '.8rem', color: '#065f46', marginTop: '1rem' },
  paypalBox:  { background: '#f0f4ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '2rem', textAlign: 'center' },

  successCard:   { background: 'var(--card-bg)', borderRadius: '20px', padding: '2.5rem', maxWidth: 500, margin: '0 auto', boxShadow: '0 20px 50px rgba(0,0,0,.12)', textAlign: 'center', border: '1px solid var(--border)' },
  successIcon:   { width: 80, height: 80, background: '#f0fdf4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' },
  receiptBox:    { background: '#f8fafc', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', textAlign: 'left' },
  receiptHeader: { background: '#2563eb', color: '#fff', padding: '.75rem 1.25rem', fontWeight: 700, fontSize: '.9rem', display: 'flex', alignItems: 'center' },
  receiptRow:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '.65rem 1.25rem', borderBottom: '1px solid #e2e8f0' },
};
