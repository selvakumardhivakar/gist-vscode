import type { UiState, Workspace } from '$lib/types/workspace';
import { seedWorkspace } from './fs';

const UI_KEY = 'snippet-studio-ui';

export async function loadWorkspace(): Promise<Workspace> {
  try {
    const res = await fetch('/api/workspace?id=default', { cache: 'no-store' });
    if (!res.ok) throw new Error(`Load failed: ${res.status}`);
    const payload = await res.json();
    const ws = payload?.workspace;
    if (ws && ws.nodes && Array.isArray(ws.rootIds)) return ws as Workspace;
  } catch (e) {
    console.warn('Failed to load workspace from server, falling back to local/seed', e);
    // fallback to local copy if server unavailable
    try {
      const raw = localStorage.getItem('snippet-studio-workspace');
      if (raw) {
        const ws = JSON.parse(raw);
        if (ws && ws.nodes && Array.isArray(ws.rootIds)) return ws as Workspace;
      }
    } catch {
      // ignore
    }
  }
  return seedWorkspace();
}

export async function saveWorkspace(ws: Workspace): Promise<void> {
  // always keep a local backup
  try {
    localStorage.setItem('snippet-studio-workspace', JSON.stringify(ws));
  } catch {
    // ignore
  }
  const res = await fetch('/api/workspace?id=default', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workspace: ws })
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(`Save failed: ${res.status} ${msg}`);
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
