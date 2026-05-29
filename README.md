# Interview Anxiety Coach AI

Interview Anxiety Coach AI is a modern full-stack hackathon app that helps students reduce interview anxiety, practice role-specific mock interviews, and improve communication confidence with Gemma 4-powered coaching.

## Features

- Professional AI SaaS landing page with dark/light mode.
- Chat-based mock interview for Software Engineer, Data Analyst, AI/ML Intern, and General HR roles.
- Low-typing practice flow with role cards, answer chips, tone buttons, one-click answer drafts, and optional browser voice input.
- Dynamic interview questions and contextual follow-ups.
- Confidence analysis for hesitation phrases, answer length, clarity, confidence level, confidence score, and communication score.
- Personalized final feedback with strengths, weaknesses, communication tips, better answer suggestions, and summary.
- Calm Me Down Mode with preset worry chips, motivation, grounding steps, confidence advice, and a two-minute pre-interview plan.
- Dashboard for previous sessions, score history, and improvement trends.

## Project Structure

```text
interview-anxiety-coach-ai/
  backend/
    app/
      core/              # Settings and environment config
      models/            # Pydantic request/response schemas
      prompts/           # Gemma 4 prompt templates
      routers/           # FastAPI routes
      services/          # AI client, analysis logic, session store
      main.py            # FastAPI app entrypoint
    requirements.txt
    .env.example
  frontend/
    src/
      api/               # REST client
      components/        # Shared UI components
      context/           # Theme provider
      pages/             # Landing, interview, calm, dashboard
    package.json
    tailwind.config.js
    vite.config.js
```

## Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

The API runs at `http://localhost:8000`.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The UI runs at `http://localhost:5173`.

## Gemma 4 Configuration

The backend ships with `USE_DEMO_AI=true`, so judges can run the app without external credentials. To connect a Gemma 4-compatible chat completions endpoint, update `backend/.env`:

```env
USE_DEMO_AI=false
GEMMA_MODEL=gemma-4
GEMMA_BASE_URL=https://your-gemma-provider.example.com/v1
GEMMA_API_KEY=your-api-key
```

The integration expects an OpenAI-compatible `/chat/completions` response shape. If your Gemma provider uses a different protocol, update `backend/app/services/gemma.py`.

## API Routes

- `GET /api/health`
- `POST /api/interview/start`
- `POST /api/interview/answer`
- `GET /api/interview/{session_id}/feedback`
- `POST /api/calm`
- `GET /api/dashboard`

## Sample Gemma 4 Prompts

Interview system prompt:

```text
You are Gemma 4 acting as a calm, professional mock interviewer and interview anxiety coach.
Ask one concise interview question at a time, adapt follow-ups to the student's previous answer, and keep the tone encouraging but realistic.
```

Question generation prompt:

```text
Role: Software Engineer
Asked questions: [...]
Latest answer: ...
Generate the next best interview question. If this is the first question, begin with a warm opening question.
Return a single question, no markdown.
```

Feedback prompt:

```text
Create final feedback as JSON with strengths, weaknesses, communication_tips, better_answer_suggestions, and overall_summary.
Base your feedback on the conversation and confidence analysis snapshots.
```

Calm mode prompt:

```text
Respond as Gemma 4, a supportive interview anxiety coach. Return JSON with motivation, grounding_steps, confidence_advice, and two_minute_plan.
```

## Notes for Hackathon Demo

- The in-memory session store keeps the code simple and fast for demos.
- For production, replace it with PostgreSQL or MongoDB and add user authentication.
- The confidence analyzer is deterministic and transparent, while Gemma 4 provides conversational coaching and feedback generation.
