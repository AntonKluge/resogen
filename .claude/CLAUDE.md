# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Resogen is a real-time collaborative editor for UN resolutions, designed for Model United Nations conferences. It's a TypeScript monorepo using Yarn 4 workspaces with three applications (frontend, backend, worker) and a shared package.

## Commands

### Development

```bash
yarn dev:all              # Start frontend + backend concurrently
yarn dev:frontend         # Next.js dev server (localhost:3000)
yarn dev:backend          # Express server with tsx watch
yarn dev:worker           # Worker with tsx watch
```

### Building

```bash
yarn build:all            # Build all workspaces
yarn workspace @resogen/shared build  # Must build shared first after changes
```

### Linting & Testing

```bash
yarn lint                 # ESLint across all workspaces
yarn lint:fix             # ESLint with autofix
yarn lint:format          # Prettier format entire repo
yarn test                 # Jest across all workspaces
yarn workspace backend test        # Run backend tests only
yarn workspace backend test:watch  # Watch mode for backend tests
```

### Workspace Commands

```bash
yarn workspace <name> <command>    # Run command in specific workspace
yarn workspaces foreach run <cmd>  # Run across all workspaces
```

## Architecture

### Monorepo Structure

- `apps/frontend/` - Next.js 15 + React 19 + Tailwind CSS + Quill editor
- `apps/backend/` - Express 5 + HocusPocus collaboration server (port 3001 internally, exposed as 2999)
- `apps/worker/` - Background worker for PDF compilation
- `packages/shared/` - Shared types and utilities (`@resogen/shared`)

### Real-Time Collaboration Flow

1. Frontend connects to backend via WebSocket (`/sync` endpoint)
2. Document changes sync via Yjs CRDTs through HocusPocus
3. Compilation requests go to `/compile` endpoint
4. Backend queues jobs to worker via WebSocket (`/work` endpoint)
5. Worker processes compilation and returns PDF result

### Key Shared Types

- `CompileRequest` / `CompileResult` - PDF compilation workflow
- `WorkRequest` - Worker job messages
- `ResolutionConfig` - Document configuration
- Constants: `PREAMBLES_KEY`, `OPERATIVES_KEY` for Yjs document structure

### Frontend Component Organization

- `app/components/common/` - Base components (BaseButton, BaseContainer, BaseField)
- `app/components/editor/` - Editor components (DocumentEditor, QuillEditorClient, PDFViewer)
- `app/components/ui/` - shadcn/ui Radix components
- `app/components/resolution/` - Resolution-specific UI
- `app/hooks/` - Custom hooks (useCollaborativeEditor, useResolutions)

### Backend Middleware Stack

Security middleware in `apps/backend/src/lib/middlewares.ts`: Helmet, CORS, rate limiting (1000 req/15min on /compile), Morgan logging, compression.

### Environment Variables

Backend reads from `BACKEND_*` env vars (see `apps/backend/src/lib/config.ts`):

- `BACKEND_DATABASE_PATH` - SQLite location
- `BACKEND_CORS_ORIGINS` - Comma-separated allowed origins
- `BACKEND_COMPILE_TIMEOUT_MS` - Compilation timeout (default 30000)

Worker reads `WORKER_SERVER_URL`, `WORKER_API_KEY` for backend connection.

Frontend uses `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SYNC_URL`.

## TypeScript Configuration

- Path aliases: `@/*` maps to `src/` or `app/`, `@resogen/shared` for shared package
- Backend/Worker output to `dist/` as CommonJS
- Frontend transpiles `@resogen/shared` via Next.js config
- Always rebuild shared package after type changes: `yarn workspace @resogen/shared build`

## Code Style

- Prettier: 80 char width, single quotes, trailing commas, semicolons
- 2-space indentation, LF line endings
- ESLint: Unused vars prefixed with `_` are allowed
