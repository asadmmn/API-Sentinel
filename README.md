# API Sentinel

**Monitor with confidence.** API Sentinel is a responsive API reliability dashboard with a Laravel backend foundation.

## Live frontend demo

[Open API Sentinel on GitHub Pages](https://asadmmn.github.io/API-Sentinel/)

## Frontend showcase

- Overview dashboard with monitor counts, uptime, and response-time summaries
- Search, add, pause, resume, delete, and reset monitors
- Simulated checks and recent history
- Browser-local persistence
- Responsive desktop, tablet, and mobile layout

Run locally:
```bash
npm install
npm run dev
```

## Backend (Laravel 12)

The `backend/` directory contains the Laravel REST API and scheduled monitoring worker foundation.

- Sanctum bearer-token authentication and per-user monitor ownership
- Monitor CRUD, pause/resume, check history, and incident history endpoints
- Scheduled server-side HTTP checks with configurable intervals and timeouts
- Persistent check results and automatic incident open/resolve lifecycle
- Backend CI workflow for Composer validation, migrations, and feature tests

See [backend setup and API documentation](backend/README.md).

## Important implementation boundary

The GitHub Pages dashboard is still a client-side showcase and does not call the Laravel API yet. Its sample data and simulated checks are illustrative. Real monitoring requires deploying the backend to a PHP host, configuring its database and scheduler, and then integrating the frontend with a secure user authentication flow. Never embed a privileged backend token in browser code.

## Deployment

GitHub Actions builds the Vite frontend and deploys `dist/` to GitHub Pages. The Vite base path is configured for this repository's project URL. Backend CI runs separately when backend files change.

## Security

The backend includes basic private-network URL rejection, but public production deployment still requires a hardened egress proxy/firewall, HTTPS, rate limiting, secrets management, backups, and explicit CORS configuration. See the backend README before exposing the API publicly.

## License

MIT
