// useAuth Hook - OTP authentication with React state
import { useState, useEffect, useCallback } from 'react';
import type { AuthSession, AuthUser } from '@/lib/auth/types';
import { isDemoMode } from '@/lib/demo-data';
import {
  getSession,
  requestOtp,
  verifyOtp,
  logout as doLogout,
  onAuthChange,
} from '@/lib/auth/service';

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(getSession);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isDemoMode()) {
    return {
      user: { id: 'demo-user', phone: '+1 555 0123', email: 'demo@fardino.com' } as AuthUser,
      session: { access_token: 'demo-token', user: { id: 'demo-user', phone: '+1 555 0123', email: 'demo@fardino.com' } } as AuthSession,
      isAuthenticated: true,
      isLoading: false,
      error: null,
      login: async () => {},
      verifyOtp: async () => true as any,
      logout: () => {},
    };
  }

  useEffect(() => {
    return onAuthChange(setSession);
  }, []);

  const login = useCallback(async (phone: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await requestOtp(phone);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send code';
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verify = useCallback(async (phone: string, token: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const s = await verifyOtp(phone, token);
      return s;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid verification code';
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    doLogout();
  }, []);

  return {
    user: session?.user as AuthUser | null,
    session,
    isAuthenticated: session !== null,
    isLoading,
    error,
    login,
    verifyOtp: verify,
    logout,
  };
}

export default useAuth;
