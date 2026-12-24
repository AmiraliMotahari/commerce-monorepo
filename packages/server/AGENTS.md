# Server Package Agent Guide

Shared server-only infrastructure for the storefront and admin apps.

## Boundaries

- Keep this package free of app imports and app-only aliases such as `@/`.
- Mark runtime modules that depend on server APIs with `import "server-only";`.
- Import from the package entrypoints: `@shop/server/error`, `@shop/server/logger/*`, `@shop/server/service/*`, `@shop/server/auth/*`, and `@shop/server/backend`.

## Errors And Logging

- Represent expected application failures with `AppError`; expose only `PublicAppError` to clients.
- Register new integration error adapters in `src/error/adapters/normalize.adapter.ts` and cover them in `src/error/error-system.test.ts`.
- Normalize unknown failures before logging. Use `appLogger`; never log credentials, session keys, cookies, CSRF tokens, or raw request bodies.
- Do not add diagnostic details or backend response bodies to public errors.

## Services

- Wrap operations with `withService(serviceName, fn, fallbackMessage)` and return its `ServiceResult`.
- `withService` logs normalized failures once and rethrows Next.js navigation errors. Do not add `console.*`, custom try/catch logging, or duplicate error normalization around service calls.
- Callers must handle `result.success`; expected failures should be returned through `returnServerError(result.error)` in actions.

## Backend Client

- Keep CSRF fetching and cookie merging internal to the backend client.
- Backend request options and results expose only the opaque `sessionKey`, not the backend cookie jar.
- Treat the backend-issued session cookie as authoritative for expiry, idle timeout, rotation, and revocation.

## Checks

Run `bun run --filter @shop/server typecheck`, `bun run --filter @shop/server lint`, and `bun run --filter @shop/server test` before finishing.
