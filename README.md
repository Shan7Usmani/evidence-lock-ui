# Evidence Lock UI

A premium React prototype for the Evidence Lock synopsis: collect evidence, fingerprint it with SHA-256, timestamp it, verify integrity, and generate a certificate.

## Run

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

## Demo access

- Secure PIN: `2468`
- Dummy mode PIN: `1111` (plain interface, evidence features hidden)
- Quick Exit button: instantly switches to a neutral public-browsing screen

## What is real

- SHA-256 hashing uses the browser Web Crypto API on uploaded files.
- Verification compares a computed hash against sealed records.
- Evidence metadata is stored in `localStorage`.

## What is simulated

- Encryption, secure storage, trusted RFC 3161 timestamps, and Android capture APIs.
- No uploaded file bytes are persisted. Do not store real sensitive material in this prototype.

## Stack

Vite, React, TypeScript, Tailwind CSS, shadcn-style Radix primitives, Motion, Lucide, jsPDF.
