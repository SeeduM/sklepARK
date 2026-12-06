import { useState } from 'react';
import { login } from './adminApi';
import styles from './LoginGate.module.css';

export default function LoginGate({ onSuccess, showToast }) {
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!pw || busy) return;
    setBusy(true);
    setErr('');
    try {
      const ok = await login(pw);
      if (ok) {
        sessionStorage.setItem('adminPw', pw);
        onSuccess();
      } else {
        setErr('Błędne hasło. Spróbuj ponownie.');
      }
    } catch (e2) {
      setErr('Problem z połączeniem: ' + e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.screen}>
      <form className={styles.box} onSubmit={submit}>
        <h1 className={styles.title}>ARK Shop — Panel</h1>
        <p className={styles.sub}>Zaloguj się, żeby zarządzać ofertą.</p>
        <input
          type="password"
          className={styles.input}
          placeholder="Hasło"
          value={pw}
          onChange={e => setPw(e.target.value)}
          autoFocus
        />
        {err && <div className={styles.error}>{err}</div>}
        <button type="submit" className={styles.btn} disabled={busy || !pw}>
          {busy ? 'Logowanie…' : 'Zaloguj'}
        </button>
      </form>
    </div>
  );
}
