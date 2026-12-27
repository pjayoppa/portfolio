# PJ Abante · Backend engineering portfolio

React, TypeScript and Vite. The banking and IoT simulations use fictional data and run in memory in the browser. They do not call a bank, Azure, a physical camera or a modem.

## Portfolio v3

Use the search button, Ctrl+K or Command+K to jump to a demo, a section or the one-page PDF. Arrow keys move the selection, Enter opens it and Escape closes the palette. Select a year in Experience to explore the timeline, or a technology in About to open a related project.

## Appearance

The portfolio opens in dark violet. Use the sun or moon button in the header to switch between light and dark violet. If local storage is available, the browser remembers the choice under `pj-theme`. With storage disabled, the switch still works for the current page.

## Local development

Use Node.js 22.12+ or 24 LTS and npm. From the repository root run

    npm ci
    npm run dev

Open the localhost URL that Vite prints. The request security demo needs Web Crypto, which requires localhost or HTTPS. Stop Vite with Ctrl+C.

## Verification

    npm run lint
    node --experimental-strip-types --test tests/simulation.test.mjs tests/lab.test.mjs
    npm run build
    npm run preview

Vite outputs static files to dist/. No deployment configuration changes are needed.

### Banking

- Enter a whole peso amount and tap Cash in twice. With duplicate protection on, the first request posts and the second is rejected. Double tap runs the same scenario automatically.
- Switch protection off and run the example again. A ₱5,000 cash-in now credits ₱10,000. Each scenario starts a new simulation. The same transaction ID is reused within the scenario.
- Timeout + retry drops the confirmation after the first posting and retries that same request. The in-memory guard illustrates idempotency and makes no claims about a bank’s production implementation.
- Under Loans, compare a complete submission, missing details and an unavailable service. A successful submission reaches review.
- Under Request security, send the original and modified messages. Only the original returns a card. The sample HMAC key is ephemeral and never exported.
- Under Load time, compare the 10 s and 1.5 s examples. The latter illustrates the reported 1–2 s range.

### Refrigerated container

- Start the guided tour or use the chapter controls. Pause, resume or exit the tour. Selecting a chapter switches to manual exploration.
- Drag the container or use the rotation controls. Switch between the shell and cutaway. The model, hardware layout, timing, readings, coordinates and camera view are illustrative.
- Under LTE sync, disconnect mobile data and move the simulated temperature slider. Compare the local value and queue against the last Azure reading, then reconnect. The slider changes the simulated input only. The refrigeration controller runs independently.
- Trigger camera motion while offline. Reconnect and check that the captured event uploads. Simulate transit and inspect the GPS, vibration and tilt readings.
- Send a simulated restart SMS. Only the Pi restarts. Learn how the physical devices were assembled in Hardware.
- Test keyboard navigation, Escape, reduced motion, small screens and the three diagram shortcuts.

### Engineering lab

Each activity has an expandable architecture diagram. Select a component for an explanation. Changing activities starts a fresh simulation.

- **Incident response** — Inspect the event log, trace and SQL query plan. Try different fixes, then check the updated trace after recovery. All incident details are fictional.
- **API playground** — Edit the JSON and choose Send or press Ctrl+Enter or Command+Enter. Try the same cash-in twice, submit incomplete loan data, compare dashboard samples, change a signed message or filter device readings. The paths are labels for local handlers. Requests stay in memory and resetting the session clears the ledger.
- **Deployment map** — Select a country and device, then sample again. The totals reflect 12 units in Japan, 5 in Thailand and 3 in the Philippines. All device identifiers, connectivity states and readings are simulated. The country markers do not show device locations. The local map uses Natural Earth outlines from world-atlas 2.0.2. See [the license](public/world-atlas-LICENSE.txt).
- **CI/CD pipeline** — Run a release, approve production after UAT and check the live version. In the failure scenario, roll back the unhealthy build. The example uses browser timers and never triggers a real pipeline.

## Editing guide

- Update the availability link in src/App.tsx and the timeline, award and skill entries in src/Journey.tsx.
- The résumé download uses public/PJ-Abante-Resume.pdf. Keep this copy appropriate for a public website. The timeline photo is public/team-award.webp.
- src/Palette.tsx and src/lab/navigation.ts handle search, shortcuts and destinations.
- src/lab/ contains the four activities, their local data models and their diagrams.

- src/App.tsx and src/Stack.tsx contain the portfolio and diagram shortcuts.
- src/Studio.tsx houses the dialog, request security and dashboard demos.
- src/BankStories.tsx and src/Flow.tsx render the cash-in and loan workflows.
- src/ColdChain.tsx, src/ContainerModel.tsx, src/Board.tsx and src/DeviceViews.tsx render the interactive model and device panels.
- src/simulation.ts and src/device.ts implement the local models and tour timeline.
