// Only explicit, allowlisted metadata reaches logs. Never serialize exceptions.
export function tagAiFailure(error, category, upstreamStatus) {
  return Object.assign(error, { aiFailureCategory: category, upstreamStatus });
}

function transportCategory(error) {
  return ['TimeoutError', 'AbortError'].includes(error?.name) ? 'timeout' : 'network';
}

export async function diagnosticFetch(...args) {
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
  if (!['/api/cpp/plan', '/api/cpp/review'].includes(endpoint)) return;
  const allowed = ['missing_api_key', 'upstream_http', 'timeout', 'network', 'invalid_json', 'output_validation'];
  const category = error?.demoLimit ? 'demo_limit'
    : [400, 413].includes(error?.statusCode) ? 'request_validation'
    : allowed.includes(error?.aiFailureCategory) ? error.aiFailureCategory : 'other';
  const record = { event: 'cpp_ai_failure', endpoint, category };
  if (Number.isInteger(error?.upstreamStatus) && error.upstreamStatus >= 100 && error.upstreamStatus <= 599) {
    record.upstreamStatus = error.upstreamStatus;
  }
  console.error(JSON.stringify(record));
}
