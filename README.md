# Snippet Studio

A VSCode-inspired web app for saving and organizing code snippets. Built with **SvelteKit + Svelte 5 + TypeScript** and **Monaco Editor**.

## Features

- VSCode-like workbench UI (activity bar, explorer, tabs, status bar)
- Folder/file tree with create, rename, delete
- Monaco editor with syntax highlighting, minimap, and VSCode Dark+ theme
- Autosave to browser storage (IndexedDB) — survives refresh
- Export / Import workspace as JSON for backup
- No backend, no terminal, no compiler — just snippets

## Tech

- SvelteKit (SPA mode, `ssr = false`)
- Svelte 5 runes for state
- Monaco Editor
- IndexedDB via `idb`
- Static adapter build (Vercel-ready)

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

- Import the `snippet-studio` folder as a project in Vercel.
- Framework preset: **SvelteKit** (or auto-detect).
- Build command: `npm run build`
- Output directory: `build`

No environment variables required.
