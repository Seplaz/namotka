import logo from '@/assets/logo.svg';
import styles from '@/components/Header/Header.module.css';
import { Link } from '@/components/Link/Link';

type HeaderProps = {
  isAuthenticated: boolean;
};

export function Header({ isAuthenticated }: HeaderProps) {
  return (
    <header className={styles.header}>
      <Link to={isAuthenticated ? '/dashboard' : '/login'}>
        <img className={styles.logo} src={logo} alt="NAMOTKA" />
      </Link>
    </header>
  );
}
