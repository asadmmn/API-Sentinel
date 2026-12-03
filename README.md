# API Sentinel

**Monitor with confidence.** API Sentinel is a responsive API reliability dashboard showcase.

## Live demo

[Open API Sentinel on GitHub Pages](https://asadmmn.github.io/API-Sentinel/)

## Frontend showcase functionality

- Overview dashboard with monitor counts, average response-time and uptime summary
- Endpoint inventory with status, uptime, latency, and recent check history
- Search monitors by name or endpoint
- Add monitors with URL validation
- Pause and resume individual monitors
- Delete monitors
- Run a simulated check to update response times and recent history
- Reset the workspace to its original demo data
- Persist monitor changes in browser local storage
- Responsive layout for desktop, tablet, and mobile

## Run locally

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

## Honest implementation boundary

GitHub Pages hosts static files only. This release is a **client-side interactive showcase** and its sample uptime, incident, and check data are illustrative. Add, pause, resume, delete, reset, and simulated-check actions are saved locally in the visitor's browser. The demo does **not** make scheduled requests to monitored APIs, send alerts, or provide real uptime guarantees.

Real monitoring requires a separately hosted backend because browsers cannot reliably monitor arbitrary APIs (many endpoints block cross-origin requests, and a visitor's browser cannot run checks continuously when the page is closed).

## Planned production architecture

- **Frontend:** React, TypeScript, Vite (this repository)
- **Backend:** Laravel REST API for monitor configuration, users, incidents, and check history
- **Monitoring worker:** scheduled server-side HTTP checks with timeouts, retries, and configurable intervals
- **Database:** persistent monitor, result, incident, and notification records
- **Alerts:** email and webhook notifications with delivery logs

A production dashboard will display real check results only after the backend worker has completed and stored the checks.

## Deployment

GitHub Actions builds the Vite application and deploys the `dist` directory to GitHub Pages on pushes to `main`. The Vite base path is configured for this repository's project URL.

## License

MIT
