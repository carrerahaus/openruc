// OpenRUC client. Free, anonymous lookups of Peru's SUNAT RUC identity, with an
// optional upgrade to Latinfo's full company data (sanctions, debt, public
// procurement, KYB risk) by passing a Latinfo API key.
//
// Zero dependencies. Works in Node 18+, browsers, Cloudflare Workers, Deno and Bun
// (anything with a global fetch). No API key is required for the free identity call.

const OPENRUC_BASE = 'https://openruc.com';
const LATINFO_BASE = 'https://api.latinfo.dev';

function normalizeRuc(input) {
  return String(input == null ? '' : input).replace(/[\s.\-]/g, '');
}

export class OpenRUCError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = 'OpenRUCError';
    this.code = code;
    this.status = status;
  }
}

export class OpenRUC {
  constructor(options = {}) {
    this.baseUrl = options.baseUrl || OPENRUC_BASE;
    this.latinfoBaseUrl = options.latinfoBaseUrl || LATINFO_BASE;
    this.apiKey = options.apiKey || null;
    this._fetch = options.fetch || globalThis.fetch;
    if (typeof this._fetch !== 'function') {
      throw new Error('No global fetch found. Use Node 18+ or pass options.fetch.');
    }
  }

  // Free, anonymous. Returns the SUNAT identity for a legal-entity RUC (starts with 20).
  async ruc(ruc) {
    const id = normalizeRuc(ruc);
    if (!/^\d{11}$/.test(id)) throw new OpenRUCError('invalid_ruc', 'RUC must be 11 digits', 400);
    const res = await this._fetch(`${this.baseUrl}/api/ruc/${id}`, { headers: { Accept: 'application/json' } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new OpenRUCError(body.error || 'request_failed', body.message || `HTTP ${res.status}`, res.status);
    return body;
  }

  // Full cross-source KYB via Latinfo. Requires a Latinfo API key (free tier:
  // 5,000 lookups/month at https://latinfo.dev). The free identity call above
  // never needs a key; this is the optional upgrade.
  async kyb(ruc, options = {}) {
    const apiKey = options.apiKey || this.apiKey;
    if (!apiKey) {
      throw new OpenRUCError('api_key_required', 'A Latinfo API key is required for cross-source data. Get one free at https://latinfo.dev', 401);
    }
    const id = normalizeRuc(ruc);
    if (!/^\d{11}$/.test(id)) throw new OpenRUCError('invalid_ruc', 'RUC must be 11 digits', 400);
    const res = await this._fetch(`${this.latinfoBaseUrl}/pe/kyb/${id}`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${apiKey}` },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new OpenRUCError(body.error || 'request_failed', body.message || `HTTP ${res.status}`, res.status);
    return body;
  }
}

const defaultClient = new OpenRUC();

export function ruc(value) {
  return defaultClient.ruc(value);
}

export function kyb(value, options) {
  return defaultClient.kyb(value, options);
}

export default OpenRUC;
