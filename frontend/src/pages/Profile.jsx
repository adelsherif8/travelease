import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';

const rules = [
  { id: 'len',  label: 'At least 8 characters',         test: p => p.length >= 8 },
  { id: 'up',   label: '1 uppercase letter',             test: p => /[A-Z]/.test(p) },
  { id: 'low',  label: '1 lowercase letter',             test: p => /[a-z]/.test(p) },
  { id: 'num',  label: '1 number',                       test: p => /\d/.test(p) },
  { id: 'sym',  label: '1 special char (!@#$%^&*)',      test: p => /[!@#$%^&*]/.test(p) },
];

export default function Profile() {
  const { user, updateProfile } = useAuth();

  const [profile, setProfile]   = useState({ full_name: user?.fullName || '', phone: user?.phone || '' });
  const [profMsg,  setProfMsg]  = useState({ type: '', text: '' });
  const [profLoad, setProfLoad] = useState(false);

  const [pwForm, setPwForm]     = useState({ current_password: '', new_password: '', confirm: '' });
  const [pwMsg,   setPwMsg]     = useState({ type: '', text: '' });
  const [pwLoad,  setPwLoad]    = useState(false);
  const [showPw,  setShowPw]    = useState(false);

  const handleProfile = async e => {
    e.preventDefault();
    setProfLoad(true);
    setProfMsg({ type: '', text: '' });
    try {
      await updateProfile(profile);
      setProfMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setProfMsg({ type: 'error', text: err.response?.data?.message || 'Update failed.' });
    } finally {
      setProfLoad(false);
    }
  };

  const handlePassword = async e => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm) {
      setPwMsg({ type: 'error', text: 'New passwords do not match.' }); return;
    }
    const failed = rules.find(r => !r.test(pwForm.new_password));
    if (failed) { setPwMsg({ type: 'error', text: failed.label + ' is required.' }); return; }

    setPwLoad(true);
    setPwMsg({ type: '', text: '' });
    try {
      await api.patch('/users/change-password', { current_password: pwForm.current_password, new_password: pwForm.new_password });
      setPwMsg({ type: 'success', text: 'Password changed successfully!' });
      setPwForm({ current_password: '', new_password: '', confirm: '' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.response?.data?.message || 'Password change failed.' });
    } finally {
      setPwLoad(false);
    }
  };

  return (
    <div style={{ padding: '3rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: '700px' }}>
        <Breadcrumbs />
        <h1 className="section-title">
          <i className="fa-solid fa-circle-user" style={{ marginRight: '.6rem', color: '#2563eb' }} />
          My Profile
        </h1>

        {/* Avatar banner */}
        <div style={styles.avatarSection}>
          <div style={styles.avatar}>{user?.fullName?.charAt(0).toUpperCase()}</div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontWeight: 700, fontSize: '1.3rem' }}>{user?.fullName}</h2>
            <p style={{ color: '#64748b', fontSize: '.9rem', marginTop: '.2rem' }}>
              <i className="fa-regular fa-envelope" style={{ marginRight: '.4rem' }} />{user?.email}
            </p>
            <span className={`badge ${user?.role === 'admin' ? 'badge-info' : 'badge-secondary'}`} style={{ marginTop: '.4rem', display: 'inline-flex', alignItems: 'center', gap: '.3rem' }}>
              <i className={`fa-solid ${user?.role === 'admin' ? 'fa-shield-halved' : 'fa-user'}`} />
              {user?.role === 'admin' ? 'Administrator' : 'Customer'}
            </span>
          </div>
        </div>

        {/* Edit profile */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>
            <i className="fa-solid fa-pen-to-square" style={{ marginRight: '.5rem', color: '#2563eb' }} />
            Edit Profile
          </h2>
          {profMsg.text && (
            <div className={`alert alert-${profMsg.type === 'error' ? 'error' : 'success'}`}>
              <i className={`fa-solid ${profMsg.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`} style={{ marginRight: '.5rem' }} />
              {profMsg.text}
            </div>
          )}
          <form onSubmit={handleProfile}>
            <div className="form-group">
              <label>
                <i className="fa-solid fa-user" style={{ marginRight: '.4rem' }} />Full Name
              </label>
              <input type="text" className="form-control" value={profile.full_name}
                onChange={e => setProfile(f => ({ ...f, full_name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>
                <i className="fa-solid fa-phone" style={{ marginRight: '.4rem' }} />Phone
              </label>
              <input type="tel" className="form-control" value={profile.phone}
                onChange={e => setProfile(f => ({ ...f, phone: e.target.value }))}
                placeholder="+1-555-000-0000" />
            </div>
            <div className="form-group">
              <label>
                <i className="fa-regular fa-envelope" style={{ marginRight: '.4rem' }} />Email Address
              </label>
              <input type="email" className="form-control" value={user?.email} disabled
                style={{ background: '#f8fafc', cursor: 'not-allowed' }} />
              <p className="text-muted" style={{ marginTop: '.3rem', fontSize: '.8rem' }}>
                <i className="fa-solid fa-circle-info" style={{ marginRight: '.3rem' }} />Email cannot be changed.
              </p>
            </div>
            <button type="submit" className="btn btn-primary" disabled={profLoad}>
              {profLoad
                ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '.5rem' }} />Saving…</>
                : <><i className="fa-solid fa-floppy-disk" style={{ marginRight: '.5rem' }} />Save Changes</>
              }
            </button>
          </form>
        </div>

        {/* Change password */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>
            <i className="fa-solid fa-key" style={{ marginRight: '.5rem', color: '#7c3aed' }} />
            Change Password
          </h2>
          {pwMsg.text && (
            <div className={`alert alert-${pwMsg.type === 'error' ? 'error' : 'success'}`}>
              <i className={`fa-solid ${pwMsg.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`} style={{ marginRight: '.5rem' }} />
              {pwMsg.text}
            </div>
          )}
          <form onSubmit={handlePassword}>
            <div className="form-group">
              <label><i className="fa-solid fa-lock" style={{ marginRight: '.4rem' }} />Current Password</label>
              <input type="password" className="form-control" value={pwForm.current_password}
                onChange={e => setPwForm(f => ({ ...f, current_password: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label><i className="fa-solid fa-lock" style={{ marginRight: '.4rem' }} />New Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} className="form-control" value={pwForm.new_password}
                  onChange={e => setPwForm(f => ({ ...f, new_password: e.target.value }))} required />
                <button type="button" style={styles.eyeBtn} onClick={() => setShowPw(!showPw)}>
                  <i className={`fa-solid ${showPw ? 'fa-eye-slash' : 'fa-eye'}`} />
                </button>
              </div>
              {pwForm.new_password && (
                <div style={styles.rulesBox}>
                  {rules.map(r => (
                    <div key={r.id} style={{ ...styles.rule, color: r.test(pwForm.new_password) ? '#10b981' : '#94a3b8' }}>
                      <i className={`fa-solid ${r.test(pwForm.new_password) ? 'fa-circle-check' : 'fa-circle'}`}
                        style={{ marginRight: '.3rem', fontSize: '.7rem' }} />
                      {r.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="form-group">
              <label><i className="fa-solid fa-lock" style={{ marginRight: '.4rem' }} />Confirm New Password</label>
              <input type={showPw ? 'text' : 'password'} className="form-control" value={pwForm.confirm}
                onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))} required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={pwLoad}>
              {pwLoad
                ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '.5rem' }} />Changing…</>
                : <><i className="fa-solid fa-key" style={{ marginRight: '.5rem' }} />Change Password</>
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  avatarSection: { display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'var(--card-bg)', borderRadius: '16px', padding: '1.75rem', marginBottom: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,.06)' },
  avatar:  { width: 72, height: 72, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: 800, flexShrink: 0 },
  card:    { background: 'var(--card-bg)', borderRadius: '16px', padding: '2rem', marginBottom: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,.06)' },
  cardTitle: { fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.5rem', paddingBottom: '.75rem', borderBottom: '2px solid var(--border)', display: 'flex', alignItems: 'center' },
  eyeBtn:  { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1rem' },
  rulesBox:{ marginTop: '.5rem', padding: '.75rem', background: '#f8fafc', borderRadius: '8px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.3rem' },
  rule:    { fontSize: '.78rem', display: 'flex', alignItems: 'center' },
};
