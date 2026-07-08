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

## 4-layer frontend architecture

### UI layer
- components
- pages

### Hooks (for managing state and API layer)
- hooks

### State
- `auth.context.jsx`
- `ai.context.jsx`

### API (for communication with backend)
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
   - `ai.context.jsx` (represented by [interview.context.jsx](file:///c:/Users/BIT/OneDrive/Desktop/resume_project/Frontend/src/features/interview/interview.context.jsx)): Exposes global state for the active report, list of past reports, and loader toggles.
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
