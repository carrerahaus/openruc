# Legal and data-provenance notes

OpenRUC is operated by Latinfo (Carrera Haus E.I.R.L., RUC 20615095037) and exposes
public Peruvian business-registry data. This document records the legal evaluation
behind what this repository publishes. It is an internal evaluation, not legal advice.

## 1. Data source

All identity data originates from SUNAT's public bulk file "Padron Reducido RUC":

    https://www.sunat.gob.pe/descargaPRR/padron_reducido_ruc.zip

This file is published openly by SUNAT for general download. The reproduction script
in `scripts/build-dataset.mjs` downloads that public file and transforms it; it adds
no private or scraped data.

## 2. Scope: legal entities only

OpenRUC and any dataset published here are restricted to LEGAL ENTITIES, i.e. RUC
numbers beginning with `20`. Natural-person RUCs (`10*`) are excluded by construction.

Reasons:

- Personal data of natural persons is protected under Peru's Ley 29733 (Proteccion
  de Datos Personales). Publishing it would create a data-protection obligation and
  is out of scope for this project.
- Latinfo's entire posture is "legal entities only", which keeps it outside the scope
  of personal-data protection regimes. The dataset and the API must preserve that.

Why `20*` is clean: a legal entity's `razon social` and fiscal domicile are public
registry facts about the entity, not personal data of an individual. This is the same
basis on which public company registries (e.g. OpenCorporates) operate.

## 3. No affiliation with SUNAT

OpenRUC is not affiliated with, endorsed by, or operated by SUNAT or any government
body. SUNAT names and marks are used only to identify the public data source. The
visual identity intentionally does not reproduce SUNAT's logo or official branding.

## 4. Intellectual property

Facts contained in a public registry (a RUC number, a legal name, a status) are not
copyrightable. The code in this repository is licensed under MIT (see `LICENSE`). Any
published dataset is a redistribution of public facts; it carries the provenance and
disclaimer in this document and claims no ownership over the underlying facts.

## 5. Disclaimer

Data reflects the most recent import of SUNAT's public file, not SUNAT's real-time
systems, and may contain errors present at the source. It does not constitute legal,
credit, or compliance advice. Users are responsible for verifying information against
SUNAT before relying on it for legal, financial, or regulatory decisions.

## 6. Open item for project counsel

Publishing a downloadable BULK DATASET is a broader action than serving per-RUC API
lookups. Before the dataset artifact (the output of `scripts/build-dataset.mjs`) is
published in this repository's releases or elsewhere, it should be reviewed and signed
off by project counsel. The API client and documentation in this repository carry no
such exposure and can ship independently. Until that sign-off, this repository ships
the reproduction SCRIPT (which anyone can run against SUNAT's public file) but does
not commit the generated dataset.
