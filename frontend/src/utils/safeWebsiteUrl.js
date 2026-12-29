export function safeWebsiteUrl(value) {
  if (!value || typeof value !== 'string') return null;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : null; } catch { return null; }
}
export function whatsappUrl(number) { return number ? `https://wa.me/${String(number).replace(/\D/g, '')}` : null; }
