# PJ Abante · Backend engineering portfolio

React + TypeScript + Vite. All project demonstrations run locally, without credentials, telemetry, a database, or a backend.

## Local development

Use Node.js 22.12+ or 24 LTS with npm. From the repository root:

    npm ci
    npm run dev

Use the local URL printed by Vite. The banking demo uses the browser Web Crypto API, so open **localhost** or HTTPS. Stop Vite with Ctrl+C.

## Verification

    npm run lint
    node --experimental-strip-types --test tests/simulation.test.mjs
    npm run build
    npm run preview

Use the preview URL to test the production bundle. Vite outputs static files to dist/.

- Open the three diagram labels by keyboard and pointer. Check that Escape dismisses the annotation and the demo separately.
- In the banking demo, send the original and then the modified message. Only the original should return a card. The sample key is ephemeral and is never exported. The client-side example demonstrates message integrity only; it is not a production client authentication pattern.
- Under Load time, compare the simulated 10 s and 1.5 s delays. 1.5 s illustrates the reported 1–2 s range.
- Disconnect LTE in the IoT demo and change the temperature. The local counter should advance while the cloud value is frozen. Reconnect and watch the queue drain in order. The sample rate and batch size are illustrative.
- Check the mobile menu, social links and email contact actions.

## Editing guide

- src/App.tsx — page, portfolio content, timeline and contact details
- src/Stack.tsx — exploded diagram and shortcuts into the demos
- src/Studio.tsx — browser-only simulations and native dialog
- src/simulation.ts — disposable HMAC example and offline queue logic
- src/Artwork.tsx — illustrative phone and container artwork

This branch does not require any deployment configuration changes.
