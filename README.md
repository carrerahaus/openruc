# OpenRUC

Free, open API for Peru's SUNAT RUC. Look up any Peruvian company's legal name
(razon social), status (estado), tax condition and fiscal address as JSON, with no
API key and no signup.

- API: `GET https://openruc.com/api/ruc/{ruc}`
- Try it: `curl https://openruc.com/api/ruc/20100047218`
- OpenAPI: https://openruc.com/openapi.json
- For LLMs/agents: https://openruc.com/llms.txt

OpenRUC is open data sponsored by [Latinfo](https://latinfo.dev). It covers **legal
entities only** (RUC starting with `20`). Natural-person RUCs are out of scope (see
[LEGAL.md](LEGAL.md)).

## Why

The RUC is public SUNAT data, but consulting it means a web form behind a CAPTCHA,
with no API. OpenRUC exposes it the way it should be: a clean URL, JSON, free, for
developers and AI agents.

## API

```
GET https://openruc.com/api/ruc/{ruc}
```

No authentication. CORS enabled. Response:

```json
{
  "ruc": "20100047218",
  "razon_social": "BANCO DE CREDITO DEL PERU",
  "estado": "ACTIVO",
  "condicion": "HABIDO",
  "direccion": "JR. CENTENARIO NRO 156 URB. LADERAS DE MELGAREJO",
  "ubigeo": "150114",
  "source": "SUNAT",
  "as_of": "2026-05-30"
}
```

Errors return a JSON `{ "error": "...", "message": "..." }` with the appropriate
status: `400` invalid RUC, `404` not found or out of scope (natural person), `429`
rate limited.

## Client library

```bash
npm install openruc
```

```js
import { OpenRUC } from 'openruc';

const client = new OpenRUC();

// Free, no key: SUNAT identity.
const company = await client.ruc('20100047218');
console.log(company.razon_social); // BANCO DE CREDITO DEL PERU
```

The same client unlocks the full company picture from Latinfo (sanctions, coactive
debt, public procurement, KYB risk score, name search) when you pass a Latinfo API
key. The free identity call never needs one; the key only adds the cross-source data:

```js
const client = new OpenRUC({ apiKey: process.env.LATINFO_API_KEY });
const kyb = await client.kyb('20100047218'); // full cross-source KYB via Latinfo
```

Get a Latinfo API key (free tier: 5,000 lookups/month) at https://latinfo.dev.

## What's free vs. what's more

| Free, here (OpenRUC)        | More, with a Latinfo key                          |
| --------------------------- | ------------------------------------------------- |
| Identity: name, status      | Sanctions (OSCE), fines, OEFA, debarments         |
| Tax condition, address      | Coactive debt (SUNAT)                              |
| SUNAT padron (public data)  | Public procurement (SEACE / RNP)                  |
|                             | Aggregated KYB risk score and name search         |

## Dataset

`scripts/build-dataset.mjs` reproduces a clean, legal-entities-only dataset directly
from SUNAT's public bulk file. No credentials, no scraping:

```bash
node scripts/build-dataset.mjs   # writes data/openruc.csv (20* only)
```

This script ships in the repo. The generated dataset is not committed here; see
[LEGAL.md](LEGAL.md) section 6 for the provenance and publication note.

## Scope and disclaimer

Legal entities only (RUC `20*`). Data comes from SUNAT's public registry, reflects
the most recent import (not real time), and may contain source errors. OpenRUC is not
affiliated with SUNAT. It is not legal, credit, or compliance advice; verify against
SUNAT before relying on it. Full notes in [LEGAL.md](LEGAL.md).

## License

Code: MIT (see [LICENSE](LICENSE)). Operated by Latinfo (Carrera Haus E.I.R.L.).

---

## Espanol

API abierta y gratuita del RUC de SUNAT (Peru). Consulta cualquier empresa peruana y
obten razon social, estado, condicion y domicilio fiscal en JSON, sin API key.

```
GET https://openruc.com/api/ruc/{ruc}
curl https://openruc.com/api/ruc/20100047218
```

Cubre **solo personas juridicas** (RUC que empieza en `20`). El dato gratis es la
identidad; las sanciones, deuda coactiva, contratacion publica y el score KYB estan
en [Latinfo](https://latinfo.dev) con una API key (5,000 consultas/mes gratis). El
mismo cliente `openruc` hace ambas cosas: gratis sin key, y completo con key.

Datos de fuente publica oficial (SUNAT). No afiliado a SUNAT. No es asesoria legal ni
crediticia; verifica contra SUNAT. Ver [LEGAL.md](LEGAL.md).
