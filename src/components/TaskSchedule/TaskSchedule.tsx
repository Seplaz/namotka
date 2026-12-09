import styles from '@/components/TaskSchedule/TaskSchedule.module.css';
import { Clock3 } from 'lucide-react';
import { formatDateTime } from '@/utils/date';

type TaskScheduleProps = {
  scheduledAt: string;
};

export function TaskSchedule({ scheduledAt }: TaskScheduleProps) {
  return (
    <div className={styles.schedule}>
      <Clock3 size={16} aria-hidden="true" />
      <time dateTime={scheduledAt}>
        Позвонить {formatDateTime(scheduledAt)}
      </time>
    </div>
  );
}
