export type NodeId = string;

export type FileNode = {
  id: NodeId;
  type: 'file';
  name: string;
  parentId: NodeId | null;
  content: string;
  language: string;
  createdAt: number;
  updatedAt: number;
};

export type FolderNode = {
  id: NodeId;
  type: 'folder';
  name: string;
  parentId: NodeId | null;
  isOpen: boolean;
  createdAt: number;
  updatedAt: number;
};

export type WsNode = FileNode | FolderNode;

export interface Workspace {
  nodes: Record<NodeId, WsNode>;
  rootIds: NodeId[];
  openTabIds: NodeId[];
  activeTabId: NodeId | null;
}

export interface UiState {
  sidebarWidth: number;
  sidebarVisible: boolean;
}
