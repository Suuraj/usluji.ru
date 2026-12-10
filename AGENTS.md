# AGENTS.md — usluji.ru

Peer-to-peer platform for everyday tasks and work cooperation

## Target Stack & Architecture
- Backend (`backend/`): Go, layered architecture (`handler` -> `service` -> `repository`)
- Frontend (`frontend/`): React, TypeScript, Vite, Tailwind CSS (`clsx` + `tailwind-merge`), `@tanstack/react-query`, `react-hook-form` + `zod`
- Migrate API contracts to OpenAPI as a single source of truth and auto-generate Go and TypeScript types/clients from it

## Development Principles
- Write idiomatic, reliable code following modern best practices, adhering to KISS, YAGNI, and DRY without over-engineering
- Avoid comments: code must be self-documenting
- Keep a consistent UI design on the frontend; extract reusable styles and use base components. Rely on Prettier/ESLint for formatting and class sorting, not manual edits
- Edit files directly via IDE tools (diff); do not paste full file contents into the chat
