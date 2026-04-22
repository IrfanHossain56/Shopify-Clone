# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Lumen & Loom Storefront

Editorial ecommerce site for home goods (lighting, ceramics, textiles, furniture, decor).

- `artifacts/shop` — React + Vite storefront mounted at `/`. Pages: Home, Shop (with category, search), Product detail, Cart, Checkout, Order confirmation, 404. Layout with Header (cart sheet, search) + Footer.
- `artifacts/api-server` — Express API at `/api`. Routes: products, categories, storefront/home, cart, orders.
- `lib/db` — Drizzle schema: categories, products, carts, cart_items, orders, order_items.
- `lib/api-spec/openapi.yaml` — single source of truth; codegen produces `lib/api-client-react` (React Query hooks) and `lib/api-zod` (zod validators).
- `scripts` — `pnpm --filter @workspace/scripts run seed` seeds 14 products across 5 categories.
- Cart persistence: localStorage `lumen_cart_id` via `useCartId()` hook.
- Pricing: shipping flat $8 (free over $150), tax 8.75%.
- Orval naming convention: request body schemas use `*Input` suffix to avoid collision with TS types; avoid query params on routes whose generated `*Params` would clash with another operation's params.
