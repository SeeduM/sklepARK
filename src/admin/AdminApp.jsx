import { useState, useCallback } from 'react';
import LoginGate from './LoginGate';
import AdminDashboard from './AdminDashboard';
import styles from './AdminApp.module.css';

export default function AdminApp() {
  const [authed, setAuthed] = useState(() => !!sessionStorage.getItem('adminPw'));
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((msg, kind = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('adminPw');
    setAuthed(false);
  }, []);

  return (
    <div className={styles.wrap}>
      {authed
        ? <AdminDashboard onLogout={logout} showToast={showToast} />
        : <LoginGate onSuccess={() => setAuthed(true)} showToast={showToast} />
      }
      <div className={styles.toasts}>
        {toasts.map(t => (
          <div key={t.id} className={`${styles.toast} ${styles[t.kind]}`}>{t.msg}</div>
        ))}
      </div>
    </div>
  );
}
