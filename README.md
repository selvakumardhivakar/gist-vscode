# Snippet Studio

A VSCode-inspired web app for saving and organizing code snippets. Built with **SvelteKit + Svelte 5 + TypeScript** and **Monaco Editor**.

## Features

- VSCode-like workbench UI (activity bar, explorer, tabs, status bar)
- Folder/file tree with create, rename, delete
- Monaco editor with syntax highlighting, minimap, and VSCode Dark+ theme
- **Cloud save** to Neon Postgres (via SvelteKit API route)
- Local backup fallback in browser storage
- Export / Import workspace as JSON
- No terminal, no compiler — just snippets

## Tech

- SvelteKit (SPA UI + server API route)
- Svelte 5 runes for state
- Monaco Editor
- Neon serverless Postgres (`@neondatabase/serverless`)
- Vercel adapter

## Setup

1. Install deps:
```bash
npm install
```

2. Create `.env.local`:
```bash
DATABASE_URL=your_neon_connection_string
```

3. Run dev:
```bash
npm run dev
```

The app will create the required `workspaces` table automatically on first API use.

## Deploy to Vercel

- Import the `snippet-studio` project.
- Framework preset: **SvelteKit**.
- Add environment variable `DATABASE_URL` (Neon connection string) in Vercel Project Settings.
- Deploy.

## Notes

- Workspace is currently stored under a single default workspace id (`default`).
- For real multi-user support, add auth and per-user workspace IDs.
