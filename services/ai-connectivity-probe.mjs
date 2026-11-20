import { lookup as dnsLookup } from 'node:dns/promises';
import { request as httpsRequest } from 'node:https';
import { safeNetworkCode } from './ai-diagnostics.mjs';

// Temporary opt-in diagnostic. No credentials, inference, redirects or public route.
export function createAiConnectivityProbe({
  enabled = process.env.SKILLBRIDGE_AI_PROBE === 'true',
  lookup = dnsLookup, request = httpsRequest,
  log = line => console.log(line), timeoutMs = 3000
} = {}) {
  let started = false;
  function failure(check, error, category) {
    return { event: 'ai_connectivity_probe', check, result: 'failed',
      category: category || (['TimeoutError', 'AbortError'].includes(error?.name) ? 'timeout' : 'network'),
      networkCode: safeNetworkCode(error) };
  }
  async function dns() {
    let timer;
    try {
      await Promise.race([
        Promise.resolve().then(() => lookup('api.groq.com')),
        new Promise((_, reject) => { timer = setTimeout(() => reject({ name: 'TimeoutError' }), timeoutMs); })
      ]);
      return { event: 'ai_connectivity_probe', check: 'dns', result: 'succeeded' };
    } catch (error) { return failure('dns', error); }
    finally { clearTimeout(timer); }
  }
  function https() {
    return new Promise(resolve => {
      let settled = false;
      let req;
      const finish = record => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(record);
        req?.destroy();
      };
      const timer = setTimeout(() => finish(failure('https', { name: 'TimeoutError' })), timeoutMs);
      try {
        req = request('https://api.groq.com/openai/v1/models', { method: 'GET', headers: {}, agent: false }, response => {
          const status = response.statusCode;
          finish(Number.isInteger(status) && status >= 100 && status <= 599
            ? { event: 'ai_connectivity_probe', check: 'https', result: 'succeeded', httpStatus: status }
            : failure('https', null, 'other'));
          // Do not read, buffer or log the response body (including error bodies).
          response.destroy();
        });
        req.once('error', error => finish(failure('https', error)));
        if (settled) req.destroy(); else req.end();
      } catch (error) { finish(failure('https', error, 'other')); }
    });
  }
  return async function runOnce() {
    if (!enabled || started) return;
    started = true;
    await Promise.all([dns(), https()].map(async result => log(JSON.stringify(await result))));
  };
}
