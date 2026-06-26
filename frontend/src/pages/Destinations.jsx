import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import DestinationCard from '../components/DestinationCard';
import TripCard from '../components/TripCard';
import Breadcrumbs from '../components/Breadcrumbs';
import { SkeletonCard } from '../components/Skeleton';

export default function Destinations() {
  const [searchParams]           = useSearchParams();
  const selectedId               = searchParams.get('id');
  const qParam                   = searchParams.get('q') || '';

  const [destinations, setDests] = useState([]);
  const [allTrips,  setAllTrips] = useState([]);
  const [reviews,   setReviews]  = useState([]);
  const [selected,  setSelected] = useState(null);
  const [trips,     setTrips]    = useState([]);
  const [search,    setSearch]   = useState(qParam);
  const [loading,   setLoading]  = useState(true);

  // Trip filters
  const [maxPrice,  setMaxPrice]  = useState('');
  const [sortBy,    setSortBy]    = useState('date');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/destinations'), api.get('/trips'), api.get('/reviews')])
      .then(([d, t, r]) => {
        setDests(d.data);
        setAllTrips(t.data);
        setReviews(r.data);
        if (selectedId) {
          const found = d.data.find(x => x.destinationId == selectedId);
          if (found) openDest(found, t.data);
        }
      })
      .finally(() => setLoading(false));
  }, [selectedId]);

  const ratingsMap = useMemo(() => {
    const map = {};
    reviews.forEach(r => {
      if (!map[r.destination_id]) map[r.destination_id] = { sum: 0, count: 0 };
      map[r.destination_id].sum   += r.rating;
      map[r.destination_id].count += 1;
    });
    return map;
  }, [reviews]);

  const openDest = (dest, tripList = allTrips) => {
    setSelected(dest);
    let filtered = tripList.filter(t => t.destination_id == dest.destinationId);
    setTrips(filtered);
  };

  const close = () => setSelected(null);

  const filteredDests = useMemo(() => destinations.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.country.toLowerCase().includes(search.toLowerCase()) ||
    d.city.toLowerCase().includes(search.toLowerCase())
  ), [destinations, search]);

  const filteredTrips = useMemo(() => {
    let list = [...trips];
    if (maxPrice) list = list.filter(t => Number(t.price_per_person) <= Number(maxPrice));
    if (sortBy === 'price_asc')  list.sort((a,b) => a.price_per_person - b.price_per_person);
    if (sortBy === 'price_desc') list.sort((a,b) => b.price_per_person - a.price_per_person);
    if (sortBy === 'date')       list.sort((a,b) => new Date(a.start_date) - new Date(b.start_date));
    if (sortBy === 'seats')      list.sort((a,b) => b.available_seats - a.available_seats);
    return list;
  }, [trips, maxPrice, sortBy]);

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Hero */}
      <div style={{
        position: 'relative',
        height: 420,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'flex-end',
      }}>
        {/* Background photo */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1800)',
          backgroundSize: 'cover',
          backgroundPosition: 'center 40%',
        }} />
        {/* Gradient overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,15,30,.92) 0%, rgba(10,15,30,.55) 50%, rgba(10,15,30,.25) 100%)' }} />

        {/* Content */}
        <div className="container" style={{ position: 'relative', zIndex: 1, paddingBottom: '3rem', width: '100%' }}>
          <Breadcrumbs light />
          <p style={{ color: 'rgba(255,255,255,.6)', fontSize: '.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.12em', marginBottom: '.6rem' }}>
            <i className="fa-solid fa-compass" style={{ marginRight: '.5rem' }} />Explore the World
          </p>
          <h1 style={{ color: '#fff', fontSize: '3rem', fontWeight: 900, lineHeight: 1.15, marginBottom: '.75rem', textShadow: '0 2px 12px rgba(0,0,0,.4)' }}>
            Find Your Next<br />
            <span style={{ color: '#60a5fa' }}>Dream Destination</span>
          </h1>

          {/* Search bar */}
          <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center', marginTop: '1.5rem', flexWrap: 'wrap', maxWidth: 680 }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
              <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '.9rem' }} />
              <input type="search"
                style={{ width: '100%', padding: '.9rem 1.1rem .9rem 2.9rem', borderRadius: 14, border: 'none', fontSize: '1rem', background: '#fff', outline: 'none', boxShadow: '0 8px 32px rgba(0,0,0,.25)', color: '#1e293b' }}
                placeholder="City, country or destination name…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '.6rem' }}>
              <div style={{ background: 'rgba(255,255,255,.12)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,.2)', borderRadius: 12, padding: '.7rem 1.1rem', textAlign: 'center' }}>
                <p style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fff', margin: 0 }}>{filteredDests.length}</p>
                <p style={{ fontSize: '.68rem', color: 'rgba(255,255,255,.6)', margin: 0, textTransform: 'uppercase', letterSpacing: '.06em' }}>Destinations</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3rem' }}>

        {loading ? (
          <div className="grid-3">{[...Array(6)].map((_,i) => <SkeletonCard key={i} />)}</div>
        ) : filteredDests.length === 0 ? (
          <div style={styles.empty}>
            <i className="fa-solid fa-magnifying-glass" style={{ fontSize: '3rem', color: '#e2e8f0', marginBottom: '1rem' }} />
            <p style={{ fontWeight: 600, marginBottom: '.4rem' }}>No destinations match "{search}"</p>
            <p style={{ color: '#94a3b8', fontSize: '.875rem' }}>Try a different city, country, or destination name.</p>
          </div>
        ) : (
          <div className="grid-3">
            {filteredDests.map(d => {
              const rating = ratingsMap[d.destinationId];
              return (
                <div key={d.destinationId} onClick={() => openDest(d)} style={{ cursor: 'pointer' }}>
                  <DestinationCard
                    destination={d}
                    avgRating={rating ? (rating.sum / rating.count).toFixed(1) : null}
                    reviewCount={rating?.count || 0}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Trips Drawer ── */}
      {selected && (
        <div style={styles.overlay} onClick={e => e.target === e.currentTarget && close()}>
          <div style={styles.modal}>

            {/* Hero banner */}
            <div style={{ position: 'relative', height: 180, flexShrink: 0, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${selected.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(.7)' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.75) 0%, rgba(0,0,0,.1) 60%)' }} />
              <button style={{ position: 'absolute', top: '1rem', right: '1rem', width: 34, height: 34, background: 'rgba(0,0,0,.4)', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,.2)', borderRadius: '50%', cursor: 'pointer', color: '#fff', fontSize: '.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={close}>
                <i className="fa-solid fa-xmark" />
              </button>
              <div style={{ position: 'absolute', bottom: '1.25rem', left: '1.5rem' }}>
                <h2 style={{ color: '#fff', fontWeight: 800, fontSize: '1.5rem', margin: 0, textShadow: '0 1px 4px rgba(0,0,0,.4)' }}>
                  {selected.name}
                </h2>
                <p style={{ color: 'rgba(255,255,255,.8)', fontSize: '.875rem', margin: '.2rem 0 0', display: 'flex', alignItems: 'center', gap: '.3rem' }}>
                  <i className="fa-solid fa-location-dot" style={{ color: '#f87171' }} />
                  {selected.city}, {selected.country}
                </p>
              </div>
            </div>

            {/* Stat pills */}
            <div style={{ display: 'flex', gap: '.75rem', padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', flexWrap: 'wrap', flexShrink: 0 }}>
              {[
                { icon: 'fa-tag',   color: '#2563eb', label: 'From', val: `$${Number(selected.pricePerPerson).toLocaleString()}/person` },
                { icon: 'fa-plane', color: '#0891b2', label: 'Trips', val: `${trips.length} available` },
                { icon: 'fa-star',  color: '#d97706', label: 'Rating', val: ratingsMap[selected.destinationId] ? (ratingsMap[selected.destinationId].sum / ratingsMap[selected.destinationId].count).toFixed(1) + ' ★' : 'No reviews' },
                { icon: 'fa-globe', color: '#7c3aed', label: 'Country', val: selected.country },
              ].map(({ icon, color, label, val }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '.6rem', background: color + '0e', border: `1px solid ${color}22`, borderRadius: 10, padding: '.5rem .9rem' }}>
                  <div style={{ width: 30, height: 30, background: color + '18', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className={`fa-solid ${icon}`} style={{ color, fontSize: '.8rem' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '.65rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '.05em', margin: 0 }}>{label}</p>
                    <p style={{ fontWeight: 700, fontSize: '.88rem', color, margin: 0 }}>{val}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Filters toolbar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', padding: '.75rem 1.5rem', borderBottom: '1px solid var(--border)', background: 'var(--bg)', flexShrink: 0, flexWrap: 'wrap' }}>
              <button style={{ display: 'flex', alignItems: 'center', gap: '.35rem', background: showFilters ? '#2563eb' : 'var(--card-bg)', color: showFilters ? '#fff' : 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, padding: '.35rem .8rem', cursor: 'pointer', fontSize: '.8rem', fontWeight: 600, transition: 'all .15s' }}
                onClick={() => setShowFilters(!showFilters)}>
                <i className="fa-solid fa-sliders" />Filters
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginLeft: 'auto' }}>
                <span style={{ fontSize: '.8rem', color: '#94a3b8', fontWeight: 500 }}>Sort by</span>
                <select style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '.35rem .75rem', fontSize: '.82rem', background: 'var(--card-bg)', color: 'var(--text)', outline: 'none', cursor: 'pointer' }}
                  value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="date">Departure Date</option>
                  <option value="price_asc">Price: Low → High</option>
                  <option value="price_desc">Price: High → Low</option>
                  <option value="seats">Most Seats</option>
                </select>
              </div>
            </div>

            {showFilters && (
              <div style={{ padding: '.9rem 1.5rem', borderBottom: '1px solid var(--border)', background: '#f8fafc', flexShrink: 0 }}>
                <label style={{ fontSize: '.82rem', fontWeight: 600, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '.4rem', marginBottom: '.5rem' }}>
                  <i className="fa-solid fa-circle-dollar-to-slot" style={{ color: '#2563eb' }} />Max Price per Person
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input type="range" min="500" max="5000" step="100" value={maxPrice || 5000}
                    onChange={e => setMaxPrice(e.target.value)} style={{ flex: 1, accentColor: '#2563eb' }} />
                  <span style={{ fontWeight: 700, minWidth: 70, color: '#2563eb', textAlign: 'right' }}>${Number(maxPrice || 5000).toLocaleString()}</span>
                  {maxPrice && <button onClick={() => setMaxPrice('')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '.8rem' }}>Clear</button>}
                </div>
              </div>
            )}

            {/* Trips grid */}
            <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
              {filteredTrips.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                  <i className="fa-regular fa-calendar-xmark" style={{ fontSize: '2.5rem', color: '#e2e8f0', marginBottom: '1rem', display: 'block' }} />
                  <p style={{ color: '#64748b', fontWeight: 600, marginBottom: '.5rem' }}>No trips match your filters</p>
                  <button onClick={() => { setMaxPrice(''); setSortBy('date'); }} className="btn btn-ghost btn-sm">Clear Filters</button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px,1fr))', gap: '1.25rem' }}>
                  {filteredTrips.map(t => <TripCard key={t.trip_id} trip={t} />)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  empty:  { textAlign: 'center', padding: '5rem 0' },
  overlay:{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.65)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500, padding: '1.5rem' },
  modal:  { background: 'var(--card-bg)', borderRadius: 20, width: '100%', maxWidth: 920, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 30px 70px rgba(0,0,0,.3)', overflow: 'hidden' },
};
