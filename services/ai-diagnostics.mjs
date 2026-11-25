// Only explicit, allowlisted metadata reaches logs. Never serialize exceptions.
export function tagAiFailure(error, category, upstreamStatus) {
  return Object.assign(error, { aiFailureCategory: category, upstreamStatus });
}

function transportCategory(error) {
  return ['TimeoutError', 'AbortError'].includes(error?.name) ? 'timeout' : 'network';
}

const NETWORK_CODES = new Set([
  'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED',
  'ENETUNREACH', 'EHOSTUNREACH', 'EPROTO', 'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT', 'UND_ERR_SOCKET',
  'CERT_HAS_EXPIRED', 'CERT_NOT_YET_VALID', 'CERT_REVOKED', 'CERT_UNTRUSTED',
  'DEPTH_ZERO_SELF_SIGNED_CERT', 'SELF_SIGNED_CERT_IN_CHAIN',
  'UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'UNABLE_TO_GET_ISSUER_CERT',
  'UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'ERR_TLS_CERT_ALTNAME_INVALID',
  'ERR_TLS_CERT_SIGNATURE_ALGORITHM_UNSUPPORTED'
]);

// Read only own data properties: do not invoke getters, stringify values, or
// inspect messages. Bound traversal and skip cycles, including AggregateError.
function ownValue(value, key) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  try { return Object.getOwnPropertyDescriptor(value, key)?.value; }
  catch { return undefined; }
}

export function safeNetworkCode(error) {
  const queue = [error];
  const seen = new Set();
  for (let index = 0; index < queue.length && index < 32; index++) {
    const current = queue[index];
    if (!current || seen.has(current)) continue;
    seen.add(current);
    const code = ownValue(current, 'code');
    if (typeof code === 'string' && NETWORK_CODES.has(code)) return code;
    const cause = ownValue(current, 'cause');
    if (cause && queue.length < 32) queue.push(cause);
    const errors = ownValue(current, 'errors');
    // Node's aggregate connection errors store their individual causes here.
    const length = ownValue(errors, 'length');
    if (Number.isInteger(length) && length >= 0) {
      for (let i = 0; i < Math.min(length, 8) && queue.length < 32; i++) {
        const nested = ownValue(errors, String(i));
        if (nested) queue.push(nested);
      }
    }
  }
  return 'unknown';
}

export async function diagnosticFetch(...args) {
  // Native fetch can reject invalid headers/options before opening a connection.
  // Validate separately so these errors are not mislabeled as transport failures.
  try { new Request(...args); }
  catch (error) { throw tagAiFailure(error, 'request_preparation'); }
  try { return await fetch(...args); }
  catch (error) { throw tagAiFailure(error, transportCategory(error)); }
}

export async function diagnosticResponseJson(response) {
  try { return await response.json(); }
  catch (error) {
    throw tagAiFailure(error, error instanceof SyntaxError ? 'invalid_json' : transportCategory(error), response.status);
  }
}

export function logCppAiFailure(endpoint, error) {
  if (!['/api/cpp/plan', '/api/cpp/review', '/api/cpp/tutor'].includes(endpoint)) return;
  const allowed = ['missing_api_key', 'upstream_http', 'timeout', 'network', 'invalid_json', 'output_validation', 'request_preparation'];
  const category = error?.demoLimit ? 'demo_limit'
    : [400, 413].includes(error?.statusCode) ? 'request_validation'
    : allowed.includes(error?.aiFailureCategory) ? error.aiFailureCategory : 'other';
  const record = { event: 'cpp_ai_failure', endpoint, category };
  if (category === 'network' || category === 'timeout') record.networkCode = safeNetworkCode(error);
  if (Number.isInteger(error?.upstreamStatus) && error.upstreamStatus >= 100 && error.upstreamStatus <= 599) {
    record.upstreamStatus = error.upstreamStatus;
  }
  console.error(JSON.stringify(record));
}
