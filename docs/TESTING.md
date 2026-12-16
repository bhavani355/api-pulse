
# API Pulse — Testing Report

## 1. Project Information

- Project: Smart API Health Monitoring and Incident Management System
- Application Name: API Pulse
- Developer: Samala Bhavani
- Technology Stack: MERN
- Testing Tools: Node.js Test Runner, REST API Integration Tests
- AI Development Tool: Code0
- Testing Date: December 16–17, 2026

## 2. Testing Objectives

The testing process was conducted to verify application functionality, backend validation, database connectivity, API monitoring, incident management, error handling and frontend usability.

## 3. Testing Environment

- Operating System: Windows 11
- Development Environment: Visual Studio Code
- Node.js: v22.16.0
- npm: 10.9.2
- Frontend: React.js and Vite
- Backend: Node.js and Express.js
- Database: MongoDB Atlas
- Main Backend Port: 5000
- Frontend Port: 5173
- Integration Testing Port: 5001

## 4. Unit Testing

Unit tests were developed using the Node.js built-in test runner.

### Test Execution

Run the following commands from the project root:

```bash
cd server
npm test
```

### Test Coverage

- Valid API URL acceptance
- Unsafe URL rejection
- Monitor name validation
- Monitoring interval validation
- Control-character rejection
- Unexpected request field rejection
- HTTP status classification
- Network failure handling
- Timeout handling
- Simulated service status changes
- Incident creation
- Duplicate incident prevention
- Incident recovery and reopening
- Monitoring history limits
- Success-rate calculations

### Test Results

| Development Stage | Tests | Passed | Failed |
|---|---:|---:|---:|
| Initial implementation | 9 | 9 | 0 |
| Backend validation improvement | 11 | 11 | 0 |
| Expanded test coverage | 15 | 15 | 0 |

The final 15-test result was reported by Code0. The initial and intermediate test results were also verified through terminal execution.

## 5. Integration Testing

Integration testing was performed using a separate MongoDB test database and a backend running on port 5001.

The test script requires an explicitly configured TEST_BASE_URL and an empty test monitor list.

### Test Execution

With the isolated test backend running:

```powershell
$env:TEST_BASE_URL = "http://127.0.0.1:5001/api"
npm run test:integration
```

### Integration Test Results

| Test Case | Result |
|---|---|
| Database connectivity | PASS |
| Invalid input validation | PASS |
| Monitor creation | PASS |
| Monitor retrieval | PASS |
| Monitor updates | PASS |
| Monitor deletion | PASS |
| Duplicate monitor rejection | PASS |
| Repeated outage detection | PASS |
| Duplicate incident prevention | PASS |
| Automatic incident recovery | PASS |
| Incident reopening | PASS |
| History and statistics verification | PASS |
| Invalid and missing monitor IDs | PASS |
| HTTP 404 handling | PASS |
| Temporary test record cleanup | PASS |

Overall Integration Test Result: PASSED

The integration tests were independently executed through the VS Code terminal. Temporary test monitor cleanup was verified.

## 6. Manual Application Testing

Five API monitors were registered and observed through the dashboard.

| Monitor | Expected Status | Observed Status |
|---|---|---|
| User API | UP | UP |
| Posts API | UP | UP |
| Healthy API | UP | UP |
| Failure API | DOWN | DOWN |
| Demo Service | UP | UP |

The Failure API intentionally returns HTTP 503 to demonstrate failure detection.

## 7. Incident Management Testing

The Demo Service was intentionally switched to DOWN and subsequently restored.

| Event | Time | HTTP Status |
|---|---|---|
| Incident detected | 9:08:24 PM | 503 |
| Repeated failure | 9:09:29 PM | 503 |
| Service recovered | 9:10:34 PM | 200 |

Observed incident duration: 2 minutes and 10 seconds.

The application created one incident during consecutive failures and automatically resolved it when the service recovered.

## 8. Frontend Testing

The following features were visually verified:

- Dashboard rendering
- API monitor status indicators
- Response-time visualization
- Check history
- Incident timeline
- Incident duration display
- Existing data retrieval after backend restart

Responsive styling, accessible labels, loading states and empty states were also implemented with Code0. Comprehensive accessibility and cross-device testing remain future work.

### Production Build

```bash
cd client
npm run build
```

The frontend production build completed successfully with 25 modules transformed.

## 9. Database Persistence Testing

Previously created incident records remained available after the backend was restarted.

The health API also returned:

```json
{
  "status": "ok",
  "database": "connected"
}
```

This verified database connectivity and persistence of existing incident records.

## 10. Security Testing

- Unsafe monitoring URLs are rejected.
- Unexpected request fields are rejected.
- Control characters are rejected.
- Monitor target URLs cannot be changed through update requests.
- Integration tests are restricted to the isolated test server.
- Database credentials are stored in an environment file.
- The environment file is excluded from Git tracking.
- Git history was checked for the environment file.

## 11. Known Limitations

- The application is designed as a local demonstration.
- User authentication and role-based access control are not implemented.
- Monitoring uses a single backend scheduler.
- Email and SMS notifications are not implemented.
- Monitoring targets are restricted to configured HTTPS origins and the demo service.
- Success rate is based on successful checks rather than time-weighted uptime.
- Production-scale performance and load testing have not been conducted.
- Full accessibility and cross-browser testing have not been conducted.

## 12. Conclusion

API Pulse successfully demonstrated MERN stack integration, API health monitoring, database persistence, incident detection, automatic recovery and incident duration tracking.

Unit testing, integration testing, frontend build verification and manual application testing were used to evaluate the system.

Code0 assisted in expanding test coverage, improving validation and identifying potential future enhancements.
