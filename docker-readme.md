# Commerce Monorepo - Docker Example

A production-ready Docker setup for the Bun + Turborepo commerce monorepo using **Next.js standalone mode**. This example showcases best practices for containerizing the `@shop/storefront` and `@shop/admin` Next.js apps alongside the shared `@shop/ui` and `@shop/server` packages.

## Features

- Multi-stage Docker build for optimal image size
- Next.js standalone mode for minimal production builds
- Monorepo-aware output tracing (`outputFileTracingRoot`)
- One parameterized `Dockerfile` builds either app via `APP_DIR`
- Security best practices (non-root `bun` user)
- Frozen lockfile for reproducible installs
- Production-ready configuration

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)
- [Bun](https://bun.sh) 1.4.5 (for local development outside Docker)

## Quick Start with Docker Compose

The `docker-compose.yml` defines both apps. Run them together or one at a time.

**Storefront** (`http://localhost:3000`):

```bash
docker compose up storefront --build
```

**Admin** (`http://localhost:3001`):

```bash
docker compose up admin --build
```

**Both apps:**

```bash
docker compose up --build
```

**Stop the apps:**

```bash
docker compose down
```

Build-time values (`NEXT_PUBLIC_*`) are passed as build args and baked into the client bundle. Runtime values (`BACKEND_URL`, `LOG_LEVEL`) are passed as container environment variables. Override them from the host shell or a local `.env` file:

```bash
BACKEND_URL=http://host.docker.internal:8443 docker compose up --build
```

### Using Docker Build

The build context is always the repository root so the workspace packages are available.

**Storefront:**

```bash
docker build \
  --build-arg APP_DIR=apps/storefront \
  --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
  --build-arg NEXT_PUBLIC_APP_NAME="App Name" \
  --build-arg BACKEND_URL=http://host.docker.internal:8443 \
  -t shop-storefront .

docker run --rm -p 3000:3000 --add-host=host.docker.internal:host-gateway shop-storefront
```

**Admin:**

```bash
docker build \
  --build-arg APP_DIR=apps/admin \
  --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3001 \
  --build-arg NEXT_PUBLIC_APP_NAME="App Name" \
  --build-arg BACKEND_URL=http://host.docker.internal:8443 \
  -t shop-admin .

docker run --rm -p 3001:3001 -e PORT=3001 --add-host=host.docker.internal:host-gateway shop-admin
```

**Open your browser:**

- Storefront: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3001](http://localhost:3001)

## Project Structure

```
commerce-monorepo/
├── .dockerignore                 # Keeps deps, build output, envs, and docs out of the context
├── Dockerfile                    # Multi-stage Bun + Next.js standalone image (both apps)
├── docker-compose.yml            # Storefront + admin services
├── docker-readme.md              # This file
├── turbo.json
├── apps/
│   ├── storefront/               # @shop/storefront (port 3000)
│   └── admin/                    # @shop/admin (port 3001)
├── packages/
│   ├── ui/                       # @shop/ui
│   └── server/                   # @shop/server
└── package.json
```

## Configuration

### Next.js Standalone Mode

Both apps enable standalone output only when `NEXT_OUTPUT=standalone` is set (the Dockerfile defaults to it):

```typescript
import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  outputFileTracingRoot: path.join(__dirname, "../.."),
};

export default nextConfig;
```

`outputFileTracingRoot` points at the monorepo root so Next.js traces shared workspace code and dependencies into `apps/<app>/.next/standalone` instead of only the app folder.

The standalone output contains only the essential files needed to run the app:

- `apps/<app>/server.js`
- `apps/<app>/.next/...`
- traced `node_modules`

`public` and `.next/static` are copied into the standalone tree by the runner stage, since Next.js does not include them in the standalone folder by default.

### Environment Variables

| Variable | Type | Where | Notes |
| --- | --- | --- | --- |
| `APP_DIR` | Build arg | `docker build` / compose | `apps/storefront` or `apps/admin` |
| `NEXT_OUTPUT` | Build arg | Dockerfile | Defaults to `standalone` |
| `NEXT_PUBLIC_SITE_URL` | Build arg / env | Compose | Inlined into the client bundle at build time |
| `NEXT_PUBLIC_APP_NAME` | Build arg / env | Compose | Inlined into the client bundle at build time |
| `BACKEND_URL` | Build arg + runtime env | Compose | Required by `@shop/server`; runtime override supported |
| `LOG_LEVEL` | Build arg + runtime env | Compose | Pino log level |
| `PORT` | Runtime env | Compose / Dockerfile | `3000` (storefront), `3001` (admin) |
| `HOSTNAME` | Runtime env | Compose / Dockerfile | `0.0.0.0` |

`NEXT_PUBLIC_*` values must be provided at build time. Never bake secrets into build args; pass secrets such as API keys at runtime.

### `.dockerignore`

The `.dockerignore` keeps the build context small and prevents local state from leaking into the image:

- Dependencies and build output (`**/node_modules`, `**/.next`, `.turbo`, `coverage`, `dist`, etc.)
- Git, IDE, docs, and agent files
- Local env files (`.env`, `.env.*`) while keeping `.env.example`
- Docker and CI files not needed during `next build`
- `eslint.config.*`, since linting runs outside the image build

## Dockerfile Highlights

- **Multi-stage build**: separates dependency installation (`dependencies`), build (`builder`), and runtime (`runner`)
- **Workspace-aware install**: copies root and workspace `package.json` files first so dependency layers cache independently of source changes
- **Frozen lockfile**: uses `bun.lock` for reproducible builds
- **Single build target**: `APP_DIR` selects which workspace app to build (`bun run --filter "@shop/<app>" build`)
- **Standalone output**: copies only `.next/standalone` plus `public` and `.next/static`
- **Non-root user**: runs as the built-in `bun` user
- **Writable `.next` directory**: created and owned by `bun` so the server can write prerender cache at runtime
- **Healthcheck**: probes `127.0.0.1:${PORT}` and treats any status below 500 as healthy

## Deployment

This image can be deployed to any container-based platform:

- Google Cloud Run
- AWS ECS/Fargate
- Azure Container Instances
- DigitalOcean App Platform
- Any Kubernetes cluster

### Deploying to Google Cloud Run

1. Install the [Google Cloud SDK](https://cloud.google.com/sdk/docs/install) and authenticate with `gcloud auth login`.
2. Create a project in Google Cloud and ensure billing is enabled.
3. Build the image:

   ```bash
   gcloud builds submit --tag gcr.io/PROJECT-ID/shop-storefront --project PROJECT-ID
   ```

4. Deploy it:

   ```bash
   gcloud run deploy shop-storefront \
     --image gcr.io/PROJECT-ID/shop-storefront \
     --project PROJECT-ID \
     --platform managed \
     --port 3000 \
     --allow-unauthenticated
   ```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js output configuration](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
- [Docker Documentation](https://docs.docker.com/)
- [Next.js Examples](https://github.com/vercel/next.js/tree/canary/examples)
- [Deploy to Vercel](https://vercel.com/new)
