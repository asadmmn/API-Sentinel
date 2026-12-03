# API Sentinel backend

Laravel 12 REST API and scheduled monitoring worker. It lives in its own directory so GitHub Pages can continue serving the Vite frontend.

## Requirements
- PHP 8.2+
- Composer
- SQLite for local development (configured by default), or MySQL/PostgreSQL
- A server with outbound HTTP(S) access

## Local setup
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
mkdir -p database
touch database/database.sqlite
php artisan migrate
php artisan api:token admin@example.com
php artisan serve
```
The token command creates a local user if needed and prints a one-time Sanctum token. Send it using `Authorization: Bearer YOUR_TOKEN`.

## Scheduled monitoring
For local development run:
```bash
php artisan schedule:work
```
In production, configure cron to run `php artisan schedule:run` every minute. The scheduled command checks due monitors and persists check results. This initial worker runs checks synchronously; a queue-based worker can be introduced when concurrency and volume require it.

## API (all require Sanctum bearer auth)
- `GET /api/monitors` — list monitors
- `POST /api/monitors` — create monitor
- `GET /api/monitors/{id}` — monitor, latest checks, incidents
- `PATCH /api/monitors/{id}` — update settings
- `DELETE /api/monitors/{id}` — delete monitor
- `POST /api/monitors/{id}/pause` and `/resume`
- `GET /api/monitors/{id}/checks` — paginated check history
- `GET /api/incidents` — paginated incident history
- `GET /up` — framework health endpoint

Example create payload:
```json
{"name":"Public API","url":"https://example.com/health","method":"GET","interval_seconds":60,"timeout_seconds":10,"expected_status":200}
```

## Behavior
- Checks active monitors when due (60–3600 second interval).
- Supports GET and HEAD.
- Records HTTP status, response time, success, and a short error message.
- Opens an incident on failure and resolves the open incident after a successful check.
- Uses per-user ownership checks and Sanctum personal access tokens.

## Security / production checklist
- Never commit `.env`, tokens, or database files.
- Serve over HTTPS; use a least-privilege DB account, backups, and rate limiting.
- User-provided URLs create SSRF risk. The checker blocks localhost/private/reserved IPv4 targets and checks DNS A records, but this is not a complete defense against DNS rebinding or IPv6 edge cases. Before public deployment, enforce outbound network restrictions or use a dedicated egress proxy that resolves and pins safe addresses.
- Configure CORS for the deployed frontend origin and protect token issuance.
- This foundation does not yet send email/webhook alerts or run multi-region checks.

## Frontend boundary
The GitHub Pages React dashboard is still the static interactive showcase and does not call this API yet. Do not place a privileged server token in browser code. Frontend-to-API integration should follow after the API is deployed behind HTTPS with a user login/token flow.
