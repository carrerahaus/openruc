export interface RucIdentity {
  ruc: string;
  razon_social: string | null;
  estado: string | null;
  condicion: string | null;
  direccion: string | null;
  ubigeo: string | null;
  source: string;
  as_of: string | null;
  _more?: {
    message: string;
    kyb: string;
    get_api_key: string;
  };
}

export interface OpenRUCOptions {
  /** Base URL for the free OpenRUC API. Defaults to https://openruc.com */
  baseUrl?: string;
  /** Base URL for Latinfo (used by kyb()). Defaults to https://api.latinfo.dev */
  latinfoBaseUrl?: string;
  /** Latinfo API key, used by kyb(). Not needed for the free ruc() call. */
  apiKey?: string;
  /** fetch implementation. Defaults to globalThis.fetch (Node 18+, browsers, Workers). */
  fetch?: typeof fetch;
}

export class OpenRUCError extends Error {
  code: string;
  status: number;
}

export class OpenRUC {
  constructor(options?: OpenRUCOptions);
  /** Free, anonymous SUNAT identity for a legal-entity RUC (20*). */
  ruc(ruc: string): Promise<RucIdentity>;
  /** Full cross-source KYB via Latinfo. Requires a Latinfo API key. */
  kyb(ruc: string, options?: { apiKey?: string }): Promise<unknown>;
}

export function ruc(ruc: string): Promise<RucIdentity>;
export function kyb(ruc: string, options?: { apiKey?: string }): Promise<unknown>;

export default OpenRUC;
