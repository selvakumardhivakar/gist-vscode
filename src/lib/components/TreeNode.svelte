<script lang="ts">
  import type { WsNode } from '$lib/types/workspace';
  import { store } from '$lib/stores/workspace.svelte.ts';
  import ExplorerTree from './ExplorerTree.svelte';
  import ContextMenu from './ContextMenu.svelte';

  let { node, depth }: { node: WsNode; depth: number } = $props();

  let renaming = $state(false);
  let draftName = $state('');
  let inputEl = $state<HTMLInputElement | null>(null);
  let menu = $state<{ x: number; y: number } | null>(null);
  let error = $state<string | null>(null);

  const isActive = $derived(node.type === 'file' && store.workspace.activeTabId === node.id);
  const isSelected = $derived(isActive);
  const paddingLeft = $derived(8 + depth * 12);

  function iconFor(name: string, type: 'file' | 'folder', open: boolean): string {
    if (type === 'folder') return open ? 'folder-open' : 'folder';
    const lower = name.toLowerCase();
    if (lower.endsWith('.ts') || lower.endsWith('.tsx')) return 'ts';
    if (lower.endsWith('.js') || lower.endsWith('.jsx') || lower.endsWith('.mjs')) return 'js';
    if (lower.endsWith('.json')) return 'json';
    if (lower.endsWith('.md')) return 'md';
    if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
    if (lower.endsWith('.css')) return 'css';
    if (lower.endsWith('.scss')) return 'scss';
    if (lower.endsWith('.py')) return 'py';
    if (lower.endsWith('.go')) return 'go';
    if (lower.endsWith('.rs')) return 'rs';
    if (lower.endsWith('.svelte')) return 'svelte';
    if (lower.endsWith('.vue')) return 'vue';
    if (lower.endsWith('.svg')) return 'svg';
    if (lower.endsWith('.yml') || lower.endsWith('.yaml')) return 'yaml';
    if (lower.endsWith('.sh') || lower.endsWith('.bash')) return 'shell';
    return 'file';
  }

  const icon = $derived(iconFor(node.name, node.type, node.type === 'folder' ? node.isOpen : false));

  function handleClick() {
    if (renaming) return;
    if (node.type === 'folder') {
      store.toggleFolder(node.id);
    } else {
      store.open(node.id);
    }
  }

  function startRename() {
    draftName = node.name;
    renaming = true;
    error = null;
    menu = null;
    queueMicrotask(() => {
      inputEl?.focus();
      inputEl?.select();
    });
  }

  function commitRename() {
    if (!renaming) return;
    const result = store.rename(node.id, draftName);
    if (!result.ok) {
      error = result.error || 'Invalid name';
      // keep renaming so user can fix
      inputEl?.focus();
      return;
    }
    renaming = false;
    error = null;
  }

  function cancelRename() {
    renaming = false;
    draftName = node.name;
    error = null;
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitRename();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelRename();
    }
  }

  function onContextMenu(e: MouseEvent) {
    e.preventDefault();
    menu = { x: e.clientX, y: e.clientY };
  }

  function closeMenu() {
    menu = null;
  }

  function doNewFile() {
    closeMenu();
    const parent = node.type === 'folder' ? node.id : node.parentId;
    if (node.type === 'folder' && !node.isOpen) store.toggleFolder(node.id);
    const id = store.newFile(parent);
    if (id) {
      // trigger rename on new file by finding it in DOM via a small delay
      // simpler: user can rename manually; we'll auto-rename by setting a flag through store is overkill.
      // Instead open and focus happens; we'll rely on quick rename via F2/context.
    }
  }

  function doNewFolder() {
    closeMenu();
    const parent = node.type === 'folder' ? node.id : node.parentId;
    if (node.type === 'folder' && !node.isOpen) store.toggleFolder(node.id);
    store.newFolder(parent);
  }

  function doDelete() {
    closeMenu();
    const name = node.name;
    if (node.type === 'folder') {
      const hasChildren = Object.values(store.workspace.nodes).some((n) => n.parentId === node.id);
      const msg = hasChildren
        ? `Delete folder "${name}" and its contents? This cannot be undone.`
        : `Delete folder "${name}"?`;
      if (!confirm(msg)) return;
    } else {
      if (!confirm(`Delete file "${name}"? This cannot be undone.`)) return;
    }
    store.delete(node.id);
  }
</script>

<div class="node">
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="row"
    class:selected={isSelected}
    style="padding-left: {paddingLeft}px"
    onclick={handleClick}
    oncontextmenu={onContextMenu}
    title={node.name}
  >
    <span class="twistie" class:folder={node.type === 'folder'} class:open={node.type === 'folder' && node.isOpen}>
      {#if node.type === 'folder'}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M10.072 8.024L5.715 3.667l.618-.62L11 7.716v.618L6.333 13l-.618-.619 4.357-4.357z"/>
        </svg>
      {/if}
    </span>

    <span class="icon {icon}" aria-hidden="true">
      {#if node.type === 'folder'}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" class="folder-icon" class:open={node.isOpen}>
          {#if node.isOpen}
            <path d="M1.5 14h13l.5-.5V7l-.5-.5H7.71l-1-1H1.5l-.5.5v7.5l.5.5zM2 7h5.29l1 1H14v5H2V7zM1.5 3h4.29l1 1H13v1H6.5l-1-1H2v2H1V3.5l.5-.5z"/>
          {:else}
            <path d="M14.5 3H7.71l-1-1H1.5l-.5.5v11l.5.5h13l.5-.5v-10l-.5-.5zM2 4h4.29l1 1H14v8H2V4z"/>
          {/if}
        </svg>
      {:else}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" class="file-icon file-{icon}">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M10.57 1.14l3.28 3.3.15.36v9.7l-.5.5h-11l-.5-.5v-13l.5-.5h7.72l.35.14zM10 5h3l-3-3v3zM3 2v12h10V6H9.5L9 5.5V2H3z"/>
        </svg>
      {/if}
    </span>

    {#if renaming}
      <!-- svelte-ignore a11y_autofocus -->
      <input
        bind:this={inputEl}
        bind:value={draftName}
        class="rename-input"
        class:error={!!error}
        onblur={commitRename}
        onkeydown={onKeydown}
        onclick={(e) => e.stopPropagation()}
        spellcheck="false"
      />
    {:else}
      <span class="label">{node.name}</span>
    {/if}
  </div>

  {#if error && renaming}
    <div class="rename-error" style="padding-left: {paddingLeft + 36}px">{error}</div>
  {/if}

  {#if node.type === 'folder' && node.isOpen}
    <ExplorerTree parentId={node.id} depth={depth + 1} />
  {/if}
</div>

{#if menu}
  <ContextMenu
    x={menu.x}
    y={menu.y}
    items={[
      { label: 'New File', action: doNewFile },
      { label: 'New Folder', action: doNewFolder },
      { type: 'separator' },
      { label: 'Rename', action: startRename },
      { label: 'Delete', action: doDelete, danger: true }
    ]}
    onclose={closeMenu}
  />
{/if}

<style>
  .row {
    display: flex;
    align-items: center;
    height: 22px;
    cursor: pointer;
    user-select: none;
    padding-right: 8px;
    color: var(--vscode-sideBar-foreground);
    border: 1px solid transparent;
  }
  .row:hover {
    background: var(--vscode-list-hoverBackground);
  }
  .row.selected {
    background: var(--vscode-list-inactiveSelectionBackground);
    color: var(--vscode-list-activeSelectionForeground);
  }
  .twistie {
    width: 16px;
    min-width: 16px;
    height: 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-right: 2px;
    color: #c5c5c5;
  }
  .twistie.folder.open {
    transform: rotate(90deg);
  }
  .icon {
    width: 16px;
    min-width: 16px;
    height: 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-right: 6px;
  }
  .folder-icon {
    color: #dcb67a;
  }
  .folder-icon.open {
    color: #dcb67a;
  }
  .file-icon {
    color: #c5c5c5;
  }
  .file-ts { color: #519aba; }
  .file-js { color: #cbcb41; }
  .file-json { color: #cbcb41; }
  .file-md { color: #519aba; }
  .file-html { color: #e37933; }
  .file-css { color: #519aba; }
  .file-scss { color: #f5539e; }
  .file-py { color: #4b8bbe; }
  .file-go { color: #00add8; }
  .file-rs { color: #dea584; }
  .file-svelte { color: #ff3e00; }
  .file-vue { color: #41b883; }
  .file-svg { color: #ffb13b; }
  .file-yaml { color: #cbcb41; }
  .file-shell { color: #89e051; }

  .label {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 22px;
    font-size: 13px;
  }
  .rename-input {
    flex: 1;
    min-width: 0;
    height: 20px;
    font-size: 13px;
    padding: 1px 4px;
    background: var(--vscode-input-background);
    color: var(--vscode-input-foreground);
    border: 1px solid var(--vscode-focusBorder);
    outline: none;
  }
  .rename-input.error {
    border-color: var(--vscode-errorForeground);
  }
  .rename-error {
    color: var(--vscode-errorForeground);
    font-size: 11px;
    padding: 2px 8px 4px 8px;
    background: #5a1d1d;
    margin: 2px 8px;
    border: 1px solid #be1100;
  }
</style>
