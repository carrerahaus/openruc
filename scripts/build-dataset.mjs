// Build the OpenRUC dataset from SUNAT's public "Padron Reducido RUC" file.
//
// Downloads the public bulk file, keeps LEGAL ENTITIES ONLY (RUC starting with 20),
// and writes a clean UTF-8 CSV. Natural-person RUCs (10*) are dropped by construction
// (see LEGAL.md: Ley 29733 / legal-entities-only posture).
//
// No credentials, no scraping. Uses only SUNAT's public download URL.
// Requires: Node 18+ and the system `unzip` command.
//
// Usage:
//   node scripts/build-dataset.mjs            # writes data/openruc.csv
//   node scripts/build-dataset.mjs out.csv    # custom output path

import { mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const SOURCE_URL = 'https://www.sunat.gob.pe/descargaPRR/padron_reducido_ruc.zip';
const OUT = process.argv[2] || path.join('data', 'openruc.csv');
const WORK = path.join('data', '_work');

// Field order in SUNAT's pipe-delimited file (no header).
// 0 ruc | 1 razon_social | 2 estado | 3 condicion | 4 ubigeo | 5 tipo_via |
// 6 nombre_via | 7 codigo_zona | 8 tipo_zona | 9 numero | 10 interior | 11 lote |
// 12 departamento | 13 manzana | 14 kilometro
const COL = { ruc: 0, razon_social: 1, estado: 2, condicion: 3, ubigeo: 4 };

function clean(s) {
  const v = (s || '').trim();
  return v === '-' ? '' : v;
}

function address(parts) {
  const seg = [];
  const push = (v) => { const c = clean(v); if (c) seg.push(c); };
  push(parts[5]); push(parts[6]);                       // tipo_via, nombre_via
  if (clean(parts[9])) seg.push('NRO ' + clean(parts[9]));
  if (clean(parts[10])) seg.push('INT ' + clean(parts[10]));
  if (clean(parts[11])) seg.push('LOTE ' + clean(parts[11]));
  if (clean(parts[13])) seg.push('MZ ' + clean(parts[13]));
  push(parts[7]); push(parts[8]);                       // codigo_zona, tipo_zona
  if (clean(parts[14])) seg.push('KM ' + clean(parts[14]));
  return seg.join(' ');
}

function csvField(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

async function main() {
  await mkdir(WORK, { recursive: true });
  const zipPath = path.join(WORK, 'padron.zip');

  console.error('Downloading SUNAT public padron ...');
  const res = await fetch(SOURCE_URL);
  if (!res.ok || !res.body) throw new Error(`Download failed: HTTP ${res.status}`);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(zipPath));

  console.error('Unzipping ...');
  execFileSync('unzip', ['-o', zipPath, '-d', WORK], { stdio: 'ignore' });

  // The archive contains one .txt; find it.
  const { readdirSync } = await import('node:fs');
  const txt = readdirSync(WORK).find((f) => f.toLowerCase().endsWith('.txt'));
  if (!txt) throw new Error('No .txt found in archive');

  console.error('Parsing (latin1) and filtering to legal entities (20*) ...');
  const raw = await readFile(path.join(WORK, txt), 'latin1');
  const lines = raw.split(/\r?\n/);

  await mkdir(path.dirname(OUT), { recursive: true });
  const rows = ['ruc,razon_social,estado,condicion,direccion,ubigeo'];
  let kept = 0, skipped = 0;

  for (const line of lines) {
    if (!line) continue;
    const p = line.split('|');
    const ruc = clean(p[COL.ruc]);
    // Legal entities only. Drops natural persons (10*) and malformed rows.
    if (!/^20\d{9}$/.test(ruc)) { skipped++; continue; }
    rows.push([
      ruc,
      clean(p[COL.razon_social]),
      clean(p[COL.estado]),
      clean(p[COL.condicion]),
      address(p),
      clean(p[COL.ubigeo]),
    ].map(csvField).join(','));
    kept++;
  }

  await writeFile(OUT, rows.join('\n') + '\n', 'utf8');
  await rm(WORK, { recursive: true, force: true });
  console.error(`Done. ${kept.toLocaleString()} legal entities written to ${OUT} (${skipped.toLocaleString()} non-20* rows skipped).`);
}

main().catch((e) => { console.error('Error:', e.message); process.exit(1); });
