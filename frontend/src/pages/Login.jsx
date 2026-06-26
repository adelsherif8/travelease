import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login }                 = useAuth();
  const navigate                  = useNavigate();
  const location                  = useLocation();
  const from                      = location.state?.from?.pathname || '/';
  const [form, setForm]           = useState({ email: '', password: '' });
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [showPw, setShowPw]       = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      navigate(data.user?.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div className="text-center mb-2">
          <div style={styles.iconWrap}>
            <i className="fa-solid fa-plane" style={{ fontSize: '1.75rem', color: '#fff' }} />
          </div>
          <h1 style={styles.title}>Welcome Back</h1>
          <p className="text-muted">Sign in to your TravelEase account</p>
        </div>

        {error && (
          <div className="alert alert-error">
            <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '.5rem' }} />
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <div className="form-group">
            <label htmlFor="email">
              <i className="fa-regular fa-envelope" style={{ marginRight: '.4rem' }} />
              Email Address
            </label>
            <input
              id="email" name="email" type="email"
              className={`form-control${error ? ' error' : ''}`}
              placeholder="you@example.com"
              value={form.email} onChange={handle} required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">
              <i className="fa-solid fa-lock" style={{ marginRight: '.4rem' }} />
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="password" name="password"
                type={showPw ? 'text' : 'password'}
                className={`form-control${error ? ' error' : ''}`}
                placeholder="Enter your password"
                value={form.password} onChange={handle} required
              />
              <button type="button" style={styles.eyeBtn} onClick={() => setShowPw(!showPw)}>
                <i className={`fa-solid ${showPw ? 'fa-eye-slash' : 'fa-eye'}`} />
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading} style={{ marginTop: '.5rem' }}>
            {loading
              ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '.5rem' }} />Signing in…</>
              : <><i className="fa-solid fa-right-to-bracket" style={{ marginRight: '.5rem' }} />Sign In</>
            }
          </button>
        </form>

        <p className="text-center mt-2 text-muted">
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#2563eb', fontWeight: 600 }}>Create one free</Link>
        </p>

        <div style={styles.demo}>
          <p style={{ fontWeight: 600, marginBottom: '.5rem', fontSize: '.875rem' }}>
            <i className="fa-solid fa-circle-info" style={{ marginRight: '.4rem', color: '#2563eb' }} />
            Demo credentials
          </p>
          <p style={{ fontSize: '.8rem', color: '#475569' }}>
            <i className="fa-solid fa-user-shield" style={{ marginRight: '.3rem', color: '#7c3aed' }} />
            Admin: <strong>admin@travel.com</strong> / <strong>Admin@1234</strong>
          </p>
          <p style={{ fontSize: '.8rem', color: '#475569', marginTop: '.3rem' }}>
            <i className="fa-solid fa-user" style={{ marginRight: '.3rem', color: '#0891b2' }} />
            Customer: <strong>alice@example.com</strong> / <strong>Admin@1234</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:    { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', background: '#f1f5f9' },
  card:    { background: '#fff', borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '440px', boxShadow: '0 20px 40px rgba(0,0,0,.12)' },
  iconWrap:{ width: 68, height: 68, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto .75rem', boxShadow: '0 8px 20px rgba(37,99,235,.35)' },
  title:   { fontSize: '1.75rem', fontWeight: 800, marginBottom: '.25rem' },
  eyeBtn:  { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1rem' },
  demo:    { marginTop: '1.5rem', background: '#f8fafc', borderRadius: '8px', padding: '1rem', border: '1px solid #e2e8f0' },
};
