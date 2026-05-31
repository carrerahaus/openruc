// Basic usage. Run: node examples/basic.mjs
//
// The free identity lookup needs no API key. The full KYB call reads a Latinfo
// API key from the environment (never hardcode it): LATINFO_API_KEY=... node examples/basic.mjs

import { OpenRUC } from '../index.js';

const client = new OpenRUC({ apiKey: process.env.LATINFO_API_KEY });

// 1) Free, anonymous identity lookup.
const identity = await client.ruc('20100047218');
console.log('Identity:', identity.razon_social, '-', identity.estado);

// 2) Optional: full cross-source KYB (needs a Latinfo API key).
if (process.env.LATINFO_API_KEY) {
  const full = await client.kyb('20100047218');
  console.log('Full KYB keys:', Object.keys(full));
} else {
  console.log('Set LATINFO_API_KEY to try the full KYB (free tier at https://latinfo.dev).');
}
