# Vault

A personal finance tracker with an AI-powered chat assistant. Built as a demo for [hashbrown.dev](https://hashbrown.dev) — showcasing how AI chat can call app functions, render dynamic UI components, and provide intelligent financial insights.

> **Note:** This app was vibe coded. It's a demo project for showcasing AI-driven frontend patterns, not a production finance application.

## What It Does

**Core Finance App** — dashboard, accounts, transactions, budgets, recurring bills, and spending insights, all backed by Supabase.

**AI Chat Assistant** — a floating chat widget powered by LLM that can:
- Query and modify your accounts, transactions, and budgets through tool calling
- Build and execute Supabase queries on the fly for ad-hoc data retrieval
- Render custom UI components inline (account cards, spending charts, budget progress bars, transaction tables)
- Navigate the app on your behalf
- Stream responses in real-time

## Project Structure

```
├── vault/                  # Angular frontend
│   └── src/app/
│       ├── features/       # Dashboard, accounts, transactions, budgets, recurring, insights, AI chat
│       ├── core/           # Models, services, query keys
│       ├── layout/         # Shell, header, sidebar
│       └── shared/         # Shared components and pipes
│
└── vault-ai-server/        # Express backend for AI chat
    └── src/                # LLM API integration, streaming responses
```

## Getting Started

### Frontend

```bash
cd vault
npm install --force
npm start
```

Runs on `http://localhost:4200`.

### AI Server

```bash
cd vault-ai-server
npm install
npm run dev
```

Runs on port `3333`. Requires an Anthropic API key in `.env`.

### Database (Supabase Local)

The app uses a local Supabase stack. You'll need:

- [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) — `brew install supabase/tap/supabase`
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) running

Then from the `vault/` directory:

```bash
# Boot Postgres, Auth, REST API, Studio, etc.
supabase start

# Apply migrations + seed demo data (accounts, transactions, budgets, etc.)
supabase db reset
```

On first run, Docker images are pulled which may take a few minutes. Once running:

| Service | URL |
|---|---|
| API | `http://127.0.0.1:54321` |
| Database | `postgresql://postgres:postgres@127.0.0.1:54322/postgres` |
| Studio | [http://127.0.0.1:54323](http://127.0.0.1:54323) |

The frontend environment files are pre-configured to point at these local defaults — no `.env` needed for Supabase.

Other useful commands:

```bash
supabase stop        # Stop all containers
supabase status      # Show URLs, ports, and keys
supabase db reset    # Wipe DB, re-run migrations + seed
```

## AI Chat Features

The chat widget (`Cmd/Ctrl+K` to toggle) uses hashbrown.dev to wire LLM's tool calling to the Angular frontend:

- **Tool Calling** — LLM invokes typed tools that map to app services (create transactions, check budgets, query accounts)
- **Dynamic Supabase Queries** — the LLM can build and execute Supabase queries on the fly as tool calls, enabling ad-hoc data retrieval beyond pre-defined tools
- **Generative UI** — 9 custom Angular components that LLM can render inline: account cards, spending charts, budget progress, transaction tables, bill lists, and more
- **Streaming** — responses stream in real-time via hashbrown's HTTP streaming layer
- **Draggable Widget** — floating chat panel that can be resized, maximized, or minimized

## Known Quirks

- **Dummy tool parameters** — hashbrown.dev couldn't handle tools with zero parameters, so all tools have at least one dummy parameter as a workaround
