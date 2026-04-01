# Shadow Operator

AI-powered creator intelligence platform with two tools:

- **Synthesize AI** — Paste Instagram URL → Get digital product ideas + full outline
- **Ghostriter OS** — Take product outline → Generate monetization plan + 14-day story sequence

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or with Docker
docker compose up -d
```

## Setup

1. Copy `.env.example` to `.env` and configure:
   - `AI_BASE_URL` — Ollama endpoint (default: http://localhost:11434)
   - `AI_MODEL` — Model name (default: qwen3:4b)
   - `SCRAPER_URL` — Scraper service URL (default: http://localhost:8000)

2. For local AI, run Ollama:
   ```bash
   docker run -d --gpus all -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
   docker exec ollama ollama pull qwen3:4b
   ```

## Project Structure

```
shadow-operator/
├── src/
│   ├── app/
│   │   ├── page.tsx           # Home page
│   │   ├── synthesize/        # Synthesize AI
│   │   ├── ghostriter/        # Ghostriter OS
│   │   └── api/               # API routes
│   ├── lib/
│   │   ├── types.ts           # TypeScript interfaces
│   │   ├── ai.ts              # AI wrapper
│   │   └── prompts.ts         # System prompts
│   └── components/
├── scraper-service/           # Python/FastAPI scraper
├── docker-compose.yml
└── .env
```

## Deployment

Access via Tailscale IP:3000 (no port forwarding needed)
