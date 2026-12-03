# API Sentinel

**Monitor with confidence.** API Sentinel is a reliability dashboard concept for tracking API availability, response times, and incidents in one focused workspace.

## Live demo

[Open the GitHub Pages demo](https://asadmmn.github.io/API-Sentinel/)

## What the showcase includes

- Responsive monitoring overview with uptime and latency metrics
- Endpoint inventory with operational, degraded, and paused states
- Recent incident timeline
- Uptime history visualization
- Search, refresh simulation, pause/resume controls, and an add-monitor flow
- React + TypeScript + Vite frontend

## Run locally

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Current implementation status

This repository currently contains the **frontend showcase**. It uses clearly illustrative demo data; refresh, add-monitor, and pause/resume interactions run in the browser and do not contact real endpoints yet.

The planned production architecture is:

- **Frontend:** React, TypeScript, Vite
- **Backend:** Laravel REST API
- **Monitoring workers:** scheduled HTTP checks with configurable intervals and timeouts
- **Persistence:** relational database for monitors, check results, incidents, and notification preferences
- **Alerts:** email and webhook delivery with retry handling

The next engineering milestone is the Laravel API and monitoring check runner. A real uptime result must only be shown after a server-side HTTP check has completed and been stored.

## Deployment

The GitHub Actions workflow builds the Vite app and deploys the `dist` directory to GitHub Pages on every push to `main`. The Vite base path is configured for this repository's project page.

## License

MIT
