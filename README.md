# API Pulse — Smart API Health Monitoring and Incident Management System

A small MERN application for monitoring approved API endpoints, recording response times and managing incidents automatically. Built as a local, single-user technical assessment prototype.

## Problem and solution
Applications depend on services that may become unavailable. API Pulse gives operators a centralized view of endpoint status and history, opens a single incident on a failed check, and resolves it when a subsequent check succeeds.

## Features
- Create, list, rename, change check interval, and delete monitors (target URL stays fixed to preserve history).
- Manual health checks and a scheduled check worker, with per-monitor intervals from 30 to 3600 seconds.
- Real GET requests to explicitly approved HTTPS origins, with 5-second timeout and no redirect following.
- UP for 2xx responses, DOWN for other responses or network failures, PENDING before first check.
- Check success rate, latency chart, recent history, incident timeline, search and filters.
- Clearly labelled simulated target (`demo://service`) for reproducible outage/recovery demos.
- Server-side input validation, unique target index, JSON errors and bounded history.

## Technology and architecture
React 19, Vite 7, CSS, Node.js 22+, Express 5, MongoDB, Mongoose 8, and Node's built-in test runner.

```mermaid
flowchart TD
  A[React dashboard] -->|REST JSON via Vite proxy| B[Express routes]
  B --> C[Validation and monitoring services]
  D[Scheduled worker] --> C
  C -->|HTTP GET| E[Approved external APIs]
  C -->|Simulated result| F[Demo target]
  C --> G[(MongoDB)]
  B --> G
```

MongoDB stores one document per endpoint, with embedded check history and incidents. This keeps status and incident changes in a single document save. Counters retain lifetime check totals for each existing monitor; the latest 100 checks and 100 incidents are retained. A single-process lock and Mongoose optimistic concurrency help prevent overlapping updates. No independent log/incident collections are required for this small project.

## Prerequisites
Node.js 22.12 or newer supported LTS, npm, Git, VS Code, and a MongoDB Atlas cluster or local MongoDB instance. Install [Code0](https://marketplace.visualstudio.com/items?itemName=frigga.code0) for the internship assessment.

## Setup (Windows PowerShell)
Open the project root in VS Code. In the first terminal:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edit `server/.env`. For local MongoDB, the example URI works if the MongoDB service is running. For Atlas, create a database user, allow your current IP address, and copy the Drivers connection string into `MONGODB_URI` with your own encoded password and database name `api_pulse`. Never commit this file.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/api_pulse
PORT=5000
ALLOWED_ORIGINS=https://jsonplaceholder.typicode.com,https://httpbin.org
```

Run `npm run dev` in the server terminal. In a second terminal from the project root:

```powershell
cd client
npm install
npm run dev
```

Open http://localhost:5173. The backend is at http://localhost:5000/api/health. Keep both terminals running. The frontend proxy uses port 5000; if changing the backend port, change `client/vite.config.js` as well. For production-build verification (local only), run `npm run build` then `npm run preview` in `client`; the preview server uses port 4173.

## Demo workflow
1. Click **Use demo target**, then **Create monitor**. Wait for the initial check or click **Check now**.
2. Observe UP and HTTP 200. Click **Simulate outage**, then **Check now**. Observe DOWN, HTTP 503 and one open incident.
3. Check again while down: no duplicate incident should appear.
4. Click **Restore demo service**, then **Check now**. The incident should become RESOLVED.
5. Add `https://jsonplaceholder.typicode.com/posts/1` with a 60-second interval to try a real HTTP check, subject to network/service availability and authorization. Keep requests infrequent and respect provider usage limits.
6. Rename a monitor, search/filter, and delete a test monitor. If an automatic check is running, retry the operation after it finishes.

## REST API
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Database connection status |
| GET | `/api/config` | Approved origins and simulation state |
| PUT | `/api/demo` | Set simulation state (`{"down":true}`) |
| GET | `/api/endpoints` | List monitors, checks and incidents |
| POST | `/api/endpoints` | Create (`name`, `url`, `interval` in seconds) |
| PATCH | `/api/endpoints/:id` | Update `name` and `interval` |
| DELETE | `/api/endpoints/:id` | Delete monitor and its embedded data |
| POST | `/api/endpoints/:id/check` | Trigger health check |

## Testing
```powershell
cd server
npm test
```
This suite covers validation, status classification, no-redirect behavior, network/timeout errors, simulation, incident transitions and history retention. With the server running, open a separate terminal in `server` and run `npm run test:integration` against the local instance. Remove any existing demo monitor before running the integration script; it creates and deletes its own demo record. Use a test database if possible.

See [test checklist](docs/TESTING.md) for manual browser and persistence checks. Record actual results before submission; do not claim tests that were not run.

## Screenshots / demonstration
**Complete before submitting:** capture the actual running dashboard, an open incident, a resolved incident and your tests. Save them to `docs/screenshots/` and replace this placeholder with Markdown image links or an accessible demo video URL. Do not include credentials, connection strings or private data.

## AI development experience — Code0
**Complete before submitting:** perform and document 3–5 actual Code0 activities. Use [docs/CODE0_LOG.md](docs/CODE0_LOG.md) as a guide; replace placeholders with real prompts, changes, independent verification and outcomes, and add a short summary here. Disclose other AI assistance accurately if used. This starter code and unit tests were provided with ChatGPT assistance; the student must review, modify, run, and understand the project. Code0 has not been used on this starter by ChatGPT.

## Known limitations
- Local single-user demonstration, not production-ready. No authentication, authorization, distributed workers, rate limiting or notifications; do not expose publicly without hardening.
- Approved HTTPS origins only, no redirect following, no custom headers or credentials; only monitor services you are authorized to check. An origin allowlist is not a complete production SSRF defense; add network egress controls and robust DNS/IP protection before public deployment. Avoid URLs containing secret query parameters.
- HTTP 2xx is a simple health definition; no response-body validation. Latency is approximately time to response headers, not full download. Simulated results are not real network observations.
- Success percentage is successful checks / total checks, not time-weighted availability. First failure opens an incident (no threshold). Logs are bounded, and deleting a monitor deletes its history. The 25-monitor limit is a best-effort local cap.
- Scheduler operates only while the server is running; downtime of the monitoring server is not reconstructed. Simulated service state resets on restart. Multiple backend processes are not supported.

## Future scope
Authentication, configurable alert policies, email notifications, time-weighted uptime, pagination, secure deployment and multi-worker scheduling.
