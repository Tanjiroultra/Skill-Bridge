// Shared by every public AI route. All reservations are synchronous: no await
// can interleave the checks and counters within this single Node.js process.
export function createAiLimits(env = process.env, now = Date.now) {
  function setting(name, fallback, minimum = 1) {
    const raw = env[name] ?? String(fallback);
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw) < minimum) {
      throw new Error(`${name} must be an integer of at least ${minimum}.`);
    }
    return Number(raw);
  }
  const budget = setting('AI_REQUEST_BUDGET', 100, 0);
  const maxRequests = setting('AI_RATE_LIMIT_MAX_REQUESTS', 10);
  const windowMs = setting('AI_RATE_LIMIT_WINDOW_MS', 60000);
  const maxConcurrent = setting('AI_MAX_CONCURRENT_REQUESTS', 2);
  let total = 0;
  let active = 0;
  let recent = [];

  function reject(statusCode, message, retryAfter) {
    throw Object.assign(new Error(message), { statusCode, demoLimit: true, retryAfter });
  }
  return {
    reserve() {
      const time = now();
      recent = recent.filter(start => time - start < windowMs);
      if (total >= budget) reject(503, 'The public demo AI request budget has been reached. Lessons, assessments and saved exercises remain available.');
      if (recent.length >= maxRequests) reject(429, 'Too many AI requests for this demo. Please wait and try again.', Math.max(1, Math.ceil((recent[0] + windowMs - time) / 1000)));
      if (active >= maxConcurrent) reject(429, 'AI is handling other requests. Please try again shortly.', 1);
      total++;
      active++;
      recent.push(time);
      let released = false;
      return () => { if (!released) { active--; released = true; } };
    }
  };
}
