import { auth } from './firebase.ts';
import { handleStandaloneApi, isStandaloneMode } from './standalone-api.ts';

// Hold local session token strictly in memory (never localStorage or sessionStorage)
let inMemoryToken: string | null = null;

export function setSessionToken(token: string | null) {
  inMemoryToken = token;
}

export function getSessionToken(): string | null {
  return inMemoryToken;
}

export async function getActiveBearerToken(): Promise<string | null> {
  if (inMemoryToken) return inMemoryToken;
  if (isStandaloneMode() || !auth) return null;
  try {
    await auth.authStateReady();
    if (auth.currentUser) {
      return await auth.currentUser.getIdToken();
    }
  } catch {
    // ignore
  }
  return null;
}

export async function apiFetch<T = unknown>(
  url: string,
  options: RequestInit & { requireToken?: boolean } = {},
): Promise<T> {
  if (isStandaloneMode()) {
    return handleStandaloneApi<T>(url, options);
  }
  const headers = new Headers(options.headers);
  const token = await getActiveBearerToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  } else if (options.requireToken) {
    throw new Error('Bu işlem için oturum açmanız gerekiyor.');
  }
  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get('content-type') ?? '';
  if (!res.ok) {
    let errMsg = `İstek başarısız oldu (${res.status})`;
    if (contentType.includes('application/json')) {
      try {
        const body = (await res.json()) as { error?: string };
        if (body.error) errMsg = body.error;
      } catch {
        // ignore
      }
    }
    throw new Error(errMsg);
  }
  if (contentType.includes('application/json')) {
    return (await res.json()) as T;
  }
  return (await res.blob()) as unknown as T;
}
