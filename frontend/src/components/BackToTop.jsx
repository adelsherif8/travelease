import { useEffect, useState } from 'react';

export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={styles.btn}
      title="Back to top"
    >
      <i className="fa-solid fa-arrow-up" />
    </button>
  );
}

const styles = {
  btn: {
    position: 'fixed', bottom: '2rem', right: '2rem',
    width: 44, height: 44,
    background: '#2563eb', color: '#fff',
    border: 'none', borderRadius: '50%',
    cursor: 'pointer', zIndex: 999,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '1rem',
    boxShadow: '0 4px 16px rgba(37,99,235,.4)',
    transition: 'transform .2s',
  },
};
