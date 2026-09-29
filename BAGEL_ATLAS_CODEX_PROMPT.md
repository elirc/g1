# Bagel Atlas - Codex Native Build Prompt

Build a production-ready MVP of **The Bagel Atlas**, a critic-first bagel discovery site where every shop profile is sourced from editorial mentions rather than user reviews.

## Product Goal
The MVP is complete when this workflow works end to end:

1. Seed cities into the database
2. Trigger AI research for a city
3. Ingest draft shops and source mentions into the database
4. Review, edit, and publish those shops in an admin panel
5. Render published shops on the public site

The admin workflow is the priority. Public pages come after the research and publishing flow works.

## Stack
- Next.js App Router
- TypeScript
- Neon serverless Postgres
- Drizzle ORM
- Tailwind CSS
- Anthropic Claude with web search enabled
- Vercel deployment

## Required Environment Variables
- `DATABASE_URL`
- `ANTHROPIC_API_KEY`
- `ADMIN_SECRET`

## Execution Rules
- Use server components by default and client components only where necessary
- Keep admin UI functional over fancy
- Keep public UI polished and editorial
- Validate AI output before writing to the database
- Avoid duplicate shop creation when research is run more than once for a city
- Keep migrations and seed scripts safe to re-run
- Fail gracefully when env vars are missing or AI output is malformed

## Data Model
Create:
- `cities`
- `shops`
- `source_mentions`

Important constraint:
- shop slug must be unique within a city via a composite unique constraint on `(cityId, slug)`

## Research Pipeline
Implement `researchCity(cityName: string, cityId: number)` that:
- calls Anthropic with web search enabled
- asks for 8-15 bagel shops with real editorial coverage
- parses structured JSON
- validates the payload
- computes a Bagel Score from source mentions
- upserts shops by city + slug
- replaces source mentions deterministically on re-research
- stores new results as drafts by default
- returns an ingestion summary

Prioritize:
- Eater
- city magazines
- newspapers
- local food media
- respected bloggers

Avoid:
- generic review aggregators
- invented sources
- vague unsupported claims

## Scoring
Implement `computeBagelScore(sourceMentions)` with:

- major mention: +20 each, cap 2
- local mention: +12 each, cap 3
- blogger mention: +6 each, cap 4

Sentiment multipliers:
- `highly_praised`: 1.0
- `recommended`: 0.8
- `mentioned`: 0.5
- `mixed`: 0.3

Clamp final score to `0-100`.

## Routes
Implement:
- `POST /api/research`
- `GET/POST /api/admin/cities`
- `PATCH/DELETE /api/admin/cities/[id]`
- `GET/POST /api/admin/shops`
- `GET/PATCH/DELETE /api/admin/shops/[id]`

Protect all admin and research routes with the admin secret in the `Authorization` header.

## Admin Pages
Implement:
- `/admin`
- `/admin/research`
- `/admin/shops`
- `/admin/shops/[id]`

The admin must support:
- city list
- research trigger
- shop list
- edit shop fields
- review source mentions
- delete source mentions
- publish and unpublish shops

## Public Pages
Implement:
- `/`
- `/cities`
- `/cities/[citySlug]`
- `/cities/[citySlug]/[shopSlug]`

Public pages should show only published content.

## Design Direction
Visual tone:
- editorial food magazine
- warm, confident, slightly retro
- diner menu meets Condé Nast food feature

Palette:
- background `#FAF7F2`
- ink `#1C1008`
- accent `#D4872A`
- muted sage secondary tones

Typography:
- Playfair Display for headings
- DM Sans for body

The Bagel Score should be the visual hero on shop pages.

## Order Of Work
1. Schema, migrations, seed
2. Scoring and research pipeline
3. Research route
4. Admin APIs and admin pages
5. Public pages
6. Visual polish

## Acceptance Criteria
- `npm run db:migrate` works
- `npm run db:seed` works
- admin can trigger research for a seeded city
- research creates draft shops and source mentions
- admin can edit and publish a shop
- homepage lists only cities with published shops
- city pages sort published shops by Bagel Score descending
- shop pages render source-backed detail cards
- app is deployable to Vercel
