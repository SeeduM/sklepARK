import styles from './AvailabilityBadge.module.css';
import { getStatus, STATUS_CLASS } from '../utils/status';

export default function AvailabilityBadge({ available }) {
  const status = getStatus(available);
  return (
    <span className={styles[STATUS_CLASS[status]]}>
      {status}
    </span>
  );
}
