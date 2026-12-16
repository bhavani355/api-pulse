# Test checklist

## Verified in starter-generation environment
Nine dependency-free Node unit tests passed. Full dependency installation, browser build and MongoDB end-to-end verification could not be performed there because npm registry access was unavailable. The integration script is provided but unexecuted. Re-run everything locally after your own changes.

| Test | Steps | Expected | Actual result (fill in) |
|---|---|---|---|
| Unit tests | `npm test` in server | All pass | Pending local rerun |
| Backend connectivity | Open `/api/health` | database: connected | Pending |
| Frontend build | `npm run build` in client | Build succeeds | Pending |
| Create | Create demo monitor | Monitor added | Pending |
| Invalid URL | Submit `http://127.0.0.1` | HTTP 400, helpful message | Pending |
| Duplicate | Add same target again | HTTP 409 | Pending |
| Healthy | Check demo while up | UP, 200, latency | Pending |
| Failure | Simulate outage, check | DOWN, 503, one OPEN incident | Pending |
| Repeated failure | Check again | Same incident, no duplicate | Pending |
| Recovery | Restore service, check | UP, RESOLVED incident | Pending |
| Real HTTP | Add approved public API and check | Actual status recorded | Pending |
| Scheduler | Wait beyond configured interval without manual check | New history entry | Pending |
| Edit | Rename and update interval | Changes shown | Pending |
| Search/filter | Search and select status | Matching monitors | Pending |
| Database persistence | Restart backend; check dashboard and Atlas | Monitors and logs still exist | Pending |
| Delete | Delete temporary monitor | Removed from DB and dashboard | Pending |
| Error handling | Stop backend, observe UI, restart | Error then recovery | Pending |
| Integration script | `npm run test:integration` in server (backend running) | PASS message | Pending |

Record actual outcomes, failures, fixes and dates. Do not mark an unexecuted test as passed.
