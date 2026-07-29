<div align="center">

<br />

```
    /\_/\
   ( o.o )
    > ^ <
   /|   |\
  (_|   |_)
```

<h1>MeowCode</h1>

<p><strong>An AI-powered terminal coding agent that reads your plans, writes your code, and executes your ideas — all from the command line.</strong></p>

<p>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />&nbsp;
  <img src="https://img.shields.io/badge/Bun-000000?style=for-the-badge&logo=bun&logoColor=white" alt="Bun" />&nbsp;
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />&nbsp;
  <img src="https://img.shields.io/badge/Hono-E36002?style=for-the-badge&logo=hono&logoColor=white" alt="Hono" />&nbsp;
  <img src="https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />&nbsp;
  <img src="https://img.shields.io/badge/AI%20SDK-000000?style=for-the-badge" alt="AI SDK" />
</p>

<p>
  <img src="https://img.shields.io/badge/Anthropic-191919?style=flat-square&logo=anthropic&logoColor=white" alt="Anthropic" />&nbsp;
  <img src="https://img.shields.io/badge/OpenAI-412991?style=flat-square&logo=openai&logoColor=white" alt="OpenAI" />&nbsp;
  <img src="https://img.shields.io/badge/Google%20Gemini-4285F4?style=flat-square&logo=google&logoColor=white" alt="Gemini" />&nbsp;
  <img src="https://img.shields.io/badge/Groq-F55036?style=flat-square" alt="Groq" />
</p>

</div>

<br />

<div align="center">
  <img src="assets/Pic1.png" alt="MeowCode Home Screen" width="700" />
</div>

<br />

## What is MeowCode?

MeowCode is a **terminal-based AI coding agent** built as a full-stack TypeScript monorepo. It gives you an interactive, beautifully styled terminal UI where you can chat with AI models, attach files and project plans, and let the agent read, write, edit, and execute code inside your local project — all without leaving the command line.

Think of it as your personal pair-programming assistant that lives in your terminal.

### Why is it interesting?

- 🐱 **Not a wrapper** — MeowCode is a full production-grade system with **authentication**, **billing**, **session persistence**, and **streaming AI** — not just a ChatGPT prompt wrapper.
- 🧠 **Multi-provider AI** — Seamlessly switch between **Claude (Anthropic)**, **GPT (OpenAI)**, **Gemini (Google)**, and **Groq** models in a single session.
- 📎 **File-aware** — Attach PDFs, images, or source code files. The agent reads them and uses them as context for its responses.
- 🛠️ **Real tool execution** — The agent can read files, write code, run shell commands, and edit your project — not just generate text.

<br />

## Screenshots

<div align="center">
  <img src="assets/Pic2.png" alt="MeowCode Command Menu" width="700" />
  <p><em>Command palette with /attach, /agents, /models, and more</em></p>
</div>

<br />

## Key Features

### 🤖 Multi-Model AI Engine
Switch between **16+ AI models** across 4 providers with a single `/models` command:

| Provider | Models |
|----------|--------|
| **Anthropic** | Claude Opus 4.6, Claude Sonnet 4.6, Claude Haiku 4.5 |
| **OpenAI** | GPT-5.4, GPT-5.4 Mini, GPT-5.4 Nano |
| **Google** | Gemini 2.5 Pro, Gemini 2.5 Flash, Gemini 2.0 Flash |
| **Groq** | Llama 3.3 70B, Llama 3.1 8B, GPT OSS 120B, GPT OSS 20B, Compound, Compound Mini |

### 📎 Multi-Modal File Attachments
Attach files directly from anywhere on your filesystem:
```
/attach ./implementation-plan.pdf
/attach ~/Downloads/wireframe.png
/attach src/lib/database.ts
```
Supports **60+ file types** including PDFs, images (PNG, JPG, SVG, WebP), and all common programming languages.

### ⚡ Plan & Build Modes
- **Plan Mode** — Read-only. The agent analyzes your codebase and generates implementation plans without modifying anything.
- **Build Mode** — Full power. The agent reads, writes, edits files, and executes shell commands to implement your plans.

Toggle between modes instantly with `Tab`.

### 🔧 Local Project Tools
The agent has access to powerful tools that operate on your local project:

| Tool | Description |
|------|-------------|
| `readFile` | Read any file in your project |
| `writeFile` | Create or overwrite files |
| `editFile` | Make targeted edits to existing files |
| `listDir` | Browse directory structures |
| `glob` | Find files by pattern |
| `grep` | Search file contents |
| `runShell` | Execute shell commands |

### 🔐 Authentication & Billing
- **Clerk OAuth** — Secure browser-based login from the terminal.
- **Polar Credits** — Usage-based billing with metered AI token consumption.
- **Session Persistence** — Conversations are stored in PostgreSQL and can be resumed.

<br />

## Architecture

MeowCode is a **Bun monorepo** with 4 packages that cleanly separate concerns:

```
meowcode/
├── packages/
│   ├── cli/          →  Terminal UI (OpenTUI + React)
│   ├── server/       →  API Backend (Hono + AI SDK)
│   ├── database/     →  Data Layer (Prisma + PostgreSQL)
│   └── shared/       →  Shared Types & Models (Zod schemas)
```

### How it works

```
┌─────────────────────────────────────────────────────────┐
│                    Terminal (CLI)                         │
│  ┌───────────┐  ┌──────────┐  ┌───────────────────────┐ │
│  │ React UI  │  │ Chat Hook│  │ Local Tool Executor   │ │
│  │ (OpenTUI) │  │ (AI SDK) │  │ (read/write/shell)    │ │
│  └─────┬─────┘  └────┬─────┘  └───────────┬───────────┘ │
│        │              │                     │             │
└────────┼──────────────┼─────────────────────┼─────────────┘
         │              │                     │
         │    ┌─────────▼──────────┐          │
         │    │   Hono API Server  │          │
         │    │  ┌──────────────┐  │          │
         │    │  │ AI SDK Stream│  │          │
         │    │  │  (4 providers│  │          │
         │    │  │   16+ models)│  │          │
         │    │  └──────────────┘  │          │
         │    │  ┌──────┐┌──────┐  │          │
         │    │  │ Clerk││ Polar│  │          │
         │    │  │ Auth ││ Bill │  │          │
         │    │  └──────┘└──────┘  │          │
         │    └────────┬───────────┘          │
         │             │                      │
         │    ┌────────▼───────────┐          │
         │    │  PostgreSQL (Prisma)│          │
         │    │  Sessions, Messages│          │
         │    └────────────────────┘          │
         │                                    │
         └───── Tool calls flow back ─────────┘
```

### Data flow

1. User types a message (with optional file attachments) in the terminal UI
2. The CLI sends the message to the Hono API server
3. The server authenticates via Clerk, checks Polar credit balance
4. The server streams the AI response back using Vercel AI SDK
5. When the AI invokes tools (read file, write file, shell), the CLI executes them locally
6. Tool results are sent back to continue the conversation
7. Usage is metered to Polar for billing

<br />

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Runtime** | Bun | Package manager, bundler, and TypeScript runtime |
| **Terminal UI** | OpenTUI + React | Declarative terminal rendering with components |
| **API** | Hono | Lightweight, type-safe HTTP server |
| **AI** | Vercel AI SDK | Unified streaming interface across LLM providers |
| **Database** | Prisma + PostgreSQL | ORM and persistent storage |
| **Auth** | Clerk | OAuth 2.0 with PKCE for CLI authentication |
| **Billing** | Polar | Usage-based credit metering and checkout |
| **Validation** | Zod | Runtime type validation for schemas and tool contracts |

<br />

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed (v1.3+)
- PostgreSQL database (e.g., [Neon](https://neon.tech/))
- [Clerk](https://clerk.com/) application with OAuth configured
- At least one AI provider API key (Anthropic, OpenAI, Google, or Groq)
- [Polar](https://polar.sh/) account for billing (optional for local dev)

### Quick Start

```bash
# Clone the repo
git clone https://github.com/maskedwolf4/meowcode.git
cd meowcode

# Install dependencies
bun install

# Copy environment template
cp .env.example .env
# Fill in your API keys and credentials in .env

# Generate Prisma client
bun run --cwd packages/database db:generate

# Start the server (Terminal 1)
bun run dev:server

# Start the CLI (Terminal 2)
bun run dev:cli
```

### Environment Variables

```bash
API_URL=http://localhost:3000
DATABASE_URL=                        # PostgreSQL connection string

# AI Providers (at least one required)
ANTHROPIC_API_KEY=                   # Claude models
OPENAI_API_KEY=                      # GPT models
GOOGLE_GENERATIVE_AI_API_KEY=        # Gemini models
GROQ_API_KEY=                        # Groq models (Llama, Compound)

# Authentication
CLERK_FRONTEND_API=
CLERK_OAUTH_CLIENT_SECRET=
CLERK_OAUTH_CLIENT_ID=
CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
JWT_SECRET=jwt-secret

# Billing
POLAR_ACCESS_TOKEN=
POLAR_PRODUCT_ID=
POLAR_SERVER=sandbox
POLAR_CREDITS_METER_ID=
```

<br />

## Available Commands

| Command | Description |
|---------|-------------|
| `/attach <path>` | Attach a file for context (PDF, image, code) |
| `/detach` | Remove all attached files |
| `/models` | Switch AI model |
| `/agents` | Switch between Plan and Build agents |
| `/sessions` | Browse past conversations |
| `/theme` | Change terminal color theme |
| `/login` | Authenticate via browser |
| `/new` | Start a fresh conversation |
| `Tab` | Toggle Plan ↔ Build mode |

<br />

## Scripts

| Command | Description |
|---------|-------------|
| `bun run dev:cli` | Start the CLI in watch mode |
| `bun run dev:server` | Start the API server with hot reload |
| `bun run build:cli` | Production build of the CLI |
| `bun run link:cli` | Build and link the `meowcode` binary globally |
| `bun run --cwd packages/database db:generate` | Generate Prisma client |

<br />

## Author

Built by **Meet Wadekar** — [GitHub](https://github.com/maskedwolf4)

<br />

---

<div align="center">
  <sub>Built with 🐱 and way too much coffee</sub>
</div>
