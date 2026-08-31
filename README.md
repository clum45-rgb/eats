# Eats

Scan your fridge, track what’s in your kitchen, and see which recipes you can make.

Eats is a Next.js App Router app backed by Supabase and OpenAI. Upload a fridge photo to detect ingredients, manage inventory and a shopping list, then get ranked recipe matches based on what you have — including fuzzy “maybe” matches via aliases and vector similarity.

## Features

- **Auth** — email/password sign up and sign in (Supabase Auth)
- **Scan** — upload a fridge/pantry photo → OpenAI vision detects ingredients → review quantities/units → add to inventory
- **Inventory** — add, stack, delete, and clear ingredients; names are normalized; embeddings are stored for matching
- **Recipes** — browse available recipes
- **Matches** — rank recipes against your inventory with **exact / maybe / missing**, have/need amounts, and a 0–1 score
- **Shopping list** — add missing ingredients, purchase into inventory, clear all

### Matching rules (summary)

| Result | When |
|--------|------|
| **Exact** | Enough of the literal ingredient name |
| **Maybe** | Aliases and/or vector-similar substitutes pool enough to cover the need |
| **Missing** | Still short after pooling; partial stock still gets partial score credit |

Maybe matches are scored at `0.85 × quantity ratio`. Recipe score is the average over its ingredients.

## Stack

- **Next.js 16** (App Router) + React 19 + TypeScript
- **Supabase** — auth, Postgres, storage
- **OpenAI** — vision (scan) + `text-embedding-3-small` (similarity)
- **Tailwind CSS v4** + shadcn/ui

## Getting started

### 1. Install

```bash
npm install
```

### 2. Environment

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
```

`SUPABASE_SERVICE_ROLE_KEY` is used for vector similarity lookups and the embedding backfill script.

### 3. Database

Expect tables along the lines of:

- `inventory_ingredients` (includes `embedding vector(1536)`)
- `shopping_ingredients`
- `recipes` / `recipe_ingredients`
- Storage bucket for ingredient images
- RPC `match_ingredients_to_inventory` for pgvector similarity search

Enable the `vector` extension if you haven’t already.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run backfill:embeddings` | One-time: write embeddings onto inventory rows missing them |

Backfill:

```bash
npm run backfill:embeddings
```

## App routes

| Path | Purpose |
|------|---------|
| `/` | Home |
| `/pages/scan` | Fridge scan |
| `/pages/inventory` | Inventory |
| `/pages/recipes` | Recipe list |
| `/pages/reccomendations` | Matches (typo preserved in route) |
| `/pages/shopping-list` | Shopping list |
| `/pages/signin` / `/pages/signup` | Auth |

## Project layout

```
src/
  app/           # App Router pages + server actions
  components/    # UI, scan flow, shopping list controls
  lib/           # ingredients matching, aliases, supabase, utils
  services/      # inventory, recipes, scan, embeddings, shopping list
scripts/         # embedding backfill (and local test helpers)
```

## License

Private project (`0.1.0`).
