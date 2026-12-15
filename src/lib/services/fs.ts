import type { FileNode, FolderNode, NodeId, Workspace, WsNode } from '$lib/types/workspace';
import { languageFromName } from './language';

export function uid(): NodeId {
  return 'n_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function now(): number {
  return Date.now();
}

export function sortNodes(nodes: WsNode[]): WsNode[] {
  return [...nodes].sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });
}

export function childrenOf(ws: Workspace, parentId: NodeId | null): WsNode[] {
  const items = Object.values(ws.nodes).filter((n) => n.parentId === parentId);
  return sortNodes(items);
}

export function isDescendant(ws: Workspace, nodeId: NodeId, maybeAncestorId: NodeId): boolean {
  let cur: WsNode | undefined = ws.nodes[nodeId];
  const seen = new Set<string>();
  while (cur && cur.parentId) {
    if (seen.has(cur.parentId)) return false;
    seen.add(cur.parentId);
    if (cur.parentId === maybeAncestorId) return true;
    cur = ws.nodes[cur.parentId];
  }
  return false;
}

export function createFile(ws: Workspace, parentId: NodeId | null, name: string): Workspace {
  const id = uid();
  const t = now();
  const node: FileNode = {
    id,
    type: 'file',
    name,
    parentId,
    content: '',
    language: languageFromName(name),
    createdAt: t,
    updatedAt: t
  };
  const nodes = { ...ws.nodes, [id]: node };
  const rootIds = parentId === null ? [...ws.rootIds, id] : ws.rootIds;
  const openTabIds = ws.openTabIds.includes(id) ? ws.openTabIds : [...ws.openTabIds, id];
  return { ...ws, nodes, rootIds, openTabIds, activeTabId: id };
}

export function createFolder(ws: Workspace, parentId: NodeId | null, name: string): Workspace {
  const id = uid();
  const t = now();
  const node: FolderNode = { id, type: 'folder', name, parentId, isOpen: true, createdAt: t, updatedAt: t };
  const nodes = { ...ws.nodes, [id]: node };
  // expand parent
  if (parentId && nodes[parentId] && nodes[parentId].type === 'folder') {
    nodes[parentId] = { ...(nodes[parentId] as FolderNode), isOpen: true };
  }
  const rootIds = parentId === null ? [...ws.rootIds, id] : ws.rootIds;
  return { ...ws, nodes, rootIds };
}

export function renameNode(ws: Workspace, id: NodeId, name: string): Workspace {
  const node = ws.nodes[id];
  if (!node) return ws;
  const updated: WsNode =
    node.type === 'file'
      ? { ...node, name, language: languageFromName(name), updatedAt: now() }
      : { ...node, name, updatedAt: now() };
  return { ...ws, nodes: { ...ws.nodes, [id]: updated } };
}

function collectDescendants(ws: Workspace, id: NodeId): NodeId[] {
  const out: NodeId[] = [];
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop()!;
    out.push(cur);
    for (const n of Object.values(ws.nodes)) {
      if (n.parentId === cur) stack.push(n.id);
    }
  }
  return out;
}

export function deleteNode(ws: Workspace, id: NodeId): Workspace {
  const node = ws.nodes[id];
  if (!node) return ws;
  const toRemove = new Set(collectDescendants(ws, id));
  const nodes: Record<NodeId, WsNode> = {};
  for (const [k, v] of Object.entries(ws.nodes)) {
    if (!toRemove.has(k)) nodes[k] = v;
  }
  const rootIds = ws.rootIds.filter((r) => !toRemove.has(r));
  const openTabIds = ws.openTabIds.filter((t) => !toRemove.has(t));
  let activeTabId = ws.activeTabId;
  if (activeTabId && toRemove.has(activeTabId)) {
    activeTabId = openTabIds.length ? openTabIds[openTabIds.length - 1] : null;
  }
  return { ...ws, nodes, rootIds, openTabIds, activeTabId };
}

export function toggleFolder(ws: Workspace, id: NodeId): Workspace {
  const node = ws.nodes[id];
  if (!node || node.type !== 'folder') return ws;
  return { ...ws, nodes: { ...ws.nodes, [id]: { ...node, isOpen: !node.isOpen } } };
}

export function updateFileContent(ws: Workspace, id: NodeId, content: string): Workspace {
  const node = ws.nodes[id];
  if (!node || node.type !== 'file') return ws;
  return { ...ws, nodes: { ...ws.nodes, [id]: { ...node, content, updatedAt: now() } } };
}

export function openFile(ws: Workspace, id: NodeId): Workspace {
  const node = ws.nodes[id];
  if (!node || node.type !== 'file') return ws;
  const openTabIds = ws.openTabIds.includes(id) ? ws.openTabIds : [...ws.openTabIds, id];
  return { ...ws, openTabIds, activeTabId: id };
}

export function closeTab(ws: Workspace, id: NodeId): Workspace {
  const idx = ws.openTabIds.indexOf(id);
  if (idx === -1) return ws;
  const openTabIds = ws.openTabIds.filter((t) => t !== id);
  let activeTabId = ws.activeTabId;
  if (activeTabId === id) {
    const next = openTabIds[idx] || openTabIds[idx - 1] || null;
    activeTabId = next || null;
  }
  return { ...ws, openTabIds, activeTabId };
}

export function setActiveTab(ws: Workspace, id: NodeId): Workspace {
  if (!ws.openTabIds.includes(id)) return ws;
  return { ...ws, activeTabId: id };
}

export function nameExists(ws: Workspace, parentId: NodeId | null, name: string, excludeId?: NodeId): boolean {
  const needle = name.trim().toLowerCase();
  return Object.values(ws.nodes).some(
    (n) => n.parentId === parentId && n.id !== excludeId && n.name.trim().toLowerCase() === needle
  );
}

export function uniqueName(ws: Workspace, parentId: NodeId | null, base: string, type: 'file' | 'folder'): string {
  let name = base;
  let i = 1;
  while (nameExists(ws, parentId, name)) {
    if (type === 'file') {
      const dot = base.lastIndexOf('.');
      if (dot > 0) {
        name = `${base.slice(0, dot)}-${i}${base.slice(dot)}`;
      } else {
        name = `${base}-${i}`;
      }
    } else {
      name = `${base}-${i}`;
    }
    i++;
  }
  return name;
}

export function seedWorkspace(): Workspace {
  const t = now();
  const folderId = uid();
  const f1 = uid();
  const f2 = uid();
  const f3 = uid();
  const nodes: Record<NodeId, WsNode> = {
    [folderId]: { id: folderId, type: 'folder', name: 'snippets', parentId: null, isOpen: true, createdAt: t, updatedAt: t },
    [f1]: {
      id: f1,
      type: 'file',
      name: 'welcome.md',
      parentId: folderId,
      language: 'markdown',
      content: `# Snippet Studio\n\nA VSCode-inspired place to save your code snippets.\n\n- Create files and folders in the Explorer\n- Edit with Monaco (the editor behind VSCode)\n- Your snippets are saved locally in your browser\n- Use Export/Import to back up your workspace\n\nTip: double-click a file name to rename it.\n`,
      createdAt: t,
      updatedAt: t
    },
    [f2]: {
      id: f2,
      type: 'file',
      name: 'example.ts',
      parentId: folderId,
      language: 'typescript',
      content: `type Snippet = {\n  id: string;\n  title: string;\n  language: string;\n  content: string;\n};\n\nexport function formatSnippet(s: Snippet): string {\n  return \`// \${s.title} (\${s.language})\\n\${s.content}\`;\n}\n`,
      createdAt: t,
      updatedAt: t
    },
    [f3]: {
      id: f3,
      type: 'file',
      name: 'notes.txt',
      parentId: null,
      language: 'plaintext',
      content: 'Quick notes go here...\n',
      createdAt: t,
      updatedAt: t
    }
  };
  return {
    nodes,
    rootIds: [folderId, f3],
    openTabIds: [f1],
    activeTabId: f1
  };
}
