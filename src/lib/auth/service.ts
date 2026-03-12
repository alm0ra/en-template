// Auth Service - OTP-based authentication
import type { AuthSession } from './types';
import { toEnDigits } from '@/lib/utils';

const SESSION_KEY = 'auth_session';
const TOKEN_KEY = 'auth_token';
const listeners = new Set<(session: AuthSession | null) => void>();

// Map backend error messages to user-friendly English
const ERROR_MAP: Record<string, string> = {
  'phone is required': 'Phone number is required',
  'Invalid phone number format': 'Invalid phone number format',
  'phone and token are required': 'Phone number and verification code are required',
  'No OTP requested for this phone': 'No code was sent to this number',
  'OTP expired. Request a new one.': 'Verification code expired. Please request a new one',
  'Too many attempts. Request a new OTP.': 'Too many attempts. Please request a new code',
  'Invalid OTP code': 'Invalid verification code',
  'Failed to send OTP': 'Failed to send verification code',
  'Failed to create user account': 'Failed to create user account',
  'Authentication failed': 'Authentication failed',
};

function translateError(msg: string): string {
  if (ERROR_MAP[msg]) return ERROR_MAP[msg];
  if (msg.includes('SMS integration') || msg.includes('Kavenegar'))
    return 'SMS service is not enabled. Please enable an SMS integration in site settings.';
  if (msg.includes('Rate limit') || msg.includes('Too many'))
    return 'Too many requests. Please wait a moment and try again';
  return msg;
}

function getBaseUrl(): string {
  const url = import.meta.env.VITE_API_URL || '';
  const projectId = import.meta.env.VITE_PROJECT_ID || '';
  return `${url}/functions/v1/shop/${projectId}`;
}

function notify(session: AuthSession | null) {
  listeners.forEach((fn) => fn(session));
}

export function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session: AuthSession = JSON.parse(raw);
    if (session.expires_at && Date.now() / 1000 > session.expires_at) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function saveSession(session: AuthSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem(TOKEN_KEY, session.access_token);
  notify(session);
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);
  notify(null);
}

export async function requestOtp(phone: string): Promise<{ success: boolean; message?: string }> {
  const normalizedPhone = toEnDigits(phone.trim());
  const res = await fetch(`${getBaseUrl()}/auth/otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: normalizedPhone }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(translateError(data.error || 'Failed to send OTP'));
  return data;
}

export async function verifyOtp(phone: string, token: string): Promise<AuthSession> {
  const normalizedPhone = toEnDigits(phone.trim());
  const normalizedToken = toEnDigits(token.trim());
  const res = await fetch(`${getBaseUrl()}/auth/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: normalizedPhone, token: normalizedToken }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(translateError(data.error || 'Verification failed'));

  const session: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    user: data.user,
    expires_at: data.expires_at,
  };
  saveSession(session);
  return session;
}

export function logout() {
  clearSession();
}

export function onAuthChange(callback: (session: AuthSession | null) => void): () => void {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}
