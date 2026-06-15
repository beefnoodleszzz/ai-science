import crypto from 'node:crypto';

type CacheEntry<T> = {expiresAt: number; value: T};
const memoryCache = new Map<string, CacheEntry<unknown>>();

export async function executeProvider<T>(
  namespace: string,
  input: unknown,
  fn: (signal: AbortSignal) => Promise<T>,
  options: {timeoutMs?: number; ttlMs?: number; retries?: number} = {},
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? 30_000;
  const ttlMs = options.ttlMs ?? 10 * 60_000;
  const retries = options.retries ?? 2;

  const key = crypto
    .createHash('sha256')
    .update(JSON.stringify({namespace, input}))
    .digest('hex');

  const cached = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  let attempt = 0;
  while (true) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const result = await fn(controller.signal);
      memoryCache.set(key, {value: result, expiresAt: Date.now() + ttlMs});
      return result;
    } catch (error) {
      if (attempt >= retries) throw error;
      attempt += 1;
      // Exponential backoff
      await new Promise((r) => setTimeout(r, 500 * attempt));
    } finally {
      clearTimeout(timer);
    }
  }
}
