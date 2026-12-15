<script lang="ts">
  import ExplorerTree from './ExplorerTree.svelte';
  import { store } from '$lib/stores/workspace.svelte.ts';

  function newFile() {
    store.newFile(null);
  }
  function newFolder() {
    store.newFolder(null);
  }
  function collapseAll() {
    // simple: close all folders
    for (const node of Object.values(store.workspace.nodes)) {
      if (node.type === 'folder' && node.isOpen) store.toggleFolder(node.id);
    }
  }
</script>

<div class="sidebar">
  <div class="sidebar-header">
    <span class="sidebar-title">EXPLORER</span>
    <div class="sidebar-actions">
      <button class="icon-btn" title="New File..." onclick={newFile} aria-label="New File">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M4 7H3V4H0V3h3V0h1v3h3v1H4v3zM6.5 8H13l1 1v5l-1 1H6.5l-1-1V9l1-1zM7 9v5h6V9H7z"/>
        </svg>
      </button>
      <button class="icon-btn" title="New Folder..." onclick={newFolder} aria-label="New Folder">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M7 3H4V0H3v3H0v1h3v3h1V4h3V3zM6.5 8H14l1 1v5l-1 1H5.5l-1-1V9l1-1h1.5zM6 9v5h8V9H6z"/>
        </svg>
      </button>
      <button class="icon-btn" title="Collapse Folders" onclick={collapseAll} aria-label="Collapse Folders">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M9 9H4v1h5V9z"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M5 3l1-1h7l1 1v7l-1 1h-2v2l-1 1H3l-1-1V6l1-1h2V3zm1 2h4l1 1v4h2V3H6v2zm4 1H3v7h7V6z"/>
        </svg>
      </button>
    </div>
  </div>

  <div class="section">
    <div class="section-header">
      <span class="chevron open">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M10.072 8.024L5.715 3.667l.618-.62L11 7.716v.618L6.333 13l-.618-.619 4.357-4.357z"/></svg>
      </span>
      <span class="section-title">SNIPPET-STUDIO</span>
    </div>
    <div class="tree-container">
      <ExplorerTree parentId={null} depth={0} />
    </div>
  </div>
</div>

<style>
  .sidebar {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--vscode-sideBar-background);
    color: var(--vscode-sideBar-foreground);
    font-size: 13px;
  }
  .sidebar-header {
    height: 35px;
    min-height: 35px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 8px 0 20px;
  }
  .sidebar-title {
    font-size: 11px;
    font-weight: 400;
    color: var(--vscode-sideBarTitle-foreground);
    letter-spacing: 0.4px;
    text-transform: uppercase;
    user-select: none;
  }
  .sidebar-actions {
    display: flex;
    align-items: center;
    gap: 2px;
    opacity: 0;
    transition: opacity 0.1s;
  }
  .sidebar:hover .sidebar-actions,
  .sidebar-header:focus-within .sidebar-actions {
    opacity: 1;
  }
  .icon-btn {
    width: 22px;
    height: 22px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #c5c5c5;
    border-radius: 4px;
    cursor: pointer;
  }
  .icon-btn:hover {
    background: #3a3a3a;
    color: #ffffff;
  }
  .section {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .section-header {
    height: 22px;
    min-height: 22px;
    display: flex;
    align-items: center;
    padding: 0 4px;
    font-weight: 700;
    font-size: 11px;
    color: var(--vscode-sideBarSectionHeader-foreground);
    cursor: pointer;
    user-select: none;
  }
  .chevron {
    display: inline-flex;
    width: 16px;
    height: 16px;
    align-items: center;
    justify-content: center;
    margin-right: 2px;
    transform: rotate(0deg);
    color: #c5c5c5;
  }
  .chevron.open {
    transform: rotate(90deg);
  }
  .section-title {
    letter-spacing: 0.2px;
  }
  .tree-container {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding-bottom: 10px;
  }
</style>
