# Digital ID Verifier

> Project #85 - [Manzi's 100 GitHub Projects Roadmap](https://github.com/Manzi-ol)

A digital ID demo: build an ID, sign it with an HMAC using the Web Crypto API, render a verification matrix and check tokens for tampering or expiry.

## Features

['Create a digital ID with name, ID number and date of birth', 'HMAC-SHA-256 signature through the Web Crypto API', 'Base64url token that can be copied and verified elsewhere', 'QR-style verification matrix rendered as SVG', 'Tamper and expiry checks with clear results']

## Stack

Next.js 14 (App Router), React 18, plain CSS. All data is local or seeded; no API key is required to run or test.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Test and build

```bash
npm test
npm run build
```

`npm test` runs the pure logic with `node --test`; no browser or server is needed.

## Layout

| File | Purpose |
|------|---------|
| `app/page.js` | Interactive page |
| `lib/logic.mjs` | Pure, tested business logic |
| `tests/logic.test.mjs` | Tests |

## How it works

The token is `base64url(payload).signature`. Verification decodes the payload, recomputes the HMAC and compares it with the supplied signature, then checks the expiry date. The matrix is a deterministic visual derived from the token, and the README is explicit that it is not a standards-compliant QR code.

---

Built by [Manzi](https://github.com/Manzi-ol) - Phase 5: Flagship & Portfolio-Level.
