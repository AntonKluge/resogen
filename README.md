# Resogen

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A real-time collaborative editor for drafting UN resolutions, built for Model United Nations conferences. Multiple delegates can work on the same resolution simultaneously with instant sync and live PDF preview.

**Live Demo:** Available on request - contact the author below

![Resogen Editor](docs/editor-screenshot.png)

## Quick Start

```bash
# Clone and install
git clone https://github.com/antonkluge/resogen.git && cd resogen
corepack enable && yarn install

# Configure environment
cp .env.example .env
# Edit .env and set WORKER_API_KEY (generate with: openssl rand -base64 32)

# Build shared package and set up LaTeX template
yarn workspace @resogen/shared build
yarn setup:clone
yarn dev:all        # Terminal 1: frontend + backend
yarn dev:worker     # Terminal 2: worker
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- **Real-time collaboration** - Multiple users can edit the same resolution simultaneously with live synchronization
- **Structured resolution format** - Built-in support for preambles and operative clauses following UN resolution conventions
- **Live PDF preview** - See your resolution compiled to a properly formatted PDF as you work
- **Committee support** - Create resolutions for General Assembly, Security Council, and ECOSOC
- **Mobile-friendly** - Responsive interface that works on desktop and mobile devices
- **Resizable panels** - Adjust the editor and PDF preview layout to your preference
- **Distributed worker architecture** - Anyone can contribute PDF compilation compute power by running a worker, even behind a NAT

## Prerequisites

- Node.js 20 or later
- Yarn 4 (enabled via Corepack)
- A LaTeX distribution (texlive-full) on the worker machine for PDF compilation

## Configuration

### Environment Variables

**Frontend** (set during build for Docker):
| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | - |
| `NEXT_PUBLIC_SYNC_URL` | WebSocket sync URL | `ws://localhost:3001/sync` |

**Backend**:
| Variable | Description | Default |
|----------|-------------|---------|
| `BACKEND_DATABASE_PATH` | Path to SQLite database | `documents.sqlite` |
| `BACKEND_CORS_ORIGINS` | Comma-separated allowed origins | `http://localhost:3000` |
| `BACKEND_COMPILE_TIMEOUT_MS` | PDF compilation timeout | `30000` |
| `BACKEND_MAX_DOCUMENT_SIZE` | Maximum document size in bytes | `1048576` |

**Worker**:
| Variable | Description | Default |
|----------|-------------|---------|
| `WORKER_SERVER_URL` | Backend server URL to connect to | - |
| `WORKER_API_KEY` | API key for worker authentication | - |

## Docker Deployment

Each application has its own Dockerfile in its respective directory:

- `apps/frontend/Dockerfile`
- `apps/backend/Dockerfile`
- `apps/worker/Dockerfile`

Build examples:

```bash
# Frontend (requires build args)
docker build -t resogen-frontend \
  --build-arg NEXT_PUBLIC_API_URL=https://api.example.com \
  --build-arg NEXT_PUBLIC_SYNC_URL=wss://api.example.com/sync \
  -f apps/frontend/Dockerfile .

# Backend
docker build -t resogen-backend -f apps/backend/Dockerfile .

# Worker (includes texlive-full, large image)
docker build -t resogen-worker -f apps/worker/Dockerfile .
```

## Distributed Worker Architecture

Resogen uses a distributed architecture where PDF compilation workers connect outbound to the backend server. This design allows anyone to contribute compute power to the platform, even from machines behind NAT or firewalls.

```
┌─────────────────┐                      ┌─────────────────┐
│    Worker 1     │                      │                 │
│   (Home PC)     │───── connect ───────▶│    Backend      │
│   behind NAT    │◀═══════════════════▶ │    Server       │
└─────────────────┘   bidirectional      │                 │
                                         │                 │
┌─────────────────┐                      │                 │
│    Worker 2     │───── connect ───────▶│  Public /work   │
│   (Cloud VM)    │◀═══════════════════▶ │    endpoint     │
└─────────────────┘   bidirectional      │                 │
                                         └─────────────────┘
```

Workers initiate outbound WebSocket connections to the backend's public `/work` endpoint. Once established, communication flows bidirectionally over the same connection, allowing workers to operate behind NAT without exposing any ports.

### How It Works

1. Workers initiate outbound WebSocket connections to the backend's `/work` endpoint
2. The backend queues compilation jobs and distributes them to available workers
3. Workers process jobs locally using their LaTeX installation and return results
4. No inbound ports need to be open on the worker machine

### Contributing a Worker

To contribute PDF compilation capacity to a Resogen instance:

1. Install the prerequisites (Node.js 20+, Yarn 4, texlive-full)
2. Clone and build the project
3. Configure the worker environment:
   ```bash
   export WORKER_SERVER_URL=wss://resogen-backend.example.com/work
   export WORKER_API_KEY=your-api-key
   ```
4. Start the worker:
   ```bash
   yarn dev:worker
   ```

Or run via Docker:

```bash
docker run -d \
  -e WORKER_SERVER_URL=wss://resogen-backend.example.com/work \
  -e WORKER_API_KEY=your-api-key \
  resogen-worker
```

The worker will automatically connect to the backend and begin processing compilation jobs.

## Development

### Common Commands

```bash
yarn dev:all          # Start frontend + backend
yarn dev:worker       # Start worker separately
yarn build:all        # Build all applications
yarn lint             # Run linting
yarn lint:fix         # Fix linting issues
yarn test             # Run tests
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

**Anton Kluge** - [anton.kluge@mailbox.org](mailto:anton.kluge@mailbox.org)
