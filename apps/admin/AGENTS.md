<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Admin Conventions

- Define form mutations with `next-safe-action` in `apps/admin/src/lib/safe-action.ts`.
  - Use `adminActionClient` for protected mutations; its middleware resolves `requireAdmin()` and exposes `ctx.sessionKey`.
  - Use the base `actionClient` for login and logout.
  - Validate `FormData` with `.inputSchema(...)` and use `.stateAction()` for forms.
  - Return expected service failures via `returnServerError(result.error)`; do not log them again in actions.
  - Unexpected action failures are normalized and logged once by `handleServerError`, which returns `PublicAppError`.
- Use `useStateAction` from `next-safe-action/hooks` in client form components and read `result.validationErrors`, `result.serverError`, and `result.data`. Do not add custom `ActionState` or server-action wrappers.
- API service functions in `apps/admin/src/lib/api/services.ts` use `withService` and return `ServiceResult<T>`. Server components unwrap results with the shared helper; actions check results explicitly.
- Store only the backend-issued session key in the admin HTTP-only cookie. Do not add JWE/session secrets, store backend cookie jars, or implement app-side session expiry.
