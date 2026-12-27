# Borno — Bangla text converter
![Landing_Page](screenshots/Borno.png)
A standalone Next.js app for converting Bangla text between Bijoy and Unicode.
Conversion runs in the browser; input is not sent to a server.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- Live Bijoy → Unicode and Unicode → Bijoy conversion.
- Reverse the current result into the other conversion direction.
- Copy results or download them as UTF-8 text files.
- Conversion maps are bundled locally from the sibling `unicode_converter`
  Python package, so the frontend does not require Python at runtime.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```
