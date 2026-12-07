import styles from '@/components/Sidebar/Sidebar.module.css';

import { NavLink } from 'react-router-dom';
import { Layers, Archive, LogOut } from 'lucide-react';

type SidebarProps = {
  fullName: string;
  onLogout: () => void;
};

export function Sidebar({ fullName, onLogout }: SidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <nav className={styles.pages} aria-label="Основная навигация">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `${styles.link} ${isActive ? styles.active : ''}`
          }
        >
          <Layers size={16} />
          Намотки
        </NavLink>

        <NavLink
          to="/archive"
          className={({ isActive }) =>
            `${styles.link} ${isActive ? styles.active : ''}`
          }
        >
          <Archive size={16} />
          Архив
        </NavLink>
      </nav>

      <div className={styles.account}>
        <span className={styles.username}>{fullName}</span>

        <button
          className={styles.logout}
          type="button"
          onClick={onLogout}
          aria-label="Выйти"
          title="Выйти"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
