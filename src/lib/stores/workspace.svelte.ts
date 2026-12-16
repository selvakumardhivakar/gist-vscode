import type { NodeId, UiState, Workspace, WsNode } from '$lib/types/workspace';
import {
  closeTab,
  createFile,
  createFolder,
  deleteNode,
  nameExists,
  openFile,
  renameNode,
  seedWorkspace,
  setActiveTab,
  toggleFolder,
  uniqueName,
  updateFileContent
} from '$lib/services/fs';
import { AuthError, loadUiState, loadWorkspace, saveUiState, saveWorkspace } from '$lib/services/storage';

function createWorkspaceStore() {
  let workspace = $state<Workspace>(seedWorkspace());
  let ui = $state<UiState>({ sidebarWidth: 260, sidebarVisible: true });
  let ready = $state(false);
  let saveStatus = $state<'saved' | 'saving' | 'error' | 'idle'>('idle');
  let saveError = $state<string | null>(null);
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  let authLost = $state(false);

  async function persistNow() {
    try {
      await saveWorkspace(workspace);
      saveStatus = 'saved';
      saveError = null;
    } catch (e: any) {
      if (e instanceof AuthError) {
        authLost = true;
        saveStatus = 'error';
        saveError = 'Session expired';
        if (typeof window !== 'undefined') window.location.href = '/login';
        return;
      }
      console.error('Save failed', e);
      saveStatus = 'error';
      saveError = e?.message || 'Save failed';
    }
  }

  function scheduleSave() {
    if (authLost) return;
    saveStatus = 'saving';
    saveError = null;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      void persistNow();
    }, 600);
  }

  function flushSave() {
    if (authLost) return;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    void persistNow();
  }

  async function init() {
    try {
      const [loaded, uiState] = await Promise.all([loadWorkspace(), loadUiState()]);
      workspace = loaded.workspace;
      ui = uiState;
      ready = true;
      saveStatus = 'saved';
      // If DB had no workspace yet, persist the seeded one so it becomes the shared admin workspace
      if (!loaded.fromCloud) {
        await saveWorkspace(workspace);
      }
    } catch (e: any) {
      if (e instanceof AuthError) {
        authLost = true;
        if (typeof window !== 'undefined') window.location.href = '/login';
        return;
      }
      console.error('Init load failed', e);
      const uiState = await loadUiState();
      ui = uiState;
      ready = true;
      saveStatus = 'error';
      saveError = 'Could not load cloud workspace';
    }
  }

  function persistUi() {
    void saveUiState(ui);
  }

  return {
    get workspace() { return workspace; },
    get ui() { return ui; },
    get ready() { return ready; },
    get saveStatus() { return saveStatus; },
    get saveError() { return saveError; },
    get authLost() { return authLost; },
    get activeNode(): WsNode | null {
      if (!workspace.activeTabId) return null;
      return workspace.nodes[workspace.activeTabId] || null;
    },
    init,
    flushSave,
    setSidebarWidth(width: number) {
      ui = { ...ui, sidebarWidth: Math.min(520, Math.max(160, width)) };
      persistUi();
    },
    toggleSidebar() {
      ui = { ...ui, sidebarVisible: !ui.sidebarVisible };
      persistUi();
    },
    open(id: NodeId) {
      workspace = openFile(workspace, id);
      scheduleSave();
    },
    closeTab(id: NodeId) {
      workspace = closeTab(workspace, id);
      scheduleSave();
    },
    setActive(id: NodeId) {
      workspace = setActiveTab(workspace, id);
      scheduleSave();
    },
    toggleFolder(id: NodeId) {
      workspace = toggleFolder(workspace, id);
      scheduleSave();
    },
    updateContent(id: NodeId, content: string) {
      workspace = updateFileContent(workspace, id, content);
      scheduleSave();
    },
    newFile(parentId: NodeId | null) {
      const name = uniqueName(workspace, parentId, 'untitled.txt', 'file');
      workspace = createFile(workspace, parentId, name);
      scheduleSave();
      return workspace.activeTabId;
    },
    newFolder(parentId: NodeId | null) {
      const name = uniqueName(workspace, parentId, 'New Folder', 'folder');
      workspace = createFolder(workspace, parentId, name);
      scheduleSave();
      const folder = Object.values(workspace.nodes).find(
        (n) => n.type === 'folder' && n.parentId === parentId && n.name === name
      );
      return folder?.id || null;
    },
    rename(id: NodeId, name: string): { ok: boolean; error?: string } {
      const trimmed = name.trim();
      if (!trimmed) return { ok: false, error: 'Name cannot be empty' };
      if (/[\\\/]/.test(trimmed)) return { ok: false, error: 'Name cannot contain / or \\' };
      const node = workspace.nodes[id];
      if (!node) return { ok: false, error: 'Not found' };
      if (nameExists(workspace, node.parentId, trimmed, id)) {
        return { ok: false, error: 'A file or folder with this name already exists' };
      }
      workspace = renameNode(workspace, id, trimmed);
      scheduleSave();
      return { ok: true };
    },
    delete(id: NodeId) {
      workspace = deleteNode(workspace, id);
      scheduleSave();
    },
    replaceWorkspace(ws: Workspace) {
      workspace = ws;
      scheduleSave();
    }
  };
}

export const store = createWorkspaceStore();
