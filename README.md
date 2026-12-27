# CoSkill

Claude Code plugin providing co-working skills for FDE (Forward Deployed Engineer) projects.

## Skills

- **co-brainstorming** — Explore problems, generate scenarios, and compare approaches before committing to build
- **co-conventions** — Coding conventions for Next.js and Spring Boot projects (modular monolith, REST API, record DTO)
- **co-planning** — Turn a brainstorm into an actionable plan with phases, tasks, and detailed specs

## Install

```bash
# Add marketplace (first time only)
claude plugin marketplace add nhuttranthanh/coskill

# Install plugin
claude plugin install coskill
```

## Usage

In any Claude Code session:

```
/co-brainstorming    # Explore options before building
/co-conventions      # Load coding rules when writing/reviewing code
/co-planning         # Create implementation plan from a brainstorm
```

## Stack Support

- **Frontend:** Next.js 16+ (App Router, TypeScript strict, React Query, Zustand)
- **Backend:** Java 21, Spring Boot 3.2+ (Maven, modular monolith, no Lombok)
- **UI kits:** Tailwind + shadcn/ui or Ant Design
- **Infra:** PostgreSQL 16, Redis 7, Docker Compose, Flyway
