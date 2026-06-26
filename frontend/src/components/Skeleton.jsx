export function SkeletonCard() {
  return (
    <div style={s.card}>
      <div style={s.img} className="skeleton" />
      <div style={{ padding: '1.25rem' }}>
        <div style={{ ...s.line, width: '60%', marginBottom: '.6rem' }} className="skeleton" />
        <div style={{ ...s.line, width: '40%', marginBottom: '1rem' }} className="skeleton" />
        <div style={{ ...s.line, width: '100%', marginBottom: '.4rem' }} className="skeleton" />
        <div style={{ ...s.line, width: '80%' }} className="skeleton" />
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div style={s.row}>
      {[80, 160, 120, 100, 80].map((w, i) => (
        <div key={i} style={{ ...s.line, width: w }} className="skeleton" />
      ))}
    </div>
  );
}

const s = {
  card: { background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,.06)' },
  img:  { height: 200 },
  line: { height: 14, borderRadius: 6 },
  row:  { display: 'flex', gap: '2rem', alignItems: 'center', padding: '.75rem 1rem', borderBottom: '1px solid #f1f5f9' },
};
