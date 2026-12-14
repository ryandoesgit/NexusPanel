# NexusPanel

**AI-Powered Technical Interview Simulation & Assessment Platform**  
**PSWB01 — Web Based Selector–Applicant Simulation Software**

> NexusPanel is an academic/hackathon prototype inspired by the PSWB01 problem statement. It is not an official DRDO/RAC software system.

## Overview

NexusPanel demonstrates a structured selector-applicant simulation rather than an open-ended chatbot. Candidates configure a technical assessment, receive questions mapped to their discipline and available resume evidence, submit written or browser-transcribed answers, and receive a transparent rubric-based report. Administrators can inspect candidates, sessions, question relevance, responses, evaluation feedback, and monitoring events.

## Implemented Features

- Explicit Student Login and Admin Login portal selection at `/`.
- Candidate registration and login, administrator login, signed JWTs, role checks, bcrypt password hashes, request throttling, Helmet, CORS and validated request fields.
- Candidate profile and in-memory PDF resume extraction (PDF MIME/extension checks and a 5 MB limit); extracted skills, education, experience, projects and domains plus profile expertise are passed to the question generator. Extracted candidate records persist to the ignored local demo store when MongoDB is absent.
- Configurable discipline, role, level and interview mode; 12-question evidence-grounded session; adaptive deterministic follow-ups and optional Gemini question generation/evaluation. Interview start requires candidate resume or profile evidence; no generic question-bank fallback is used.
- Question relevance rationale, expected skills, difficulty rationale and candidate response scoring with a published weighted rubric.
- Webcam preview, MediaPipe face-count checks, visibility/tab-switch event capture, native speech recognition and question text-to-speech where the browser supports them. Webcam video and microphone audio are not stored.
- Candidate history, result page and PDF report download.
- Administrator overview, candidate list, searchable interview list, per-question evidence/answer trace and monitoring-event review.
- Five seeded candidate profiles across computing, AI/ML, electronics, mechanical and aerospace; a clearly labeled completed Rahul Sharma sample assessment powers the initial dashboards and trace view.
- Local development without MongoDB or Gemini uses a Git-ignored local JSON demo store and deterministic evaluation. Candidate IDs, uploaded resume extraction and sessions survive API reloads; the store remains local to this machine and is not a production database.

## Architecture and Stack

- `client/`: React 19, Vite, Tailwind CSS v4 integration, React Router, Axios, Lucide React and Recharts dependency.
- `server/`: Node.js, Express, MongoDB/Mongoose, JWT, bcrypt, Helmet, CORS, rate limiting, express-validator, pdf-parse, Google Gemini SDK and pdf-lib.
- `docker-compose.yml`: MongoDB with a persistent volume, API and Nginx-served client.

## Requirements

- Node.js 22+ and npm.
- For persistent data: MongoDB 7+ or Docker Desktop.
- Optional Gemini API key for Gemini-generated questions and answer evaluations. Calls remain server-side.
- Camera access requires localhost or HTTPS and browser permission. Face detection downloads the MediaPipe WASM/model assets from their public distribution endpoints at runtime.

## Local Setup

1. Copy `.env.example` to `server/.env` and set a strong `JWT_SECRET`. Set `MONGO_URI` for MongoDB; omit it to use the Git-ignored local JSON demo store at `server/.data/nexuspanel-demo-store.json`. Set `GEMINI_API_KEY` only on the server when available.
2. Install workspace dependencies from the project root:

   ```sh
   npm install
   ```

3. Start both API and client:

   ```sh
   npm run dev
   ```

4. Open `http://localhost:5173`. The API listens on `http://localhost:5000`; health status is available at `/api/health`.

The browser API URL may be overridden with `VITE_API_URL` in `client/.env`. The server can also be started separately with `npm run dev --workspace nexuspanel-server`; run the client with `npm run dev --workspace client`. If MongoDB is configured but unreachable at startup, the API logs the connection problem and falls back to the local ignored demo store.

## Docker Setup

From the project root:

```sh
docker compose up --build
```

Open `http://localhost:8080`; API health is at `http://localhost:5000/api/health`. MongoDB data persists in the `mongo-data` volume. Set `JWT_SECRET` and `GEMINI_API_KEY` in the shell environment before Compose for non-demo use. Do not deploy the default Compose secret to a public environment.

## Demo Credentials

These accounts are created automatically by the API for an empty database, and by `npm run seed` for MongoDB. They are for local demonstration only:

| Portal | Email | Password |
| --- | --- | --- |
| Admin | `nexuspanel@gmail.com` | `Nullpointers10*` |
| Student (Rahul Sharma) | `student@pswb01.local` | `Student@123` |

The demo passwords are not suitable for production. Change or remove demo-account seeding before any deployment.

## Data and Assessment

Mongoose models cover users, resumes and interviews. Questions, responses and violation events are embedded in an interview document to preserve the assessment trace. Resume files are parsed from memory and are not written to disk. MongoDB mode stores extracted resume text and structured extraction results.

Response scores use the fixed formula:

- Technical knowledge: 30%
- Response relevance: 20%
- Depth: 15%
- Problem solving: 15%
- Communication: 10%
- Confidence/presentation: 10%

`overallScore` is calculated on a 0–10 scale by the API. Gemini output is parsed and score fields validated before use; when the key is missing, invalid, or output is malformed, deterministic fallback evaluation is used. The fallback estimates answer development and skill/topic mentions. It cannot verify technical factual correctness and must not be treated as a hiring signal. The UI and admin trace label fallback results.

The current prototype does not make recruitment recommendations. Summary and scoring are based on recorded responses. Do not score protected attributes or interpret presentation indicators as psychological diagnoses.

## API Summary

All routes are prefixed with `/api`. Protected routes use `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register candidate |
| `POST` | `/auth/login` | Public | Candidate/admin login |
| `GET` | `/auth/me` | Authenticated | Current account |
| `GET`, `PUT` | `/profile` | Candidate | Read/update profile |
| `POST`, `GET` | `/resumes` | Candidate | Upload/list PDF resumes |
| `POST` | `/interviews/start` | Candidate | Start a session |
| `GET` | `/interviews` | Candidate/Admin | List owned/all interviews |
| `GET` | `/interviews/:id` | Owner/Admin | Inspect a session |
| `POST` | `/interviews/:id/answer` | Owner candidate | Evaluate answer and progress |
| `POST` | `/interviews/:id/violation` | Owner candidate | Record monitoring event |
| `GET` | `/interviews/:id/report` | Owner/Admin | Generate a PDF assessment |
| `GET` | `/admin/stats` | Admin | Assessment overview metrics |
| `GET` | `/admin/candidates` | Admin | Candidate directory |
| `GET` | `/admin/candidates/:id` | Admin | Candidate profile and interview history |
| `GET` | `/admin/interviews` | Admin | Interview directory |
| `GET` | `/admin/interviews/:id` | Admin | Detailed evidence/response trace |

## Demo Flow

1. Open the portal selector and register a student or use the demo candidate.
2. Complete the profile and upload a text-based PDF resume.
3. Configure a Computer Science technical interview and confirm the instructions.
4. Review question rationale, answer in text or speech, and complete the 12 questions.
5. Inspect the result and download its PDF report.
6. Sign in to the administrator portal to inspect the candidate list, metrics, interview trace and monitoring events.

## Security and Privacy Notes

- Never commit `.env` or real credentials. Gemini keys belong only in server environment variables.
- Demo seeding uses published local-only credentials; disable it for production.
- Resume files are held in memory during parse; extracted text is persisted when MongoDB is enabled. Limit access to this data and define a retention policy before real use.
- No webcam video or microphone recording is uploaded or stored; only discrete violation type, timestamp, severity and duration metadata are sent.
- This code is a hackathon prototype, not a production security certification. Before deployment add TLS/reverse proxy controls, secret management, audit persistence, retention/deletion controls, complete authorization tests, rate policies, accessibility review and human evaluation governance.

## Known Prototype Limitations

- Local JSON demo mode persists candidate IDs, resumes and interviews across API restarts on the same machine; MongoDB remains the intended database for deployment and multi-process use.
- Deterministic question templates are anchored to the authenticated candidate's latest uploaded resume or profile evidence, with stored evidence source, expected skills, relevance score and rationale. Gemini generation/evaluation is optional and requires a key; invalid or unavailable Gemini output falls back to the same evidence-grounded engine.
- Resume extraction uses PDF text and lightweight keyword/section matching; scanned-image OCR is not provided.
- MediaPipe assets require network access on first use. Browser speech recognition is browser/vendor dependent.
- The admin overview plots score distribution and discipline distribution from available interviews; deeper date/role/violation filters, candidate pagination/sorting, configurable scoring weights, human score override workflow and durable audit-event collection remain future work.
- Fallback answer scoring is deliberately labeled heuristic and cannot establish correctness.

## Phase 4 Deployment Readiness & Handoff

### Frozen Question Bank Lock
- **Total Approved Questions**: 4,000 questions across 10 engineering and science disciplines (Computer Science, ECE, Electrical, Mechanical, Aerospace, Chemical, Civil, Materials Engineering, Physics, Mathematics/Operations Research).
- **Sets**: 20 sets per subject (200 total sets, 20 questions/set).
- **Lock Notice**: The question bank is frozen and locked. Do not regenerate, alter, or rewrite question records during deployment.

### Production Deployment Checklist
- [x] Production build succeeds (`npm run build`).
- [x] Question bank integrity verified (4,000 approved questions, 0 missing metadata, 0 broken rubrics).
- [x] Environment template documented (`.env.example`).
- [x] Server root start script added (`npm start`).
- [ ] Set `JWT_SECRET` in server environment to a strong, random secret.
- [ ] Set `MONGO_URI` for MongoDB database cluster (or leave empty to use local demo store).
- [ ] Set `GEMINI_API_KEY` in server environment (optional; if absent, deterministic rubric fallback evaluator executes).
- [ ] Set `CLIENT_URL` in server environment to the deployed frontend domain.
- [ ] Set `VITE_API_URL` during frontend build to point to deployed API URL (`https://api.nexuspanel.example.com/api`).
- [ ] Verify CORS allowed origins match deployed frontend URL.

### Environment Variable Matrix
| Variable | Scope | Required? | Description / Example |
| --- | --- | --- | --- |
| `PORT` | Server | Optional | HTTP port for server binding (default `5000`). |
| `MONGO_URI` | Server | Optional | MongoDB connection URI (`mongodb+srv://...`). |
| `JWT_SECRET` | Server | Required | Secret key for signing candidate/admin JWTs. |
| `GEMINI_API_KEY` | Server | Optional | Google Gemini API key for AI evaluation. |
| `GEMINI_MODEL` | Server | Optional | Model identifier (default `gemini-2.0-flash`). |
| `CLIENT_URL` | Server | Required in Prod | Allowed frontend origin for CORS (e.g. `https://nexuspanel.example.com`). |
| `VITE_API_URL` | Client Build | Required in Prod | API base URL for Vite frontend build (`https://api.nexuspanel.example.com/api`). |

### Recommended Deployment Architecture
- **Frontend**: Static host (Vercel / Netlify / AWS S3 + CloudFront / Nginx) using `client/dist`.
- **Backend**: Container or Node PaaS (Render / Railway / Heroku / AWS App Runner / Docker) using `server/`.
- **Database**: MongoDB Atlas or self-hosted MongoDB 7+ (or embedded JSON fallback for single-instance demo mode).

> **Disclaimer**: NexusPanel is an academic/hackathon prototype software system inspired by problem statement PSWB01. It is not an official DRDO or RAC system and does not make official recruitment or selection decisions.
