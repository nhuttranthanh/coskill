# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

CoSkill — project initialized, architecture not yet defined. Update this file as the codebase takes shape.

## Model policy

Default model is Sonnet and the advisor is Opus (`.claude/settings.json`). The user does not choose the model: Claude triages every request and escalates when needed.

1. **Triage first.** Rate the request as simple or complex in one line before working. Brainstorming, requirements analysis and comparing options are **simple by default** (who the users are, which sign-in methods, validation rules, which library, naming).
2. **Complex only when the answer commits to something hard to reverse or high-risk:** security-critical design that will be implemented (password storage, sessions, tokens, permissions), migrations or deleting real data, handling real user data or payments, or a design several teams will build on.
3. **Simple:** do it directly on the current model. Do not call the advisor.
4. **Complex:** call `advisor` once before the final recommendation (again only if the plan changes substantially). If the advisor is unavailable, delegate the analysis to a subagent with `model: opus` and give it a short context summary. This is the standing authorization to use a costlier model.
5. **Escalate on trouble:** conflicting results or a recurring error also warrant an advisor call.
6. **Say so:** put `Level: simple` or `Level: complex (reason)` on the first line, and say when you escalated.
7. **Reply in the chat, and save each brainstorm analysis** to `brainstorms/YYYYMMDDHHMMSS_<slug>_brainstorm.md` (timestamp from `date +%Y%m%d%H%M%S`; slug auto-suggested from context, confirmed by user). The saved file starts with a YAML header (`id` = timestamp, `slug`, `title`, `request`, `level`, `status: active`, and `refines: <id>` when it continues an earlier brainstorm on the same topic; set the earlier file to `status: superseded`). The chat reply still starts with the `Level:` line. Create no other files unless the user asks.
8. **Planning from a brainstorm:** use the file the user names. Otherwise list the `status: active` brainstorms by `title` and ask which one; never assume the newest. For a `refines` chain, use the last one and read the earlier ones for context. Save the plan to `plans/YYYYMMDDHHMMSS_plan/` (folder with `plan.md` overview + `specs/T*.md` per task; skill `co-planning`), record `source:` in it, and set the brainstorm to `status: planned`.

Cost notes: each advisor call re-reads the whole transcript uncached at Opus rates, so keep sessions short and calls few. `/advisor off` disables it for quick tasks. Keep this file and skill descriptions short; they load every session.

## Plugin output directory

Khi coskill được dùng như plugin ở workspace khác, skill output (brainstorms, plans) mặc định vào `.coskill/`. Workspace có thể config đường dẫn khác bằng cách thêm vào CLAUDE.md:

```markdown
coskill-dir: docs/decisions
```

→ Output sẽ vào `docs/decisions/brainstorms/` và `docs/decisions/plans/`. Trong repo coskill, output vẫn ở root (`brainstorms/`, `plans/`).

## Git workflow

- `main` is the release branch. Only `dev` may be merged into `main`.
- `dev` is the integration branch. Create every working branch from `dev`, and open every PR into `dev`.
- Never push to `main` or `dev` directly; go through a PR.
- `.github/workflows/branch-policy.yml` fails any PR into `main` whose head is not `dev`. It only blocks merging once branch protection on `main` requires the `enforce` check.

## Commands

Frontend (run in `frontend/`; copy `.env.example` to `.env.local` first):

- `npm run dev` / `npm run build` / `npm run lint` / `npm run typecheck`

Docker (from repo root): `docker compose up --build` (dev, hot reload); `docker compose -f docker-compose.prod.yml up --build` (prod, needs `NEXT_PUBLIC_API_URL`).

## Architecture

- Frontend: Next.js 16+ (App Router, TypeScript strict)
- UI kit: Tailwind + shadcn/ui (dự án tùy biến nhiều). Dự án cần nhanh thì dùng Ant Design. Mỗi dự án một bộ
- Backend: Java 21, Spring Boot 3.2+, Maven, Spring Data JPA
- Database: PostgreSQL 16, Redis 7 (cache/session)
- Infra: Docker Compose (dev + prod), Flyway migrations
- Auth: Spring Security + JWT
- Modular monolith: mỗi module (product, inventory, order, customer, report) là 1 package độc lập, giao tiếp qua interface
- Coding rules chi tiết: gọi `/co-implement` khi implement task từ plan spec
