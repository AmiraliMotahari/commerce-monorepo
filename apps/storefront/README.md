# @shop/storefront

Next.js storefront for the commerce monorepo.

## Getting Started

Create a local env file from `.env.example`, then run from the monorepo root:

```bash
bun run dev:storefront
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
bun run --filter @shop/storefront dev
bun run --filter @shop/storefront build
bun run --filter @shop/storefront lint
bun run --filter @shop/storefront typecheck
bun run --filter @shop/storefront test
```

Shared UI primitives live in `@shop/ui` (`packages/ui`), and server infrastructure lives in `@shop/server` (`packages/server`).
