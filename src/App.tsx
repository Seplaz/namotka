import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import {
  getUserProfile,
  formatFullName,
  hasActiveAccess,
  type UserProfile,
} from '@/services/profileService';

import { Header } from '@/components/Header/Header';
import { Loader } from './components/Loader/Loader';
import { AuthenticatedLayout } from '@/components/AuthenticatedLayout/AuthenticatedLayout';

const LoginPage = lazy(() =>
  import('@/pages/LoginPage/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
);

const RegisterPage = lazy(() =>
  import('@/pages/RegisterPage/RegisterPage').then((module) => ({
    default: module.RegisterPage,
  })),
);

const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
);

const ArchivePage = lazy(() =>
  import('@/pages/ArchivePage/ArchivePage').then((module) => ({
    default: module.ArchivePage,
  })),
);

const AccessRestrictedPage = lazy(() =>
  import('@/pages/AccessRestrictedPage/AccessRestrictedPage').then(
    (module) => ({
      default: module.AccessRestrictedPage,
    }),
  ),
);

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileError, setProfileError] = useState(false);
  const [loading, setLoading] = useState(true);

  const profileRequestId = useRef(0);
  const authEventId = useRef(0);
  const currentProfileUserId = useRef<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile(userId: string) {
      const isInitialProfileLoad = currentProfileUserId.current !== userId;

      const requestIdAtStart = ++profileRequestId.current;

      if (isInitialProfileLoad) {
        setProfile(null);
        setProfileError(false);
        setLoading(true);
      }

      try {
        const loadedProfile = await getUserProfile(userId);

        const isCurrentRequest =
          isMounted && requestIdAtStart === profileRequestId.current;

        if (!isCurrentRequest) return;

        currentProfileUserId.current = userId;
        setProfile(loadedProfile);
        setProfileError(false);
      } catch (error) {
        console.error('Ошибка загрузки профиля:', error);

        const isCurrentRequest =
          isMounted && requestIdAtStart === profileRequestId.current;

        if (!isCurrentRequest) return;

        if (isInitialProfileLoad) {
          setProfileError(true);
        }
      } finally {
        const isCurrentRequest =
          isMounted && requestIdAtStart === profileRequestId.current;

        if (isCurrentRequest && isInitialProfileLoad) {
          setLoading(false);
        }
      }
    }

    async function initializeSession() {
      const authEventIdAtStart = authEventId.current;

      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (!isMounted || authEventIdAtStart !== authEventId.current) {
          return;
        }

        setSession(data.session);

        if (data.session) {
          await loadProfile(data.session.user.id);
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error('Ошибка проверки сессии:', error);

        if (isMounted && authEventIdAtStart === authEventId.current) {
          setLoading(false);
        }
      }
    }

    void initializeSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      authEventId.current += 1;
      const currentAuthEventId = authEventId.current;

      setSession(newSession);
      profileRequestId.current += 1;

      if (!newSession) {
        currentProfileUserId.current = null;
        setProfile(null);
        setProfileError(false);
        setLoading(false);
        return;
      }

      if (
        event === 'INITIAL_SESSION' ||
        event === 'SIGNED_IN' ||
        event === 'USER_UPDATED'
      ) {
        queueMicrotask(() => {
          if (!isMounted || currentAuthEventId !== authEventId.current) {
            return;
          }

          void loadProfile(newSession.user.id);
        });
      }
    });

    return () => {
      isMounted = false;
      profileRequestId.current += 1;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Ошибка выхода:', error.message);
    }
  }

  const hasAccess = profile ? hasActiveAccess(profile) : false;
  const isAuthenticated = Boolean(session) && hasAccess;

  let accessMessage = '';

  if (profileError) {
    accessMessage = 'Не удалось загрузить профиль. Попробуйте войти снова.';
  } else if (profile?.status === 'pending') {
    accessMessage = 'Ваша учётная запись ожидает подтверждения администратора.';
  } else if (profile?.status === 'blocked') {
    accessMessage =
      'Ваша учётная запись заблокирована. Обратитесь к администратору.';
  } else if (profile && !hasAccess) {
    accessMessage = 'У вашей учётной записи нет доступа к CRM.';
  }

  const userId = session?.user.id;

  return (
    <>
      <Header isAuthenticated={isAuthenticated} />

      {loading ? (
        <Loader />
      ) : (
        <Suspense fallback={<Loader />}>
          {session && !hasAccess ? (
            <AccessRestrictedPage
              message={accessMessage}
              onLogout={handleLogout}
            />
          ) : (
            <Routes>
              <Route
                path="/login"
                element={
                  isAuthenticated ? (
                    <Navigate to="/dashboard" replace />
                  ) : (
                    <LoginPage />
                  )
                }
              />

              <Route
                path="/register"
                element={
                  isAuthenticated ? (
                    <Navigate to="/dashboard" replace />
                  ) : (
                    <RegisterPage />
                  )
                }
              />

              <Route
                element={
                  isAuthenticated && userId ? (
                    <AuthenticatedLayout
                      fullName={profile ? formatFullName(profile) : ''}
                      onLogout={handleLogout}
                    />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              >
                <Route
                  path="/dashboard"
                  element={
                    userId ? (
                      <DashboardPage userId={userId} />
                    ) : (
                      <Navigate to="/login" replace />
                    )
                  }
                />

                <Route
                  path="/archive"
                  element={
                    userId ? (
                      <ArchivePage userId={userId} />
                    ) : (
                      <Navigate to="/login" replace />
                    )
                  }
                />
              </Route>

              <Route
                path="/"
                element={
                  <Navigate
                    to={isAuthenticated ? '/dashboard' : '/login'}
                    replace
                  />
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </Suspense>
      )}
    </>
  );
}

export default App;
