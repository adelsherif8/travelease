import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const rules = [
  { id: 'len',  label: 'At least 8 characters',         test: p => p.length >= 8 },
  { id: 'up',   label: '1 uppercase letter',             test: p => /[A-Z]/.test(p) },
  { id: 'low',  label: '1 lowercase letter',             test: p => /[a-z]/.test(p) },
  { id: 'num',  label: '1 number',                       test: p => /\d/.test(p) },
  { id: 'sym',  label: '1 special character (!@#$%^&*)', test: p => /[!@#$%^&*]/.test(p) },
];

export default function Register() {
  const { register }             = useAuth();
  const navigate                 = useNavigate();
  const [form, setForm]          = useState({ full_name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors]      = useState({});
  const [apiError, setApiError]  = useState('');
  const [loading, setLoading]    = useState(false);
  const [showPw, setShowPw]      = useState(false);

  const handle = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(err => ({ ...err, [e.target.name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.full_name.trim() || form.full_name.trim().length < 2) errs.full_name = 'Full name must be at least 2 characters.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Please enter a valid email.';
    const failedRule = rules.find(r => !r.test(form.password));
    if (failedRule) errs.password = failedRule.label + ' is required.';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match.';
    return errs;
  };

  const submit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setApiError('');
    try {
      await register({ full_name: form.full_name, email: form.email, password: form.password, phone: form.phone });
      navigate('/login', { state: { message: 'Account created! Please sign in.' } });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const pwStrength = rules.filter(r => r.test(form.password)).length;
  const strengthColor = pwStrength <= 2 ? '#ef4444' : pwStrength <= 4 ? '#f59e0b' : '#10b981';
  const strengthLabel = pwStrength <= 2 ? 'Weak' : pwStrength <= 4 ? 'Good' : 'Strong';

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div className="text-center mb-2">
          <div style={styles.iconWrap}>
            <i className="fa-solid fa-globe" style={{ fontSize: '1.75rem', color: '#fff' }} />
          </div>
          <h1 style={styles.title}>Create Your Account</h1>
          <p className="text-muted">Join TravelEase and start exploring</p>
        </div>

        {apiError && (
          <div className="alert alert-error">
            <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.5rem' }} />
            {apiError}
          </div>
        )}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>
              <i className="fa-solid fa-user" style={{ marginRight: '.4rem' }} />Full Name
            </label>
            <input name="full_name" type="text" className={`form-control${errors.full_name ? ' error' : ''}`}
              placeholder="John Smith" value={form.full_name} onChange={handle} required />
            {errors.full_name && <p className="error-msg">
              <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.3rem' }} />{errors.full_name}
            </p>}
          </div>
          <div className="form-group">
            <label>
              <i className="fa-regular fa-envelope" style={{ marginRight: '.4rem' }} />Email Address
            </label>
            <input name="email" type="email" className={`form-control${errors.email ? ' error' : ''}`}
              placeholder="you@example.com" value={form.email} onChange={handle} required />
            {errors.email && <p className="error-msg">
              <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.3rem' }} />{errors.email}
            </p>}
          </div>
          <div className="form-group">
            <label>
              <i className="fa-solid fa-phone" style={{ marginRight: '.4rem' }} />Phone
              <span className="text-muted"> (optional)</span>
            </label>
            <input name="phone" type="tel" className="form-control"
              placeholder="+1-555-000-0000" value={form.phone} onChange={handle} />
          </div>
          <div className="form-group">
            <label>
              <i className="fa-solid fa-lock" style={{ marginRight: '.4rem' }} />Password
            </label>
            <div style={{ position: 'relative' }}>
              <input name="password" type={showPw ? 'text' : 'password'}
                className={`form-control${errors.password ? ' error' : ''}`}
                placeholder="Create a strong password" value={form.password} onChange={handle} required />
              <button type="button" style={styles.eyeBtn} onClick={() => setShowPw(!showPw)}>
                <i className={`fa-solid ${showPw ? 'fa-eye-slash' : 'fa-eye'}`} />
              </button>
            </div>
            {errors.password && <p className="error-msg">
              <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.3rem' }} />{errors.password}
            </p>}
            {form.password && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', marginTop: '.5rem' }}>
                  <div style={{ flex: 1, height: 4, background: '#e2e8f0', borderRadius: 9999 }}>
                    <div style={{ width: `${(pwStrength / 5) * 100}%`, height: '100%', background: strengthColor, borderRadius: 9999, transition: 'all .3s' }} />
                  </div>
                  <span style={{ fontSize: '.75rem', fontWeight: 700, color: strengthColor }}>{strengthLabel}</span>
                </div>
                <div style={styles.rulesBox}>
                  {rules.map(r => (
                    <div key={r.id} style={{ ...styles.rule, color: r.test(form.password) ? '#10b981' : '#94a3b8' }}>
                      <i className={`fa-solid ${r.test(form.password) ? 'fa-circle-check' : 'fa-circle'}`}
                        style={{ marginRight: '.3rem', fontSize: '.7rem' }} />
                      {r.label}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="form-group">
            <label>
              <i className="fa-solid fa-lock" style={{ marginRight: '.4rem' }} />Confirm Password
            </label>
            <input name="confirm" type={showPw ? 'text' : 'password'}
              className={`form-control${errors.confirm ? ' error' : ''}`}
              placeholder="Repeat your password" value={form.confirm} onChange={handle} required />
            {errors.confirm && <p className="error-msg">
              <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.3rem' }} />{errors.confirm}
            </p>}
          </div>
          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading} style={{ marginTop: '.5rem' }}>
            {loading
              ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '.5rem' }} />Creating account…</>
              : <><i className="fa-solid fa-user-plus" style={{ marginRight: '.5rem' }} />Create Account</>
            }
          </button>
        </form>
        <p className="text-center mt-2 text-muted">
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#2563eb', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page:    { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', background: '#f1f5f9' },
  card:    { background: '#fff', borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '480px', boxShadow: '0 20px 40px rgba(0,0,0,.12)' },
  iconWrap:{ width: 68, height: 68, background: 'linear-gradient(135deg, #0891b2, #2563eb)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto .75rem', boxShadow: '0 8px 20px rgba(8,145,178,.35)' },
  title:   { fontSize: '1.75rem', fontWeight: 800, marginBottom: '.25rem' },
  eyeBtn:  { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1rem' },
  rulesBox:{ marginTop: '.5rem', padding: '.75rem', background: '#f8fafc', borderRadius: '8px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.3rem' },
  rule:    { fontSize: '.78rem', display: 'flex', alignItems: 'center' },
};
