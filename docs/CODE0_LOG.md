# Code0 development log — fill with actual activities

This is a worksheet, not evidence of completed Code0 usage. Install the extension, sign in, open/index the repository and follow its agent setup. Use the following prompts or adapt them. Keep screenshots only after actually running them, and do not disclose secrets. Use Git diffs to review any proposed edits. If the extension is unable to perform an activity, document the actual outcome instead of inventing one.

| Activity | Suggested prompt | Independent verification | Actual change/outcome (fill in) |
|---|---|---|---|
| 1. Architecture | Explain the request flow from React to Express, monitoring services and MongoDB. Identify responsibilities and any maintainability issues. | Trace files and compare with README diagram; explain the flow without AI. | Pending |
| 2. Validation | Review `validation.js` for malformed URLs, local addresses, redirects and invalid intervals. Suggest one useful improvement and test. | Inspect diff, try invalid inputs and run `npm test`. | Pending |
| 3. Monitoring | Review incident transition logic and propose a test for repeated failures or recovery. | Run tests and reproduce outage/recovery in dashboard. | Pending |
| 4. Frontend | Review `App.jsx` for accessibility and error handling. Suggest a small change I can explain. | Check the browser, keyboard navigation and network errors before/after. | Pending |
| 5. Integration testing | Review `scripts/integration.js` and identify gaps in database persistence or CRUD tests. | Run integration script with local backend and inspect MongoDB; record real results. | Pending |

For each completed activity record date, exact prompt, Code0's suggestion, files modified (or no change), what you independently verified, test results and screenshot filename if available. Summarize 3–5 completed activities in README. Record ChatGPT assistance separately and accurately.
