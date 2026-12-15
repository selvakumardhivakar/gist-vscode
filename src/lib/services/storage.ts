import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { UiState, Workspace } from '$lib/types/workspace';
import { seedWorkspace } from './fs';

interface SnippetDB extends DBSchema {
  workspace: {
    key: string;
    value: Workspace;
  };
  ui: {
    key: string;
    value: UiState;
  };
}

const DB_NAME = 'snippet-studio';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<SnippetDB>> | null = null;

function getDB(): Promise<IDBPDatabase<SnippetDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SnippetDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('workspace')) {
          db.createObjectStore('workspace');
        }
        if (!db.objectStoreNames.contains('ui')) {
          db.createObjectStore('ui');
        }
      }
    });
  }
  return dbPromise;
}

const WS_KEY = 'main';
const UI_KEY = 'main';

export async function loadWorkspace(): Promise<Workspace> {
  try {
    const db = await getDB();
    const ws = await db.get('workspace', WS_KEY);
    if (ws && ws.nodes && ws.rootIds) return ws;
  } catch (e) {
    console.warn('Failed to load workspace from IndexedDB, using seed', e);
  }
  return seedWorkspace();
}

export async function saveWorkspace(ws: Workspace): Promise<void> {
  try {
    const db = await getDB();
    await db.put('workspace', ws, WS_KEY);
  } catch (e) {
    console.warn('Failed to save workspace', e);
  }
}

export async function loadUiState(): Promise<UiState> {
  try {
    const db = await getDB();
    const ui = await db.get('ui', UI_KEY);
    if (ui) return ui;
  } catch {
    // ignore
  }
  return { sidebarWidth: 260, sidebarVisible: true };
}

export async function saveUiState(ui: UiState): Promise<void> {
  try {
    const db = await getDB();
    await db.put('ui', ui, UI_KEY);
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
    // basic shape validation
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
