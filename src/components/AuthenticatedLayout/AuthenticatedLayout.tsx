import styles from '@/components/AuthenticatedLayout/AuthenticatedLayout.module.css';

import { Outlet } from 'react-router-dom';
import { Suspense } from 'react';

import { Sidebar } from '@/components/Sidebar/Sidebar';
import { Loader } from '@/components/Loader/Loader';

type AuthenticatedLayoutProps = {
  fullName: string;
  onLogout: () => void;
};

export function AuthenticatedLayout({
  fullName,
  onLogout,
}: AuthenticatedLayoutProps) {
  return (
    <div className={styles.layout}>
      <Sidebar fullName={fullName} onLogout={onLogout} />

      <Suspense fallback={<Loader />}>
        <Outlet />
      </Suspense>
    </div>
  );
}
