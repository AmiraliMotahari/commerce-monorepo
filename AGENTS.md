# Commerce Monorepo Agent Guide

Bun + Turborepo workspace for the commerce storefront, admin app, and shared packages.

## Workspace Layout

- `apps/storefront` (`@shop/storefront`) — Next.js 16.5.3 customer storefront on port `3000`.
- `apps/admin` (`@shop/admin`) — Next.js 16.5.3 admin app on port `3001`.
- `packages/ui` (`@shop/ui`) — shared shadcn/Radix UI primitives, hooks, utils, and global styles.
- `packages/server` (`@shop/server`) — shared server-only error handling, Pino logger, service orchestrator, auth services, and axios client.

## Commands

Use `bun`; do not use `npm`, `pnpm`, or `yarn`.

Run workspace commands from the repository root:

```bash
bun install
bun run dev
bun run dev:storefront
bun run dev:admin
bun run build
bun run lint
bun run typecheck
bun run test
```

Run a script for one package:

```bash
bun run --filter @shop/storefront <script>
bun run --filter @shop/server <script>
```

Before finishing a change, run the affected package's `typecheck`, `lint`, and `test`; run `build` as well for Next.js route or config changes.

## Conventions

- Apps use the `src/` layout: `src/app`, `src/components`, `src/lib`, `src/hooks`.
- App path aliases are `@/*` → `./src/*`, `@shop/ui/*`, and `@shop/server/*`.
- Shared UI primitives belong in `packages/ui/src/components` and are imported with `@shop/ui/components/*`.
- Shared UI hooks belong in `packages/ui/src/hooks` and are imported with `@shop/ui/hooks/*`.
- Shared UI utilities belong in `packages/ui/src/lib` and are imported with `@shop/ui/lib/*`.
- Do not duplicate shadcn primitives inside apps; add new shared primitives to `packages/ui`.
- Shared server-only infrastructure belongs in `packages/server`; import it with `@shop/server/error`, `@shop/server/logger/*`, `@shop/server/service/*`, or `@shop/server/auth/*`.
- Server operations must use `withService` and return `ServiceResult`; do not add direct catch/log wrappers around app operations.
- Normalize failures through `@shop/server/error` `AppError` adapters and expose only `PublicAppError` fields. Log with `appLogger`, never raw `console.*`.
- Admin mutations must use `next-safe-action` through `apps/admin/src/lib/safe-action.ts`; validate `FormData` with action input schemas and use the action hooks instead of custom state/action wrappers.
- Treat the backend session cookie issued at login as authoritative. Apps may store its opaque session key in an HTTP-only app cookie, but must not encrypt custom sessions, store backend cookie jars, or duplicate backend session expiry/revocation logic.
- Keep app-specific actions and data layers inside the app; keep package-internal imports relative.
- Packages must not import app code or app-only aliases such as `@/`.

## Next.js

- Each app has its own generated `AGENTS.md` and Next.js configuration.
- Read the relevant guide in `node_modules/next/dist/docs/` before editing Next.js APIs; this Next.js version has breaking changes.
- Preserve server/client boundaries and existing `cacheComponents`, `partialPrefetching`, `reactCompiler`, and `typedEnv` settings unless the task explicitly requires changing them.
- Do not move generated Next.js rule blocks from `apps/*/AGENTS.md` into this root file.

## Environment And Testing

- Create local env files from `apps/storefront/.env.example`; never commit `.env.local` or other secret env files.
- Tests use Vitest. `@shop/server` owns server package tests; the storefront owns app tests.
- Keep `server-only` aliased to its Vitest mock in test configs.

## Git

- Do not commit changes unless explicitly requested.
