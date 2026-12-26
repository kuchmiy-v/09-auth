'use client';

import { useEffect, type ReactNode } from 'react';
import { checkSession, getMe } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';

export default function AuthProvider({ children }: { children: ReactNode }) {
  const setUser = useAuthStore((s) => s.setUser);
  const clearIsAuthenticated = useAuthStore((s) => s.clearIsAuthenticated);

  useEffect(() => {
    let active = true;

    async function verifyAuth() {
      try {
        const session = await checkSession();
        if (!session) {
          if (active) clearIsAuthenticated();
          return;
        }
        const me = await getMe();
        if (active) {
          setUser(me);
        }
      } catch {
        if (active) clearIsAuthenticated();
      }
    }

    verifyAuth();

    return () => {
      active = false;
    };
  }, [setUser, clearIsAuthenticated]);

  return <>{children}</>;
}