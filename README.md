# AI Incident Copilot

AI Incident Copilot is an AI-powered dashboard that helps engineers quickly analyze production incidents. By processing logs and error screenshots, it identifies the root cause, determines severity, highlights affected services, and generates step-by-step remediation plans along with a ready-to-use postmortem report. What usually takes 20–30 minutes can now be done in seconds.

---

## Live Demo

🚀 **Try it here:** https://incidentroot.onrender.com/

---

## Features

- Analyze logs and screenshots together  
- Detect root cause in 1–3 sentences  
- Classify severity (P0–P3)  
- Identify affected services and provide remediation steps  
- Generate Markdown postmortems  
- Safe fallback JSON ensures UI stability  
- Fast, hackathon-ready demo workflow


---

## Tech Stack

- Frontend: Next.js (App Router) — dark/neon, terminal-inspired UI (already implemented)
- Backend: Next.js API route (`/app/api/analyze/route.ts`)
- LLM: Google Gemini (via `@google/genai`) — multimodal support (text + images)
- Node runtime, using native `fetch`/SDK
- Development: local Next.js dev server (Vercel/Node compatible)

---

## Quickstart (Local development)

### Prerequisites

- Node.js 18+
- pnpm / npm / yarn
- A Google Gemini API key with access to the multimodal model you plan to use.

### Environment variables

Create a `.env.local` in the project root with:

```
GEMINI_API_KEY=your_gemini_api_key_here
```

> **Note:** Image-capable models sometimes require preview access or additional quota. If you get 503 errors on image requests, switch to text-only mode (upload logs only) or contact your Google Cloud account admin.

### Install & Run

```bash
# using npm
npm install
npm run dev

# using pnpm
pnpm install
pnpm dev
```

The frontend and backend run together as a single Next.js app. Open http://localhost:3000 and use the UI to paste logs, upload a screenshot, or both.

---

## API: `/api/analyze`

### Method
`POST /api/analyze`

### Content Type
`multipart/form-data`

### Form fields
- `logs` (string, optional): raw log text
- `image` (file, optional): PNG/JPG screenshot
> At least one of `logs` or `image` must be present.

### Example `curl` (logs only)
```bash
curl -X POST "http://localhost:3000/api/analyze" \
  -F 'logs=2026-01-17T03:42:12.124Z ERROR payments-service: Error: connect ECONNREFUSED 10.0.2.15:5432\nCaused by: Timeout acquiring client from pool (pool size=20)'
```

### Example `curl` (logs + image)
```bash
curl -X POST "http://localhost:3000/api/analyze" \
  -F 'logs=2026-02-02T11:05:03.512Z WARN worker-processor: process exited with code 137 (OOMKilled)' \
  -F "image=@/path/to/oom-snapshot.png"
```

### Successful response (JSON)
The API returns a JSON object with this exact structure:

```json
{
  "bug_report": {
    "root_cause": "string",
    "summary": "string"
  },
  "severity": {
    "level": "P0 | P1 | P2 | P3",
    "label": "CRITICAL | HIGH | MEDIUM | LOW"
  },
  "affected_service": "string",
  "remediation_plan": [
    {
      "step": 1,
      "title": "string",
      "command": "string"
    }
  ],
  "postmortem": {
    "title": "string",
    "markdown": "string"
  }
}
```

> The backend returns HTTP `200` even for fallback responses to keep frontend loaders stable. Validation errors (both `logs` and `image` missing) return HTTP `400` with an error message.

---


## Credits & License

Built with ❤️ for hackathons.

MIT License — see `LICENSE` for details.
