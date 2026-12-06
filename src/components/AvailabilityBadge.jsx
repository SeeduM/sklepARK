import styles from './AvailabilityBadge.module.css';
import { isAvailable } from '../utils/availability';

export default function AvailabilityBadge({ available }) {
  const ok = isAvailable(available);
  return (
    <span className={ok ? styles.available : styles.unavailable}>
      {ok ? 'Dostępny' : 'Niedostępny'}
    </span>
  );
}
