const timeoutMs = 5000;
const inFlight = new Map();

function baseUrl() {
  return String(process.env.ADMIN_API_BASE_URL || '').replace(/\/+$/, '');
}

export async function getAdminWebsiteContent(resource) {
  if (inFlight.has(resource)) return inFlight.get(resource);
  const request = fetchContent(resource).finally(() => inFlight.delete(resource));
  inFlight.set(resource, request);
  return request;
}

async function fetchContent(resource) {
  const upstream = baseUrl();
  if (!upstream) throw Object.assign(new Error('Website content service unavailable'), { status: 503 });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${upstream}/api/website/${resource}`, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) throw Object.assign(new Error('Website content service unavailable'), { status: 502 });
    const body = await response.json();
    if (!body || body.success !== true || !Object.hasOwn(body, 'data')) throw Object.assign(new Error('Website content service unavailable'), { status: 502 });
    return body.data;
  } catch (error) {
    if (error.message === 'Website content service unavailable') throw error;
    throw Object.assign(new Error('Website content service unavailable'), { status: 503 });
  } finally { clearTimeout(timer); }
}
