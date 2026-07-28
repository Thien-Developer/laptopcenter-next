// Rate limiter đơn giản dùng bộ nhớ trong process (phù hợp deploy 1 instance).
// Nếu sau này scale nhiều instance/serverless, cần thay bằng store dùng chung
// (Redis/Upstash) vì Map này không chia sẻ giữa các instance.

const buckets = globalThis.__rateLimitBuckets || new Map();
globalThis.__rateLimitBuckets = buckets;

// Dọn bucket hết hạn định kỳ để tránh Map phình to theo thời gian.
if (!globalThis.__rateLimitCleanupStarted) {
  globalThis.__rateLimitCleanupStarted = true;
  const interval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of buckets) {
      if (now > entry.resetAt) buckets.delete(key);
    }
  }, 10 * 60 * 1000);
  interval.unref?.();
}

function getClientIp(request) {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

/**
 * @param {Request} request
 * @param {{ key: string, limit: number, windowMs: number }} options
 * @returns {{ allowed: boolean, retryAfterSeconds: number }}
 */
export function rateLimit(request, { key, limit, windowMs }) {
  const ip = getClientIp(request);
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();

  const entry = buckets.get(bucketKey);

  if (!entry || now > entry.resetAt) {
    buckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
