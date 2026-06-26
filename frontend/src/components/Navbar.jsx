import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ADMIN_TABS = [
  { key: 'Overview',     icon: 'fa-gauge-high' },
  { key: 'Users',        icon: 'fa-users' },
  { key: 'Destinations', icon: 'fa-compass' },
  { key: 'Trips',        icon: 'fa-plane' },
  { key: 'Bookings',     icon: 'fa-suitcase' },
  { key: 'Payments',     icon: 'fa-credit-card' },
  { key: 'Hotels',       icon: 'fa-hotel' },
  { key: 'Guides',       icon: 'fa-person-hiking' },
];

const NAV_LINKS = (user) => [
  ['/', 'Home', 'fa-house'],
  ['/destinations', 'Destinations', 'fa-compass'],
  ...(user ? [['/my-bookings', 'My Bookings', 'fa-suitcase']] : []),
];

export default function Navbar({ dark, setDark }) {
  const { user, logout }          = useAuth();
  const navigate                  = useNavigate();
  const location                  = useLocation();
  const [open, setOpen]           = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);
  const [scrolled, setScrolled]   = useState(false);
  const dropdownRef               = useRef(null);
  const isHome                    = location.pathname === '/';
  const isAdmin                   = user?.role === 'admin';
  const activeTab                 = new URLSearchParams(location.search).get('tab') || 'Overview';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = e => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); setOpen(false); }, [location.pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const handleLogout = () => { logout(); navigate('/'); setOpen(false); setMenuOpen(false); };

  const transparent = isHome && !scrolled && !isAdmin;

  // ── Admin navbar ──────────────────────────────────────────────────────────────
  if (isAdmin) {
    return (
      <nav style={{ background: '#0f172a', position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, boxShadow: '0 2px 12px rgba(0,0,0,.3)' }}>
        <div style={{ borderBottom: '1px solid rgba(255,255,255,.06)', padding: '0 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 52 }}>
          <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '.5rem', textDecoration: 'none' }}>
            <div style={{ width: 28, height: 28, background: '#2563eb', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fa-solid fa-plane" style={{ color: '#fff', fontSize: '.75rem' }} />
            </div>
            <span style={{ fontSize: '.95rem', fontWeight: 800, color: '#fff', letterSpacing: '-.01em' }}>
              TravelEase <span style={{ color: '#60a5fa', fontWeight: 500, fontSize: '.75rem', background: 'rgba(37,99,235,.25)', padding: '.1rem .4rem', borderRadius: '5px' }}>Admin</span>
            </span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
            <button onClick={() => setDark(!dark)}
              style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.08)', cursor: 'pointer', color: 'rgba(255,255,255,.6)', padding: '.35rem .55rem', borderRadius: '7px', fontSize: '.85rem' }}>
              <i className={`fa-solid ${dark ? 'fa-sun' : 'fa-moon'}`} />
            </button>
            <div style={{ position: 'relative' }}>
              <button onClick={() => setOpen(!open)}
                style={{ display: 'flex', alignItems: 'center', gap: '.45rem', background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: '9999px', padding: '.25rem .7rem .25rem .35rem', cursor: 'pointer' }}>
                <div style={{ width: 26, height: 26, background: '#2563eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.75rem', fontWeight: 700, color: '#fff' }}>
                  {user.fullName?.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: '.82rem', fontWeight: 600, color: '#fff' }}>{user.fullName?.split(' ')[0]}</span>
                <span style={{ fontSize: '.6rem', color: 'rgba(255,255,255,.4)' }}>▾</span>
              </button>
              {open && (
                <div style={{ position: 'absolute', right: 0, top: 'calc(100% + .5rem)', background: '#1e293b', border: '1px solid rgba(255,255,255,.08)', borderRadius: '12px', boxShadow: '0 16px 40px rgba(0,0,0,.4)', minWidth: '210px', padding: '.5rem', zIndex: 300 }}>
                  <div style={{ padding: '.5rem .75rem .65rem', display: 'flex', alignItems: 'center', gap: '.65rem' }}>
                    <div style={{ width: 36, height: 36, background: '#2563eb', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                      {user.fullName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '.88rem', color: '#fff', margin: 0 }}>{user.fullName}</p>
                      <p style={{ fontSize: '.72rem', color: '#64748b', margin: 0 }}>{user.email}</p>
                    </div>
                  </div>
                  <hr style={{ margin: '.25rem 0', borderColor: 'rgba(255,255,255,.06)' }} />
                  <button onClick={handleLogout} className="nav-dropdown-logout" style={{ color: '#f87171' }}>
                    <i className="fa-solid fa-arrow-right-from-bracket" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 2rem', gap: '.15rem', overflowX: 'auto' }}>
          {ADMIN_TABS.map(({ key, icon }) => {
            const active = activeTab === key;
            return (
              <button key={key} onClick={() => navigate(`/admin?tab=${key}`)}
                style={{ display: 'flex', alignItems: 'center', gap: '.35rem', padding: '.55rem .85rem', fontSize: '.8rem', fontWeight: active ? 700 : 500, color: active ? '#fff' : 'rgba(255,255,255,.45)', background: 'none', border: 'none', borderBottom: active ? '2px solid #3b82f6' : '2px solid transparent', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all .15s' }}>
                <i className={`fa-solid ${icon}`} style={{ fontSize: '.75rem' }} />
                {key}
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  // ── Regular navbar ─────────────────────────────────────────────────────────────
  const navBg     = transparent ? 'transparent' : 'rgba(255,255,255,0.92)';
  const navBlur   = transparent ? 'none' : 'blur(16px)';
  const navBorder = transparent ? 'none' : '1px solid rgba(0,0,0,.06)';
  const navShadow = transparent ? 'none' : '0 2px 20px rgba(0,0,0,.07)';
  const linkColor  = transparent ? 'rgba(255,255,255,.9)' : '#475569';
  const activeColor = transparent ? '#fff' : '#2563eb';
  const logoBg    = transparent ? 'rgba(255,255,255,.15)' : '#2563eb';

  return (
    <>
      <nav style={{ background: navBg, backdropFilter: navBlur, WebkitBackdropFilter: navBlur, borderBottom: navBorder, boxShadow: navShadow, position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, transition: 'all .3s' }}>
        <div className="container flex-between" style={{ height: 68 }}>

          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '.55rem', textDecoration: 'none', flexShrink: 0 }}>
            <div style={{ width: 34, height: 34, background: logoBg, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background .3s', flexShrink: 0 }}>
              <i className="fa-solid fa-plane" style={{ color: '#fff', fontSize: '.85rem' }} />
            </div>
            <span style={{ fontSize: '1.2rem', fontWeight: 900, letterSpacing: '-.03em', color: transparent ? '#fff' : '#1e293b', transition: 'color .3s' }}>
              Travel<span style={{ color: transparent ? 'rgba(255,255,255,.7)' : '#2563eb' }}>Ease</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="nav-desktop-links">
            {NAV_LINKS(user).map(([to, label, icon]) => (
              <NavLink key={to} to={to} style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '.35rem',
                fontSize: '.875rem', fontWeight: isActive ? 700 : 500,
                textDecoration: 'none', padding: '.45rem .85rem', borderRadius: '10px',
                transition: 'all .18s', cursor: 'pointer',
                color: isActive ? activeColor : linkColor,
                background: isActive ? (transparent ? 'rgba(255,255,255,.15)' : '#eff6ff') : 'transparent',
              })}>
                <i className={`fa-solid ${icon}`} style={{ fontSize: '.75rem' }} />
                {label}
              </NavLink>
            ))}
          </div>

          {/* Desktop right */}
          <div className="nav-desktop-right">
            <button onClick={() => setDark(!dark)} title="Toggle dark mode"
              style={{ width: 36, height: 36, borderRadius: '10px', border: transparent ? '1px solid rgba(255,255,255,.2)' : '1px solid #e2e8f0', background: transparent ? 'rgba(255,255,255,.1)' : '#f8fafc', cursor: 'pointer', color: transparent ? '#fff' : '#64748b', fontSize: '.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}>
              <i className={`fa-solid ${dark ? 'fa-sun' : 'fa-moon'}`} />
            </button>

            {user ? (
              <div ref={dropdownRef} style={{ position: 'relative' }}>
                <button onClick={() => setOpen(!open)}
                  style={{ display: 'flex', alignItems: 'center', gap: '.5rem', background: transparent ? 'rgba(255,255,255,.12)' : '#f1f5f9', border: transparent ? '1px solid rgba(255,255,255,.2)' : '1px solid #e2e8f0', borderRadius: '12px', padding: '.35rem .7rem .35rem .35rem', cursor: 'pointer', transition: 'all .2s' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '8px', background: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.85rem', fontWeight: 800, color: '#fff', flexShrink: 0 }}>
                    {user.fullName?.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '.85rem', fontWeight: 600, color: transparent ? '#fff' : '#1e293b' }}>{user.fullName?.split(' ')[0]}</span>
                  <i className="fa-solid fa-chevron-down" style={{ fontSize: '.6rem', color: transparent ? 'rgba(255,255,255,.6)' : '#94a3b8', transition: 'transform .2s', transform: open ? 'rotate(180deg)' : 'none' }} />
                </button>
                {open && (
                  <div style={{ position: 'absolute', right: 0, top: 'calc(100% + .6rem)', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 20px 50px rgba(0,0,0,.15)', minWidth: '220px', padding: '.5rem', zIndex: 300 }}>
                    <div style={{ padding: '.65rem .85rem .8rem', display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                      <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg,#2563eb,#0891b2)', color: '#fff', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', flexShrink: 0 }}>
                        {user.fullName?.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontWeight: 700, fontSize: '.9rem', margin: 0, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.fullName}</p>
                        <p style={{ fontSize: '.72rem', color: '#94a3b8', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</p>
                      </div>
                    </div>
                    <hr style={{ margin: '.25rem 0', border: 'none', borderTop: '1px solid #f1f5f9' }} />
                    {[
                      { icon: 'fa-user',     label: 'My Profile',   to: '/profile' },
                      { icon: 'fa-suitcase', label: 'My Bookings',  to: '/my-bookings' },
                    ].map(({ icon, label, to }) => (
                      <Link key={to} to={to} className="nav-dropdown-item" onClick={() => setOpen(false)}>
                        <div style={{ width: 28, height: 28, background: '#eff6ff', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <i className={`fa-solid ${icon}`} style={{ fontSize: '.75rem', color: '#2563eb' }} />
                        </div>
                        {label}
                      </Link>
                    ))}
                    <hr style={{ margin: '.25rem 0', border: 'none', borderTop: '1px solid #f1f5f9' }} />
                    <button onClick={handleLogout} className="nav-dropdown-logout">
                      <div style={{ width: 28, height: 28, background: '#fef2f2', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <i className="fa-solid fa-arrow-right-from-bracket" style={{ fontSize: '.75rem', color: '#ef4444' }} />
                      </div>
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
                <Link to="/login"
                  style={{ fontSize: '.875rem', fontWeight: 600, textDecoration: 'none', padding: '.45rem .85rem', borderRadius: '10px', color: transparent ? 'rgba(255,255,255,.85)' : '#475569', transition: 'all .18s' }}>
                  Sign In
                </Link>
                <Link to="/register"
                  style={{ display: 'flex', alignItems: 'center', gap: '.35rem', fontSize: '.875rem', fontWeight: 700, textDecoration: 'none', padding: '.45rem 1rem', borderRadius: '10px', background: transparent ? 'rgba(255,255,255,.18)' : '#2563eb', color: '#fff', border: transparent ? '1px solid rgba(255,255,255,.3)' : 'none', backdropFilter: 'blur(8px)', transition: 'all .18s' }}>
                  <i className="fa-solid fa-rocket" style={{ fontSize: '.75rem' }} />Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile right: dark toggle + hamburger */}
          <div className="nav-mobile-right">
            <button onClick={() => setDark(!dark)}
              style={{ width: 36, height: 36, borderRadius: '10px', border: transparent ? '1px solid rgba(255,255,255,.25)' : '1px solid #e2e8f0', background: transparent ? 'rgba(255,255,255,.12)' : '#f8fafc', cursor: 'pointer', color: transparent ? '#fff' : '#64748b', fontSize: '.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className={`fa-solid ${dark ? 'fa-sun' : 'fa-moon'}`} />
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)}
              style={{ width: 36, height: 36, borderRadius: '10px', border: transparent ? '1px solid rgba(255,255,255,.25)' : '1px solid #e2e8f0', background: menuOpen ? '#2563eb' : (transparent ? 'rgba(255,255,255,.12)' : '#f8fafc'), cursor: 'pointer', color: menuOpen ? '#fff' : (transparent ? '#fff' : '#1e293b'), fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}>
              <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'}`} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div className="mobile-menu-overlay" onClick={() => setMenuOpen(false)}>
          <div className="mobile-menu" onClick={e => e.stopPropagation()}>

            {/* User info (if logged in) */}
            {user && (
              <div style={{ padding: '1.25rem 1.25rem 1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '.85rem' }}>
                <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#2563eb,#0891b2)', color: '#fff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem', flexShrink: 0 }}>
                  {user.fullName?.charAt(0).toUpperCase()}
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: '.95rem', margin: 0, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.fullName}</p>
                  <p style={{ fontSize: '.75rem', color: '#94a3b8', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</p>
                </div>
              </div>
            )}

            {/* Nav links */}
            <div style={{ padding: '.75rem .75rem' }}>
              {NAV_LINKS(user).map(([to, label, icon]) => (
                <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}
                  style={({ isActive }) => ({
                    display: 'flex', alignItems: 'center', gap: '.75rem',
                    padding: '.75rem 1rem', borderRadius: '12px', marginBottom: '.25rem',
                    fontSize: '.95rem', fontWeight: isActive ? 700 : 500,
                    color: isActive ? '#2563eb' : '#334155',
                    background: isActive ? '#eff6ff' : 'transparent',
                    textDecoration: 'none',
                  })}>
                  <div style={{ width: 34, height: 34, background: '#f1f5f9', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <i className={`fa-solid ${icon}`} style={{ fontSize: '.8rem', color: '#2563eb' }} />
                  </div>
                  {label}
                </NavLink>
              ))}

              {user && (
                <>
                  <NavLink to="/profile" onClick={() => setMenuOpen(false)}
                    style={({ isActive }) => ({ display: 'flex', alignItems: 'center', gap: '.75rem', padding: '.75rem 1rem', borderRadius: '12px', marginBottom: '.25rem', fontSize: '.95rem', fontWeight: isActive ? 700 : 500, color: isActive ? '#2563eb' : '#334155', background: isActive ? '#eff6ff' : 'transparent', textDecoration: 'none' })}>
                    <div style={{ width: 34, height: 34, background: '#f1f5f9', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <i className="fa-solid fa-user" style={{ fontSize: '.8rem', color: '#2563eb' }} />
                    </div>
                    My Profile
                  </NavLink>
                </>
              )}
            </div>

            {/* Bottom actions */}
            <div style={{ padding: '.75rem 1.5rem 1.5rem', borderTop: '1px solid #f1f5f9', marginTop: 'auto' }}>
              {user ? (
                <button onClick={handleLogout}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.6rem', width: '100%', padding: '.8rem', borderRadius: '12px', background: '#fef2f2', border: 'none', color: '#ef4444', fontWeight: 700, fontSize: '.9rem', cursor: 'pointer', fontFamily: 'inherit' }}>
                  <i className="fa-solid fa-arrow-right-from-bracket" />Sign Out
                </button>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem' }}>
                  <Link to="/login" onClick={() => setMenuOpen(false)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '.8rem', borderRadius: '12px', border: '1.5px solid #e2e8f0', color: '#334155', fontWeight: 600, fontSize: '.9rem', textDecoration: 'none' }}>
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.5rem', padding: '.8rem', borderRadius: '12px', background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: '.9rem', textDecoration: 'none' }}>
                    <i className="fa-solid fa-rocket" style={{ fontSize: '.8rem' }} />Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
