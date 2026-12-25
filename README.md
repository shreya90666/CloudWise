# Project overview

CloudWise · Shreya Sawan · 2500321540177 · CSE-DS-A · Problem 2

Compare five hosting options, simulate daily scaling and share workload estimates.

## System parameters

Edit config.js. Target 70%, minimum one instance, one-hour scale-up delay, 30 days. Small, Medium and Large offer 100, 200 and 400 req/s at ₹4, ₹8 and ₹16 per hour. PaaS offers 150 req/s at ₹6/hour. Reserved VMs get 40% off for 720 hours. SaaS costs ₹150/user/month. On-premise costs ₹2,40,000 per Large-equivalent server over 36 months plus ₹3,000 monthly upkeep each. Storage costs ₹2/GB-month and outbound data ₹5/GB.

Assumptions in estimate.js
- Pre-warm at midnight. Use the ceiling of demand divided by target capacity. Scale down immediately. A surge beyond active raw capacity counts as a breach. The chart compares active on-demand VM hours to fixed peak hours. Waste compares required hours to fixed hours.
- Repeat one day for a month. Reserve peak count. Add common data charges to every option. Compare cumulative upfront ownership plus upkeep to on-demand IaaS for 36 months.
- The extra ready-made app question distinguishes SaaS from PaaS. OS control takes priority. Campus-only data requires private deployment. These are recommendations, subject to provider availability.

## Technical architecture

![Deployment design](architecture.png)

The proposed SaaS app uses Render PaaS to serve the Vite-built React files and Express API together. One origin simplifies deployment. MongoDB Atlas provides managed database storage (DBaaS) for saved workloads. There are no file uploads. The browser stores a list of saved links for convenience. Anyone with a link can open it. Use fictional workloads only.

## Proof of zero cost

Planned services are GitHub public repository, Render Free and MongoDB Atlas M0. Use only approved free plans. Stop if asked for payment details. After deployment, record the actual services and confirm no card was entered and no paid plan started, if true.

## Scaling to 800 users

Live calculations and charts run in each browser. A burst of page loads or saves could saturate one API process or the database connection pool. Reuse the driver connection, cache static files and monitor request latency. The cloud backend is stateless, so more replicas can share Atlas if the hosting plan permits. No load test has been performed.

## Setup and API

1. Open the folder containing package.json in VS Code. Use Node.js 24. Run `npm ci` then `npm run dev`. Visit http://localhost:5055. This command builds once and starts Express. Restart after edits with Ctrl+C and the same command. Run `npm test` for unit tests.
2. Local practice uses SQLite automatically. Local links work on this server only. For cloud storage copy .env.example to .env and set MONGO_URI to your Atlas connection string with a database user permitted to read and write cloudwise. Allow your client IP in Atlas. Restart and save fresh scenarios. Local saves are separate. PORT defaults to 5055. COMMIT_SHA is an optional fallback outside Render.
3. After checking your personal variant and individual work rules, use your own public GitHub repo. Keep .env private. Connect the repository to a free Render Web Service with Node 24, build command `npm ci && npm run build`, start command `npm start`. Set MONGO_URI in the service environment and allow the service's outbound addresses in Atlas. Render supplies RENDER_GIT_COMMIT. Check /health against GitHub. Reopen a saved URL in another browser after a pre-deadline redeploy.
4. Test the live app before submitting. Keep it live for seven days after the deadline. Follow the official freeze and viva instructions.

| Method | Path | Result |
|---|---|---|
| GET | /health | Roll number, problem, commit prefix and database mode |
| POST | /api/estimate | Full recommendation, costs and hourly simulation |
| POST | /api/scenarios | Saves the same input and returns id and url |
| GET | /api/scenarios/{id} | Input and recomputed results |
| GET | /scenario/{id} | Shareable page |

Example JSON for either POST

```json
{"name":"Lab","users":100,"storage":20,"out":10,"os":false,"campus":false,"standard":false,"size":"Small","traffic":[5,5,5,5,5,5,10,30,60,230,250,240,120,80,120,60,30,20,15,10,10,10,5,5]}
```

## Important links

Fill in the deployed home URL, /health URL, GitHub URL and video link after verification. No account is required to use this estimator.

## Declaration

Draft assisted by ChatGPT (Codex) for architecture, implementation, tests and documentation. Record your own contributions and all tools used accurately. Check the individual-work rules before submitting and make only declarations you can personally verify.
