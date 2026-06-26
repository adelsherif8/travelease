import { useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';

// ─── Generic CRUD Modal ──────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, name, type = 'text', value, onChange, options, required }) {
  return (
    <div className="form-group">
      <label>{label}{required && <span style={{ color: '#ef4444' }}> *</span>}</label>
      {options ? (
        <select name={name} className="form-control" value={value} onChange={onChange} required={required}>
          <option value="">Select…</option>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : type === 'textarea' ? (
        <textarea name={name} className="form-control" rows={3} value={value} onChange={onChange} required={required} />
      ) : (
        <input name={name} type={type} className="form-control" value={value} onChange={onChange} required={required} />
      )}
    </div>
  );
}

function ActionBtns({ onEdit, onDelete }) {
  return (
    <div style={{ display: 'flex', gap: '.35rem' }}>
      <button onClick={onEdit} title="Edit"
        style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.78rem', transition: 'all .15s' }}>
        <i className="fa-solid fa-pen" />
      </button>
      <button onClick={onDelete} title="Delete"
        style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #fee2e2', background: '#fff5f5', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.78rem', transition: 'all .15s' }}>
        <i className="fa-solid fa-trash" />
      </button>
    </div>
  );
}

// ─── Overview StatCard ───────────────────────────────────────────────────────
function StatCard({ faIcon, label, value, color = '#2563eb' }) {
  return (
    <div style={{ background: 'var(--card-bg)', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,.06)', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--border)' }}>
      <div style={{ width: 52, height: 52, background: color + '18', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <i className={`fa-solid ${faIcon}`} style={{ color, fontSize: '1.3rem' }} />
      </div>
      <div>
        <p style={{ fontSize: '.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '.05em' }}>{label}</p>
        <p style={{ fontSize: '1.75rem', fontWeight: 800, color }}>{value}</p>
      </div>
    </div>
  );
}

// ─── CSS Bar Chart ───────────────────────────────────────────────────────────
function BarChart({ title, icon, data, color = '#2563eb' }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={chartStyles.card}>
      <h3 style={chartStyles.title}>
        <i className={`fa-solid ${icon}`} style={{ marginRight: '.5rem', color }} />{title}
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem' }}>
        {data.map(d => (
          <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
            <span style={{ width: 110, fontSize: '.78rem', color: '#64748b', textAlign: 'right', flexShrink: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.label}</span>
            <div style={{ flex: 1, background: '#f1f5f9', borderRadius: 9999, height: 20, overflow: 'hidden' }}>
              <div style={{ width: `${(d.value / max) * 100}%`, height: '100%', background: d.color || color, borderRadius: 9999, transition: 'width .6s ease', display: 'flex', alignItems: 'center', paddingLeft: 8, minWidth: d.value > 0 ? 28 : 0 }}>
                {d.value > 0 && <span style={{ fontSize: '.7rem', color: '#fff', fontWeight: 700 }}>{d.value}</span>}
              </div>
            </div>
            <span style={{ fontSize: '.8rem', fontWeight: 700, color: d.color || color, minWidth: 36, textAlign: 'right' }}>{d.formatted || d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const chartStyles = {
  card:  { background: 'var(--card-bg)', borderRadius: '14px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,.06)', border: '1px solid var(--border)' },
  title: { fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center' },
};

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get('tab') || 'Overview';
  const [data, setData]       = useState({});
  const [loading, setLoading] = useState({});
  const [modal, setModal]     = useState(null);
  const [formData, setFormData] = useState({});
  const [formErr, setFormErr]   = useState('');
  const [destinations, setDests] = useState([]);
  const [quickLoading, setQuickLoading] = useState({});

  const load = useCallback(async (entity) => {
    setLoading(l => ({ ...l, [entity]: true }));
    try {
      const r = await api.get(`/${entity}`);
      setData(d => ({ ...d, [entity]: r.data }));
    } finally {
      setLoading(l => ({ ...l, [entity]: false }));
    }
  }, []);

  useEffect(() => {
    api.get('/destinations').then(r => setDests(r.data));
    ['users','destinations','trips','bookings','payments','hotels','guides'].forEach(e => load(e));
  }, [load]);

  const openAdd  = (entity, defaults = {}) => { setFormData(defaults); setFormErr(''); setModal({ type: 'add', entity }); };
  const openEdit = (entity, row) => {
    const normalized = { ...row };
    if (entity === 'destinations' && row.pricePerPerson !== undefined) {
      normalized.price_per_person = row.pricePerPerson;
    }
    setFormData(normalized);
    setFormErr('');
    setModal({ type: 'edit', entity, row });
  };
  const closeModal = () => setModal(null);

  const handleFormChange = e => {
    const { name, value } = e.target;
    setFormData(f => {
      const updated = { ...f, [name]: value };
      if (modal?.entity === 'bookings' && name === 'num_travelers' && modal.row) {
        const pricePerPerson = Number(modal.row.total_price) / Number(modal.row.num_travelers);
        const newTotal = (pricePerPerson * Number(value)).toFixed(2);
        updated.total_price = isNaN(newTotal) ? f.total_price : newTotal;
      }
      return updated;
    });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setFormErr('');
    const { type, entity, row } = modal;
    try {
      if (type === 'add') {
        await api.post(`/${entity}`, formData);
      } else {
        const idField = { users: 'user_id', destinations: 'destinationId', trips: 'trip_id', bookings: 'booking_id', payments: 'payment_id', reviews: 'review_id', hotels: 'hotel_id', guides: 'guide_id' };
        const rowId = row[idField[entity]] || row.destination_id || row.destinationId || row.hotel_id || row.trip_id || row.guide_id || row.user_id;
        const url = entity === 'bookings' ? `/bookings/${rowId}/status` : `/${entity}/${rowId}`;
        await api.patch(url, formData);
      }
      await load(entity);
      closeModal();
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (entity, id) => {
    if (!confirm('Delete this record permanently?')) return;
    try {
      await api.delete(`/${entity}/${id}`);
      await load(entity);
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const quickUpdateBooking = async (id, status) => {
    setQuickLoading(q => ({ ...q, [id]: status }));
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      await load('bookings');
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed.');
    } finally {
      setQuickLoading(q => ({ ...q, [id]: null }));
    }
  };

  const destOptions = destinations.map(d => ({ value: d.destinationId, label: `${d.name} (${d.city})` }));

  const fields = {
    destinations: [
      { label: 'Name',             name: 'name',             required: true },
      { label: 'Country',          name: 'country',          required: true },
      { label: 'City',             name: 'city',             required: true },
      { label: 'Price / Person',   name: 'price_per_person', type: 'number', required: true },
      { label: 'Image URL',        name: 'image_url' },
      { label: 'Description',      name: 'description',      type: 'textarea' },
    ],
    trips: [
      { label: 'Destination',      name: 'destination_id',   options: destOptions, required: true },
      { label: 'Title',            name: 'title',            required: true },
      { label: 'Start Date',       name: 'start_date',       type: 'date', required: true },
      { label: 'End Date',         name: 'end_date',         type: 'date', required: true },
      { label: 'Total Seats',      name: 'total_seats',      type: 'number', required: true },
      { label: 'Status',           name: 'status',           options: [{ value: 'active', label: 'Active' }, { value: 'cancelled', label: 'Cancelled' }, { value: 'completed', label: 'Completed' }] },
    ],
    hotels: [
      { label: 'Destination',      name: 'destination_id',   options: destOptions, required: true },
      { label: 'Name',             name: 'name',             required: true },
      { label: 'Address',          name: 'address' },
      { label: 'Rating (1-5)',     name: 'rating',           type: 'number' },
      { label: 'Price / Night',    name: 'price_per_night',  type: 'number', required: true },
    ],
    guides: [
      { label: 'Full Name',        name: 'full_name',        required: true },
      { label: 'Languages',        name: 'languages',        required: true },
      { label: 'Experience (yrs)', name: 'experience_years', type: 'number' },
      { label: 'Destination',      name: 'destination_id',   options: destOptions, required: true },
      { label: 'Contact Email',    name: 'contact_email',    type: 'email', required: true },
    ],
  };

  const tabMeta = {
    users:        { icon: 'fa-users',        color: '#2563eb' },
    destinations: { icon: 'fa-compass',      color: '#7c3aed' },
    trips:        { icon: 'fa-plane',        color: '#0891b2' },
    bookings:     { icon: 'fa-suitcase',     color: '#059669' },
    payments:     { icon: 'fa-credit-card',  color: '#d97706' },
    hotels:       { icon: 'fa-hotel',        color: '#0284c7' },
    guides:       { icon: 'fa-person-hiking',color: '#16a34a' },
  };

  const renderTable = (entity, columns, rows, idKey, canAdd, addDefaults) => {
    const meta = tabMeta[entity] || { icon: 'fa-table', color: '#2563eb' };
    const title = entity.charAt(0).toUpperCase() + entity.slice(1);
    return (
      <div>
        {/* Section header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: '10px', background: meta.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className={`fa-solid ${meta.icon}`} style={{ color: meta.color, fontSize: '1rem' }} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>{title}</h2>
              {rows && <span style={{ fontSize: '.75rem', color: '#94a3b8' }}>{rows.length} record{rows.length !== 1 ? 's' : ''}</span>}
            </div>
          </div>
          {canAdd && (
            <button className="btn btn-primary btn-sm" onClick={() => openAdd(entity, addDefaults || {})}
              style={{ display: 'flex', alignItems: 'center', gap: '.4rem', borderRadius: '9px' }}>
              <i className="fa-solid fa-plus" />Add {entity.slice(0, -1)}
            </button>
          )}
        </div>

        {/* Table card */}
        {loading[entity] ? (
          <div className="loading-page"><div className="spinner" /></div>
        ) : (
          <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '14px', boxShadow: '0 2px 10px rgba(0,0,0,.05)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.875rem' }}>
                <thead>
                  <tr style={{ background: meta.color + '08', borderBottom: `2px solid ${meta.color}22` }}>
                    {columns.map(c => (
                      <th key={c.key} style={{ padding: '.75rem 1.1rem', textAlign: 'left', fontWeight: 700, fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.06em', color: meta.color, whiteSpace: 'nowrap' }}>{c.label}</th>
                    ))}
                    <th style={{ padding: '.75rem 1.1rem', fontWeight: 700, fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.06em', color: meta.color }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(rows || []).map((row, i) => (
                    <tr key={row[idKey]} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,.012)', transition: 'background .12s' }}
                      onMouseEnter={e => e.currentTarget.style.background = meta.color + '08'}
                      onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,.012)'}>
                      {columns.map(c => (
                        <td key={c.key} style={{ padding: '.7rem 1.1rem', maxWidth: c.maxW || 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text)' }}>
                          {c.render ? c.render(row) : row[c.key]}
                        </td>
                      ))}
                      <td style={{ padding: '.7rem 1.1rem' }}>
                        <ActionBtns onEdit={() => openEdit(entity, row)} onDelete={() => handleDelete(entity, row[idKey])} />
                      </td>
                    </tr>
                  ))}
                  {!rows?.length && (
                    <tr>
                      <td colSpan={columns.length + 1} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                        <i className="fa-solid fa-inbox" style={{ fontSize: '1.5rem', display: 'block', marginBottom: '.5rem' }} />
                        No records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  const badge = (val, map) => {
    const { cls, label } = map[val] || { cls: 'badge-secondary', label: val };
    return <span className={`badge ${cls}`}>{label}</span>;
  };

  const statusMap = {
    pending:   { cls: 'badge-warning', label: 'Pending' },
    confirmed: { cls: 'badge-success', label: 'Confirmed' },
    cancelled: { cls: 'badge-danger',  label: 'Cancelled' },
    active:    { cls: 'badge-success', label: 'Active' },
    completed: { cls: 'badge-info',    label: 'Completed' },
    refunded:  { cls: 'badge-danger',  label: 'Refunded' },
    failed:    { cls: 'badge-danger',  label: 'Failed' },
  };

  // ── Chart data computed from loaded data ──
  const bookingStatusData = [
    { label: 'Confirmed', value: data.bookings?.filter(b => b.status === 'confirmed').length || 0, color: '#10b981' },
    { label: 'Pending',   value: data.bookings?.filter(b => b.status === 'pending').length || 0,   color: '#f59e0b' },
    { label: 'Cancelled', value: data.bookings?.filter(b => b.status === 'cancelled').length || 0, color: '#ef4444' },
  ];

  const tripStatusData = [
    { label: 'Active',    value: data.trips?.filter(t => t.status === 'active').length || 0,    color: '#10b981' },
    { label: 'Completed', value: data.trips?.filter(t => t.status === 'completed').length || 0, color: '#2563eb' },
    { label: 'Cancelled', value: data.trips?.filter(t => t.status === 'cancelled').length || 0, color: '#ef4444' },
  ];

  const paymentMethodData = (() => {
    const map = {};
    (data.payments || []).forEach(p => { map[p.payment_method] = (map[p.payment_method] || 0) + 1; });
    return Object.entries(map).map(([label, value]) => ({ label: label?.replace('_', ' ') || 'Unknown', value }));
  })();

  const topDestData = (() => {
    const map = {};
    (data.bookings || []).forEach(b => {
      if (b.destination_name) map[b.destination_name] = (map[b.destination_name] || 0) + 1;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label, value]) => ({ label, value }));
  })();

  const revenueByStatus = [
    {
      label: 'Completed',
      value: (data.payments?.filter(p => p.payment_status === 'completed').reduce((s, p) => s + Number(p.amount), 0) || 0),
      color: '#10b981',
      formatted: '$' + (data.payments?.filter(p => p.payment_status === 'completed').reduce((s, p) => s + Number(p.amount), 0) || 0).toLocaleString(),
    },
    {
      label: 'Pending',
      value: (data.payments?.filter(p => p.payment_status === 'pending').reduce((s, p) => s + Number(p.amount), 0) || 0),
      color: '#f59e0b',
      formatted: '$' + (data.payments?.filter(p => p.payment_status === 'pending').reduce((s, p) => s + Number(p.amount), 0) || 0).toLocaleString(),
    },
    {
      label: 'Refunded',
      value: (data.payments?.filter(p => p.payment_status === 'refunded').reduce((s, p) => s + Number(p.amount), 0) || 0),
      color: '#ef4444',
      formatted: '$' + (data.payments?.filter(p => p.payment_status === 'refunded').reduce((s, p) => s + Number(p.amount), 0) || 0).toLocaleString(),
    },
  ];

  return (
    <div style={{ padding: '6rem 0 5rem' }}>
      <div className="container">

        {/* ── OVERVIEW ── */}
        {tab === 'Overview' && (
          <div>
            <div style={styles.statsGrid}>
              <StatCard faIcon="fa-users"         label="Total Users"    value={data.users?.length || 0}        color="#2563eb" />
              <StatCard faIcon="fa-compass"        label="Destinations"   value={data.destinations?.length || 0}  color="#7c3aed" />
              <StatCard faIcon="fa-plane"          label="Active Trips"   value={data.trips?.filter(t => t.status === 'active').length || 0} color="#0891b2" />
              <StatCard faIcon="fa-suitcase"       label="Total Bookings" value={data.bookings?.length || 0}       color="#059669" />
              <StatCard faIcon="fa-dollar-sign"    label="Revenue"        value={'$' + (data.payments?.filter(p => p.payment_status === 'completed').reduce((s, p) => s + Number(p.amount), 0) || 0).toLocaleString()} color="#d97706" />
              <StatCard faIcon="fa-star"           label="Reviews"        value={data.reviews?.length || 0}        color="#db2777" />
              <StatCard faIcon="fa-hotel"          label="Hotels"         value={data.hotels?.length || 0}         color="#0284c7" />
              <StatCard faIcon="fa-person-hiking"  label="Guides"         value={data.guides?.length || 0}         color="#16a34a" />
            </div>

            {/* Charts */}
            <div style={styles.chartsGrid}>
              <BarChart title="Bookings by Status" icon="fa-chart-bar"   data={bookingStatusData} />
              <BarChart title="Revenue by Payment Status" icon="fa-dollar-sign" data={revenueByStatus} color="#d97706" />
              <BarChart title="Trips by Status"    icon="fa-plane"       data={tripStatusData}    color="#0891b2" />
              {topDestData.length > 0 && (
                <BarChart title="Top Destinations by Bookings" icon="fa-compass" data={topDestData} color="#7c3aed" />
              )}
              {paymentMethodData.length > 0 && (
                <BarChart title="Payments by Method" icon="fa-credit-card" data={paymentMethodData} color="#059669" />
              )}
            </div>
          </div>
        )}

        {/* ── USERS ── */}
        {tab === 'Users' && renderTable('users', [
          { key: 'user_id',    label: '#' },
          { key: 'full_name',  label: 'Name' },
          { key: 'email',      label: 'Email', maxW: '220px' },
          { key: 'phone',      label: 'Phone' },
          { key: 'role',       label: 'Role', render: r => badge(r.role, { admin: { cls: 'badge-info', label: 'Admin' }, customer: { cls: 'badge-secondary', label: 'Customer' } }) },
          { key: 'created_at', label: 'Joined', render: r => { const d = new Date(r.created_at); return isNaN(d) ? '—' : d.toLocaleDateString(); } },
        ], data.users, 'user_id', false)}

        {/* ── DESTINATIONS ── */}
        {tab === 'Destinations' && renderTable('destinations', [
          { key: 'destination_id',   label: '#' },
          { key: 'name',             label: 'Name' },
          { key: 'city',             label: 'City' },
          { key: 'country',          label: 'Country' },
          { key: 'pricePerPerson', label: 'Price/Person', render: r => { const v = r.pricePerPerson ?? r.price_per_person; return '$' + (isNaN(Number(v)) ? '—' : Number(v).toLocaleString()); } },
        ], data.destinations?.map(d => ({ ...d, destination_id: d.destinationId || d.destination_id })), 'destinationId', true)}

        {/* ── TRIPS ── */}
        {tab === 'Trips' && renderTable('trips', [
          { key: 'trip_id',          label: '#' },
          { key: 'title',            label: 'Title', maxW: '200px' },
          { key: 'destination_name', label: 'Destination' },
          { key: 'start_date',       label: 'Start',  render: r => { const d = new Date(r.start_date); return isNaN(d) ? '—' : d.toLocaleDateString(); } },
          { key: 'end_date',         label: 'End',    render: r => { const d = new Date(r.end_date);   return isNaN(d) ? '—' : d.toLocaleDateString(); } },
          { key: 'available_seats',  label: 'Seats' },
          { key: 'status',           label: 'Status', render: r => badge(r.status, statusMap) },
        ], data.trips, 'trip_id', true)}

        {/* ── BOOKINGS ── */}
        {tab === 'Bookings' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                <div style={{ width: 40, height: 40, borderRadius: '10px', background: '#05996918', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="fa-solid fa-suitcase" style={{ color: '#059669', fontSize: '1rem' }} />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Bookings</h2>
                  <span style={{ fontSize: '.75rem', color: '#94a3b8' }}>{data.bookings?.length || 0} total · {data.bookings?.filter(b => b.status === 'pending').length || 0} pending</span>
                </div>
              </div>
            </div>
            {loading.bookings ? (
              <div className="loading-page"><div className="spinner" /></div>
            ) : (
              <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '14px', boxShadow: '0 2px 10px rgba(0,0,0,.05)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.875rem' }}>
                    <thead>
                      <tr style={{ background: '#05996908', borderBottom: '2px solid #05996922' }}>
                        {['#', 'Customer', 'Trip', 'Travelers', 'Total', 'Status', 'Date', 'Actions'].map(h => (
                          <th key={h} style={{ padding: '.75rem 1.1rem', textAlign: 'left', fontWeight: 700, fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.06em', color: '#059669', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(data.bookings || []).map((row, i) => (
                        <tr key={row.booking_id}
                          style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,.012)', transition: 'background .12s' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#05996908'}
                          onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,.012)'}>
                          <td style={{ padding: '.7rem 1.1rem', color: '#94a3b8', fontSize: '.8rem' }}>{row.booking_id}</td>
                          <td style={{ padding: '.7rem 1.1rem', fontWeight: 600 }}>{row.full_name}</td>
                          <td style={{ padding: '.7rem 1.1rem', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#64748b' }}>{row.trip_title}</td>
                          <td style={{ padding: '.7rem 1.1rem' }}>{row.num_travelers}</td>
                          <td style={{ padding: '.7rem 1.1rem', fontWeight: 700, color: '#059669' }}>${Number(row.total_price).toLocaleString()}</td>
                          <td style={{ padding: '.7rem 1.1rem' }}>{badge(row.status, statusMap)}</td>
                          <td style={{ padding: '.7rem 1.1rem', color: '#64748b', fontSize: '.82rem' }}>{(() => { const d = new Date(row.booking_date); return isNaN(d) ? '—' : d.toLocaleDateString(); })()}</td>
                          <td style={{ padding: '.7rem 1.1rem' }}>
                            <div style={{ display: 'flex', gap: '.3rem', alignItems: 'center' }}>
                              {row.status === 'pending' && (
                                <>
                                  <button title="Confirm"
                                    style={{ height: 28, padding: '0 .6rem', borderRadius: 7, border: 'none', background: '#10b98118', color: '#059669', cursor: 'pointer', fontSize: '.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '.25rem' }}
                                    disabled={!!quickLoading[row.booking_id]}
                                    onClick={() => quickUpdateBooking(row.booking_id, 'confirmed')}>
                                    {quickLoading[row.booking_id] === 'confirmed'
                                      ? <i className="fa-solid fa-spinner fa-spin" />
                                      : <><i className="fa-solid fa-check" />OK</>}
                                  </button>
                                  <button title="Reject"
                                    style={{ height: 28, padding: '0 .6rem', borderRadius: 7, border: 'none', background: '#ef444418', color: '#ef4444', cursor: 'pointer', fontSize: '.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '.25rem' }}
                                    disabled={!!quickLoading[row.booking_id]}
                                    onClick={() => quickUpdateBooking(row.booking_id, 'cancelled')}>
                                    {quickLoading[row.booking_id] === 'cancelled'
                                      ? <i className="fa-solid fa-spinner fa-spin" />
                                      : <><i className="fa-solid fa-xmark" />No</>}
                                  </button>
                                </>
                              )}
                              <ActionBtns onEdit={() => openEdit('bookings', row)} onDelete={() => handleDelete('bookings', row.booking_id)} />
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!data.bookings?.length && (
                        <tr><td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                          <i className="fa-solid fa-inbox" style={{ fontSize: '1.5rem', display: 'block', marginBottom: '.5rem' }} />No bookings found
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PAYMENTS ── */}
        {tab === 'Payments' && renderTable('payments', [
          { key: 'payment_id',     label: '#' },
          { key: 'full_name',      label: 'Customer' },
          { key: 'booking_id',     label: 'Booking #' },
          { key: 'amount',         label: 'Amount', render: r => '$' + Number(r.amount).toLocaleString() },
          { key: 'payment_method', label: 'Method',  render: r => r.payment_method?.replace('_', ' ') },
          { key: 'payment_status', label: 'Status',  render: r => badge(r.payment_status, { ...statusMap, completed: { cls: 'badge-success', label: 'Completed' } }) },
          { key: 'payment_date',   label: 'Date',    render: r => { const d = new Date(r.payment_date); return isNaN(d) ? '—' : d.toLocaleDateString(); } },
        ], data.payments, 'payment_id', false)}

        {/* ── HOTELS ── */}
        {tab === 'Hotels' && renderTable('hotels', [
          { key: 'hotel_id',         label: '#' },
          { key: 'name',             label: 'Name' },
          { key: 'destination_name', label: 'Destination' },
          { key: 'address',          label: 'Address', maxW: '200px' },
          { key: 'rating',           label: 'Rating',  render: r => `${r.rating}/5` },
          { key: 'price_per_night',  label: '$/Night', render: r => '$' + Number(r.price_per_night).toLocaleString() },
        ], data.hotels, 'hotel_id', true)}

        {/* ── GUIDES ── */}
        {tab === 'Guides' && renderTable('guides', [
          { key: 'guide_id',         label: '#' },
          { key: 'full_name',        label: 'Name' },
          { key: 'languages',        label: 'Languages', maxW: '160px' },
          { key: 'experience_years', label: 'Exp. (yrs)' },
          { key: 'destination_name', label: 'Destination' },
          { key: 'contact_email',    label: 'Email', maxW: '180px' },
        ], data.guides, 'guide_id', true)}
      </div>

      {/* ── CRUD MODAL ── */}
      {modal && fields[modal.entity] && (
        <Modal title={`${modal.type === 'add' ? 'Add' : 'Edit'} ${modal.entity.slice(0, -1)}`} onClose={closeModal}>
          {formErr && <div className="alert alert-error">
            <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.5rem' }} />{formErr}
          </div>}
          <form onSubmit={handleSubmit}>
            {fields[modal.entity].map(f => (
              <Field key={f.name} {...f} value={formData[f.name] ?? ''} onChange={handleFormChange} />
            ))}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button type="submit" className="btn btn-primary">
                <i className={`fa-solid ${modal.type === 'add' ? 'fa-plus' : 'fa-floppy-disk'}`} style={{ marginRight: '.5rem' }} />
                {modal.type === 'add' ? 'Create' : 'Save Changes'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={closeModal}>
                <i className="fa-solid fa-xmark" style={{ marginRight: '.5rem' }} />Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal && !fields[modal.entity] && (
        <Modal title={`Edit ${modal.entity.slice(0, -1)}`} onClose={closeModal}>
          {formErr && <div className="alert alert-error">
            <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.5rem' }} />{formErr}
          </div>}
          <form onSubmit={handleSubmit}>
            {modal.entity === 'bookings' && (
              <>
                <Field label="Number of Travelers" name="num_travelers" type="number" value={formData.num_travelers ?? ''} onChange={handleFormChange} required />
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    Total Price ($)
                    <span style={{ fontSize: '.72rem', color: '#94a3b8', fontWeight: 400 }}>
                      <i className="fa-solid fa-calculator" style={{ marginRight: '.3rem' }} />
                      auto-calculated from travelers
                    </span>
                  </label>
                  <input name="total_price" type="number" className="form-control" value={formData.total_price ?? ''} onChange={handleFormChange} required style={{ background: '#f8fafc' }} />
                </div>
                <Field label="Status" name="status" value={formData.status || ''} onChange={handleFormChange}
                  options={[{ value: 'pending', label: 'Pending' }, { value: 'confirmed', label: 'Confirmed' }, { value: 'cancelled', label: 'Cancelled' }]} />
              </>
            )}
            {modal.entity === 'payments' && (
              <>
                <Field label="Amount ($)" name="amount" type="number" value={formData.amount ?? ''} onChange={handleFormChange} required />
                <Field label="Payment Method" name="payment_method" value={formData.payment_method || ''} onChange={handleFormChange}
                  options={[{ value: 'credit_card', label: 'Credit Card' }, { value: 'debit_card', label: 'Debit Card' }, { value: 'paypal', label: 'PayPal' }, { value: 'cash', label: 'Cash' }]} />
                <Field label="Payment Status" name="payment_status" value={formData.payment_status || ''} onChange={handleFormChange}
                  options={[{ value: 'pending', label: 'Pending' }, { value: 'completed', label: 'Completed' }, { value: 'failed', label: 'Failed' }, { value: 'refunded', label: 'Refunded' }]} />
              </>
            )}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button type="submit" className="btn btn-primary">
                <i className="fa-solid fa-floppy-disk" style={{ marginRight: '.5rem' }} />Save Changes
              </button>
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

const styles = {
  statsGrid:  { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: '1.25rem', marginBottom: '2rem' },
  chartsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px,1fr))', gap: '1.25rem', marginBottom: '2rem' },
  tableHeader:{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '.75rem' },
  tableTitle: { fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center' },
};
