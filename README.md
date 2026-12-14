# Resume Analyser (resume_analyser)

An intelligent GenAI-based system designed for software developers to assess and enhance their profile alignment with targeted job descriptions. Unlike traditional rule-based parsers, this platform leverages generative AI to analyze the context of a candidate's resume, detect skill gaps, generate custom technical and behavioral interview questions, construct a day-wise prep plan, and build an ATS-friendly, tailored resume in PDF format.

---

## Features

- **User Authentication**: Secure user registration, login, and token-based session management using JWT (with cookies and blacklist capabilities).
- **Skill Gap Analysis**: Parses uploaded resume PDFs, compares them against a targeted job description, and identifies key skill gaps with severity levels (low, medium, high).
- **Match Score**: Computes a detailed percentage match score reflecting candidate-to-job compatibility.
- **Interview Q&A Generation**: Uses Google Gemini to generate custom technical and behavioral interview questions tailored to the job description, detailing the interviewer's intent and guidelines for answering.
- **Dedicated Preparation Plan**: Builds a day-wise study roadmap targeting the candidate's skill gaps and the job role requirements.
- **Tailored Resume Generator**: Dynamically generates a professional, ATS-friendly HTML resume, which is converted to a downloadable PDF via headless browser rendering.

---

## Tech Stack

### Backend
- **Core Engine**: Node.js & Express.js
- **Database / ODM**: MongoDB Atlas & Mongoose
- **Generative AI Integration**: `@google/genai` (utilizing the `gemini-3-flash-preview` model)
- **Validation**: `zod` and `zod-to-json-schema` (ensures strict, structured output format from Gemini)
- **PDF Generation & Parsing**: `pdf-parse` (resume parsing) & `puppeteer-core` (dynamic HTML to PDF conversion)
- **Authentication**: JWT (`jsonwebtoken`), `bcryptjs` (password hashing), and `cookie-parser`

### Frontend
- **Framework**: React.js (v19) with Vite
- **Routing**: React Router (v7)
- **Styling**: Sass/SCSS
- **HTTP Client**: Axios

---

## 4-layer frontend architecture (react)

### UI layer
- components
- pages

### Hooks (for managing state and API layer)
- hooks

### State ( data storage, user ka data, loading state manage);
- `auth.context.jsx`
- `ai.context.jsx`

### API (for communication with backend, axios)
- services
- `auth.api.js`

### Architectural Description
The frontend is organized using a feature-based architecture where core capabilities (such as authentication and interview/AI management) encapsulate their own UI components, hooks, state contexts, and backend communication services:
1. **UI Layer**:
   - `components/`: Reusable components (e.g., [Protected.jsx](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/auth/components/Protected.jsx) to guard route access).
   - `pages/`: Specific layouts/views such as [Home.jsx](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/interview/pages/Home.jsx), [Interview.jsx](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/interview/pages/Interview.jsx), [Login.jsx](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/auth/pages/Login.jsx), and [Register.jsx](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/auth/pages/Register.jsx).
2. **Hooks**: 
   - Manage logic, state interaction, and API lifecycle (e.g., [useAuth.js](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/auth/hooks/useAuth.js) and [useInterview.js](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/interview/hooks/useInterview.js)).
3. **State (Contexts)**:
   - [auth.context.jsx](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/auth/auth.context.jsx): Provides user object details and loading states.
   - `ai.context.jsx` (represented by [interview.context.jsx](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/interview/interview.context.jsx)): Exposes global state for the active report, list of past reports, and loader toggles. -{user, setUser, loading, setLoading} ye wrap hogi app.jsx me to sabake pass access hoga
4. **API (Services)**:
   - Houses the Axios clients. [auth.api.js](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/auth/services/auth.api.js) manages login/logout, while [interview.api.js](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/interview/services/interview.api.js) communicates report and resume generation endpoints.

---

## Backend Directory Structure & Database Schemas

### User Schema (`src/models/user.model.js`)
Stores authentication credentials with constraints ensuring account uniqueness:
```javascript
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [ true, "username already taken" ],
        required: true,
    },
    email: {
        type: String,
        unique: [ true, "Account already exists with this email address" ],
        required: true,
    },
    password: {
        type: String,
        required: true
    }
});
```

### Interview Report Schema (`src/models/interviewReport.model.js`)
Maintains structural results generated by the Google Gemini AI, mapping them to the authenticated user profile:
```javascript
const interviewReportSchema = new mongoose.Schema({
    jobDescription: { type: String, required: true },
    resume: { type: String },
    selfDescription: { type: String },
    matchScore: { type: Number, min: 0, max: 100 },
    technicalQuestions: [ { question: String, intention: String, answer: String } ],
    behavioralQuestions: [ { question: String, intention: String, answer: String } ],
    skillGaps: [ { skill: String, severity: { type: String, enum: ["low", "medium", "high"] } } ],
    preparationPlan: [ { day: Number, focus: String, tasks: [String] } ],
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
    title: { type: String, required: true }
}, { timestamps: true });
```

---

## Google GenAI & Validation Workflow

For reliable integration, the application demands structured output schemas enforced through Zod schemas converted to JSON schemas, which are passed directly to `ai.models.generateContent` under the `gemini-3-flash-preview` model config:

```javascript
const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
        responseMimeType: "application/json",
        responseSchema: zodToJsonSchema(interviewReportSchema),
    }
});
```

---

## Application Architecture

The project uses a React/Vite frontend and an Express API backed by MongoDB. The browser sends credentialed HTTP requests to the backend; authentication endpoints issue a JWT, and protected interview endpoints validate that token before accessing user-owned data. Interview generation passes resume/job information to the Gemini service, validates its structured response, and persists the resulting report in MongoDB. Resume export uses the saved report as input to Gemini, renders the returned HTML with Puppeteer and responds with a PDF download.

```text
Browser (React + Axios)
        │  JSON / multipart form data; cookie credentials
        ▼
Express app (CORS, JSON parser, cookie parser)
        │
        ├── /api/auth       → auth routes → auth controllers → User / token blacklist
        │                                  └→ JWT auth middleware for private routes
        └── /api/interview  → interview routes → upload/auth middleware
                                           → interview controllers
                                               ├→ Gemini AI service
                                               ├→ MongoDB interview reports
                                               └→ Puppeteer PDF rendering
```

### Project Folder Structure

```text
resume_project/
├── Backend/
│   ├── server.js                 # Loads environment, connects MongoDB, starts HTTP server
│   └── src/
│       ├── app.js                # Express setup, CORS, parsers, route mounting
│       ├── config/database.js    # MongoDB connection
│       ├── controllers/          # Request handling and response logic
│       ├── middlewares/          # JWT authorization and in-memory PDF upload
│       ├── models/               # Mongoose User, blacklist, and interview report schemas
│       ├── routes/               # HTTP method/path to middleware/controller mapping
│       └── services/             # Gemini generation and HTML-to-PDF implementation
└── Frontend/
    └── src/
        ├── config/               # Frontend configuration
        ├── features/             # Feature-oriented auth and interview UI, hooks, state, API
        ├── assets/               # Static assets
        └── style/                # Shared styling
```

### API Reference

Base URL for local development: `http://localhost:3000`. The backend enables credentialed CORS for the configured `FRONTEND_URL` (or the deployed frontend default) and `http://localhost:5173`. Private endpoints accept the JWT from the `token` cookie or `Authorization: Bearer <token>`.

#### Authentication — `/api/auth`

| Method and path | Access | Request / behavior | Result |
|---|---|---|---|
| `POST /api/auth/register` | Public | JSON body: `{ "username", "email", "password" }`. Requires all fields, rejects an existing username or email, hashes the password with bcrypt (10 rounds), creates a user, signs a JWT valid for one day, and sets an HTTP-only `token` cookie. | `201` with a success message, token, and public user fields (`id`, `username`, `email`); missing/duplicate fields return `400`. |
| `POST /api/auth/login` | Public | JSON body: `{ "email", "password" }`. Looks up the email and compares the password hash; on success signs the one-day JWT and sets the cookie. | `200` with token and public user fields; missing fields or invalid credentials return `400`. |
| `GET /api/auth/logout` | Public | Reads the cookie or Bearer token, adds it to the token blacklist when present, then clears the cookie. | `200` confirmation. Blacklisted tokens are rejected by protected routes; blacklist records expire after one day. |
| `GET /api/auth/get-me` | Private | Requires a valid, non-blacklisted token. Loads the current user from its token user ID. | `200` with `id`, `username`, and `email`; `401` for missing/invalid token, `404` if the account no longer exists. |

#### Interview and Resume — `/api/interview`

All routes below require authentication. The report lookup and PDF export are scoped to the signed-in user.

| Method and path | Request / behavior | Result |
|---|---|---|
| `POST /api/interview/` | `multipart/form-data`: required `jobDescription`, optional `selfDescription`, and optional PDF file field `resume` (maximum 3 MB). Parses PDF text in memory. A readable resume or non-empty self-description is required. Gemini creates a structured report containing a match score, technical/behavioral questions with intent and suggested answers, skill gaps with severity, a day-wise preparation plan, and a title; the result is saved against the user. | `201` with `interviewReport`; `400` for missing job description or candidate information/invalid PDF. |
| `GET /api/interview/report/:interviewId` | Fetches one report by ID only if it belongs to the signed-in user. | `200` with `interviewReport`; `404` if unavailable or not owned by the user. |
| `GET /api/interview/` | Lists the signed-in user's reports, newest first, with only `title`, `matchScore`, and `createdAt`. | `200` with `interviewReports`. |
| `POST /api/interview/resume/pdf/:interviewReportId` | Finds an owned report, asks Gemini for job-tailored ATS-friendly resume HTML, then renders it as an A4 PDF using a local Chrome/Edge executable. Set `PUPPETEER_EXECUTABLE_PATH` or `CHROME_PATH` if browser auto-detection cannot find one. | PDF attachment named `resume_<interviewReportId>.pdf`; `404` if the report is unavailable, `500` if generation/rendering fails. |

#### Request and Authentication Notes

- Send JSON bodies with `Content-Type: application/json` for registration and login. Keep browser requests credentialed so the HTTP-only authentication cookie is included.
- The login/register response also includes the JWT in JSON for clients that explicitly use Bearer authorization; never expose stored password hashes (the API returns only public user fields).
- Resume upload uses `multipart/form-data`; do not manually set its boundary. Multer stores the upload in memory and enforces a 3 MB file-size limit.
- Protected requests return `401` if no token is supplied, JWT verification fails, or the token is on the blacklist.
- Configure `MONGO_URI`, `JWT_SECRET`, and `GOOGLE_GENAI_API_KEY` in `Backend/.env`; PDF creation additionally requires Chrome or Edge available to Puppeteer.

---

## Installation & Setup

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Cluster (MongoDB Atlas account)
- Google Gemini API Key

### Database & Environment Setup
1. Log in to MongoDB Atlas and create a new project (e.g., `Interview AI`).
2. Create a Free Cluster (Region e.g., Mumbai `ap-south-1` for optimal latency).
3. Under **Database Access**, create a user (e.g., role `atlasAdmin`) and copy the auto-generated password.
4. Under **Network Access**, add IP address `0.0.0.0/0` (allow access from anywhere) for development purposes.
5. Get the connection string (`mongodb+srv://...`) and substitute password and database name placeholders.
6. Create a `.env` file in the `Backend` directory containing:
   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_uri
   JWT_SECRET=your_jwt_secret_key
   GOOGLE_GENAI_API_KEY=your_gemini_api_key
   ```

### Running the Backend
```bash
cd Backend
npm install
npm run dev
```
The server starts listening on port `3000`.

### Running the Frontend
```bash
cd Frontend
npm install
npm run dev
```
The application will be accessible via browser at `http://localhost:5173`.
