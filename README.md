
# API Pulse

## Smart API Health Monitoring and Incident Management System

![MERN](https://img.shields.io/badge/Stack-MERN-green)
![React](https://img.shields.io/badge/Frontend-React-blue)
![Node.js](https://img.shields.io/badge/Backend-Node.js-green)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-brightgreen)
![Integration Tests](https://img.shields.io/badge/Integration_Tests-Passed-success)
![Code0](https://img.shields.io/badge/Code0-5_Development_Activities-purple)

## Project Overview

API Pulse is a full-stack MERN application designed to monitor API availability, response times and service failures.

The system automatically performs scheduled health checks, identifies service outages, creates incidents and resolves them when services recover.

It provides a responsive dashboard for observing API performance, monitoring history and incident durations.

This project was developed as part of the Frigga Cloud Software Developer Intern technical assessment.

## Problem Statement

Modern software applications depend on multiple APIs and external services. Unexpected API failures can interrupt application functionality and affect users.

Manually monitoring these services is inefficient and makes it difficult to identify failures quickly.

API Pulse addresses this problem through automated health monitoring, incident detection, recovery tracking and centralized performance visualization.

## Features

### API Monitoring

- Register API endpoints.
- Configure monitoring intervals.
- Perform automatic health checks.
- Perform manual health checks.
- Detect UP and DOWN service states.
- Measure API response times.
- Calculate check success rates.
- Search and filter registered monitors.
- Edit and delete monitors.

### Incident Management

- Automatic incident creation on failure.
- Duplicate incident prevention.
- Automatic incident resolution on recovery.
- Incident reopening during subsequent outages.
- Incident history and timeline.
- Live incident duration tracking.
- Resolved incident duration calculation.

### Dashboard

- Total registered monitors.
- Operational API count.
- Open incident count.
- Overall check success rate.
- Response time visualization.
- Health check history.
- Responsive dark-themed interface.
- Loading and empty states.
- Accessible status indicators.
- Automatic refresh every five seconds.

### Demonstration Mode

The application includes a simulated service using:

`demo://service`

Users can simulate an outage and restore the service to demonstrate incident detection and automatic recovery without disrupting real services.

## Technology Stack

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Database storage |
| Express.js | REST API development |
| React.js | Frontend development |
| Node.js | Backend execution |
| Mongoose | MongoDB integration |
| Vite | Frontend development and build |
| CSS | Responsive interface styling |
| Node.js Test Runner | Automated unit testing |
| Git and GitHub | Version control |
| Code0 | AI-assisted development |
| GitHub Copilot CLI | AI provider for Code0 |

## System Architecture

```mermaid
flowchart TD
    A[React Dashboard] <-->|REST API| B[Express Backend]
    B --> C[Input Validation]
    C --> D[Monitoring Engine]
    D --> E[Approved API Endpoints]
    E --> D
    D --> F[Incident Management]
    F --> G[(MongoDB Atlas)]
    D --> G
    B <--> G
```

## Application Workflow

1. The user registers an API endpoint.
2. The backend validates the monitor configuration.
3. The monitor is stored in MongoDB.
4. The monitoring engine performs scheduled health checks.
5. Successful HTTP responses are classified as UP.
6. Failed requests are classified as DOWN.
7. A failed check creates an incident.
8. Consecutive failures do not create duplicate open incidents.
9. A successful check resolves the existing incident.
10. The dashboard displays monitoring results and incident durations.

## Project Structure

```text
api-pulse/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── models/
│   │   │   └── Endpoint.js
│   │   ├── routes/
│   │   │   └── endpoints.js
│   │   ├── services/
│   │   │   ├── monitor.js
│   │   │   ├── probe.js
│   │   │   ├── transitions.js
│   │   │   └── validation.js
│   │   └── index.js
│   ├── scripts/
│   │   └── integration.js
│   ├── test/
│   │   └── monitor.test.js
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── screenshots/
│   ├── CODE0_LOG.md
│   └── TESTING.md
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js 22 or a compatible supported version
- npm
- Git
- MongoDB Atlas account or local MongoDB
- Visual Studio Code

### Step 1: Download the Repository

Clone this repository using its GitHub Code button, or download and extract the ZIP file.

Open the api-pulse folder in Visual Studio Code.

### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 3: Configure Environment Variables

Create a server/.env file using server/.env.example as a reference.

```env
MONGODB_URI=YOUR_MONGODB_CONNECTION_STRING
PORT=5000
ALLOWED_ORIGINS=https://jsonplaceholder.typicode.com,https://httpbin.org
```

Replace the placeholder with your own MongoDB connection string.

Never commit the .env file or database credentials.

### Step 4: Start the Backend

```bash
npm run dev
```

Backend URL:

http://localhost:5000

Health check:

http://localhost:5000/api/health

### Step 5: Install Frontend Dependencies

Open another terminal from the project root.

```bash
cd client
npm install
npm run dev
```

### Step 6: Open the Application

http://localhost:5173

Keep both frontend and backend terminals running.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Backend and database health |
| GET | /api/config | Application configuration |
| GET | /api/endpoints | Retrieve monitors |
| POST | /api/endpoints | Create a monitor |
| PATCH | /api/endpoints/:id | Update a monitor |
| DELETE | /api/endpoints/:id | Delete a monitor |
| POST | /api/endpoints/:id/check | Perform a manual check |
| PUT | /api/demo | Change simulated service state |

## Application Demonstration

Example monitoring targets:

| Monitor | Target | Expected Status |
|---|---|---|
| Demo Service | demo://service | UP |
| User API | https://jsonplaceholder.typicode.com/users | UP |
| Posts API | https://jsonplaceholder.typicode.com/posts | UP |
| Healthy API | https://httpbin.org/status/200 | UP |
| Failure API | https://httpbin.org/status/503 | DOWN |

External API availability may vary. Monitor only services you are authorized to check.

### Incident Demonstration

1. Register the Demo Service.
2. Perform a health check.
3. Click Simulate outage.
4. Perform another health check.
5. Observe the DOWN status and open incident.
6. Click Restore demo service.
7. Perform another health check.
8. Observe the resolved incident and duration.

## Screenshots

Application dashboard, incident management and development evidence are available in the screenshots directory as they are added.

[View Project Screenshots](docs/screenshots/)

## Testing and Verification

### Unit Testing

```bash
cd server
npm test
```

| Development Stage | Passed | Failed |
|---|---:|---:|
| Initial implementation | 9 | 0 |
| Backend validation improvement | 11 | 0 |
| Expanded test coverage | 15 | 0 |

The final 15-test result was reported by Code0.

### Integration Testing

Integration testing was independently executed against a separate MongoDB test database and backend running on port 5001.

Verified functionality includes:

- Database connectivity
- CRUD operations
- Input validation
- Duplicate monitor rejection
- Incident detection and resolution
- Incident reopening
- History and statistics
- API error handling
- Temporary test record cleanup

Integration test result: PASSED.

### Isolated Integration Test Setup

From the server directory, start a separate test backend in a new PowerShell terminal:

```powershell
node --env-file=.env --input-type=module -e "const uri = new URL(process.env.MONGODB_URI); uri.pathname = '/api_pulse_test_' + Date.now(); if (!uri.searchParams.has('authSource')) uri.searchParams.set('authSource','admin'); process.env.MONGODB_URI = uri.toString(); process.env.PORT = '5001'; console.log('Test database:', uri.pathname); await import('./src/index.js');"
```

Verify that port 5001 is connected and its monitor list is empty using:

- http://localhost:5001/api/health
- http://localhost:5001/api/endpoints

In another terminal inside the server directory:

```powershell
$env:TEST_BASE_URL = "http://127.0.0.1:5001/api"
npm run test:integration
```

Do not run these tests against the main application database.

Stop the test backend after completion.

### Frontend Build

```bash
cd client
npm run build
```

Production build: Successful.

For detailed results, see the [Testing Report](docs/TESTING.md).

## AI Development Experience — Code0

Code0 was used within Visual Studio Code with GitHub Copilot CLI as its AI provider.

Five development activities were performed.

| Activity | Code0 Contribution | Outcome |
|---|---|---|
| Architecture analysis | Explained project structure and monitoring workflow | Improved project understanding |
| Backend validation | Improved request validation and added tests | 11 unit tests passed |
| Frontend improvement | Improved responsive layout and accessibility | Successful frontend build |
| Incident duration | Implemented incident duration tracking | New duration column verified |
| Testing and debugging | Expanded unit and integration test coverage | 15 unit tests reported passing; integration tests passed |

AI-generated suggestions were reviewed before applying relevant modifications.

Git version control, terminal testing and browser verification were used to evaluate the changes.

The integration test configuration was also completed manually when the Code0 Tasks workflow encountered a workspace limitation.

Read the complete [Code0 Development Log](docs/CODE0_LOG.md).

## Security Considerations

- Environment variables protect database configuration.
- Credential files are excluded from Git.
- Monitoring targets are restricted to approved HTTPS origins.
- Unsafe URLs and unexpected request fields are rejected.
- Monitoring target URLs are immutable after creation.
- Integration testing uses a separate database.
- Real HTTP probes do not follow redirects.

## Known Limitations

- The application is designed for local demonstration.
- User authentication and authorization are not implemented.
- The monitoring scheduler runs within a single backend process.
- Email and SMS notifications are not implemented.
- Success rate is check-based, not time-weighted availability.
- Production-scale load testing has not been conducted.
- Comprehensive accessibility testing remains future work.

## Future Enhancements

- User authentication and role-based access control.
- Email and webhook notifications.
- Configurable failure thresholds.
- Distributed monitoring architecture.
- Advanced performance analytics.
- Enhanced target security.
- Database optimization and retention policies.
- Secure cloud deployment.

## Developer

**Samala Bhavani**

B.Tech — Computer Science and Engineering

Mahatma Gandhi Institute of Technology, Hyderabad

GitHub: https://github.com/bhavani355

## Conclusion

API Pulse demonstrates full-stack MERN development, REST API integration, automated service monitoring, incident management, database persistence and responsive frontend design.

Code0 assisted with application understanding, validation improvements, feature development and automated testing.

The project combines AI-assisted development with manual verification, debugging and Git version control.
