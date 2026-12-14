interface AttemptRecord {
  count: number;
  resetAt: number;
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_MAX_ATTEMPTS = 5;

const REGISTER_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const REGISTER_MAX_ATTEMPTS = 10;

const loginStore = new Map<string, AttemptRecord>();
const registerStore = new Map<string, AttemptRecord>();

function prune(store: Map<string, AttemptRecord>, now: number) {
  if (store.size < 500) return;
  for (const [key, rec] of store.entries()) {
    if (rec.resetAt <= now) store.delete(key);
  }
}

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  prune(loginStore, now);
  const rec = loginStore.get(key);
  if (!rec || rec.resetAt <= now) {
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (rec.count >= LOGIN_MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((rec.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  const rec = loginStore.get(key);
  if (!rec || rec.resetAt <= now) {
    loginStore.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    rec.count += 1;
  }
}

export function resetLoginRateLimit(key: string): void {
  loginStore.delete(key);
}

export function consumeRegisterRateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  prune(registerStore, now);
  const rec = registerStore.get(ip);
  if (!rec || rec.resetAt <= now) {
    registerStore.set(ip, { count: 1, resetAt: now + REGISTER_WINDOW_MS });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (rec.count >= REGISTER_MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((rec.resetAt - now) / 1000)),
    };
  }
  rec.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
