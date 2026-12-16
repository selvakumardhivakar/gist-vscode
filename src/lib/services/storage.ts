import type { UiState, Workspace } from '$lib/types/workspace';
import { seedWorkspace } from './fs';

const UI_KEY = 'snippet-studio-ui';
const LOCAL_BACKUP_KEY = 'snippet-studio-workspace-backup';

export class AuthError extends Error {
  constructor() {
    super('Unauthorized');
    this.name = 'AuthError';
  }
}

export async function loadWorkspace(): Promise<{ workspace: Workspace; fromCloud: boolean }> {
  const res = await fetch('/api/workspace?id=default', {
    cache: 'no-store',
    credentials: 'same-origin'
  });
  if (res.status === 401) throw new AuthError();
  if (!res.ok) {
    // fallback to local backup if server unavailable
    const backup = readLocalBackup();
    if (backup) return { workspace: backup, fromCloud: false };
    throw new Error(`Load failed: ${res.status}`);
  }
  const payload = await res.json();
  const ws = payload?.workspace;
  if (ws && ws.nodes && Array.isArray(ws.rootIds)) {
    writeLocalBackup(ws as Workspace);
    return { workspace: ws as Workspace, fromCloud: true };
  }
  // no workspace yet in DB - seed
  const seeded = seedWorkspace();
  return { workspace: seeded, fromCloud: false };
}

export async function saveWorkspace(ws: Workspace): Promise<void> {
  // always keep a local backup
  writeLocalBackup(ws);

  const res = await fetch('/api/workspace?id=default', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ workspace: ws })
  });
  if (res.status === 401) throw new AuthError();
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(`Save failed: ${res.status} ${msg}`);
  }
}

function readLocalBackup(): Workspace | null {
  try {
    const raw = localStorage.getItem(LOCAL_BACKUP_KEY);
    if (!raw) return null;
    const ws = JSON.parse(raw);
    if (ws && ws.nodes && Array.isArray(ws.rootIds)) return ws as Workspace;
  } catch {
    // ignore
  }
  return null;
}

function writeLocalBackup(ws: Workspace) {
  try {
    localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(ws));
  } catch {
    // ignore
  }
}

export async function loadUiState(): Promise<UiState> {
  try {
    const raw = localStorage.getItem(UI_KEY);
    if (raw) return JSON.parse(raw) as UiState;
  } catch {
    // ignore
  }
  return { sidebarWidth: 260, sidebarVisible: true };
}

export async function saveUiState(ui: UiState): Promise<void> {
  try {
    localStorage.setItem(UI_KEY, JSON.stringify(ui));
  } catch {
    // ignore
  }
}

export function exportWorkspace(ws: Workspace): string {
  return JSON.stringify(ws, null, 2);
}

export function parseWorkspace(json: string): Workspace | null {
  try {
    const data = JSON.parse(json);
    if (!data || typeof data !== 'object') return null;
    if (!data.nodes || typeof data.nodes !== 'object') return null;
    if (!Array.isArray(data.rootIds)) return null;
    if (!Array.isArray(data.openTabIds)) return null;
    for (const node of Object.values(data.nodes as Record<string, any>)) {
      if (!node || typeof node !== 'object') return null;
      if (node.type !== 'file' && node.type !== 'folder') return null;
      if (typeof node.name !== 'string' || typeof node.id !== 'string') return null;
    }
    return data as Workspace;
  } catch {
    return null;
  }
}
