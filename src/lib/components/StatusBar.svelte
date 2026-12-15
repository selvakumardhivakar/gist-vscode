<script lang="ts">
  import { store } from '$lib/stores/workspace.svelte';
  import { languageLabel } from '$lib/services/language';

  const activeFile = $derived.by(() => {
    const id = store.workspace.activeTabId;
    if (!id) return null;
    const node = store.workspace.nodes[id];
    if (!node || node.type !== 'file') return null;
    return node;
  });

  const lang = $derived(activeFile ? languageLabel(activeFile.language) : 'Plain Text');
</script>

<div class="statusbar">
  <div class="left">
    <div class="status-item">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" style="margin-right:4px; opacity:0.9">
        <path d="M8 1a3 3 0 0 0-3 3v.5H4.5A1.5 1.5 0 0 0 3 6v6.5A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H11V4a3 3 0 0 0-3-3zm2 3.5H6V4a2 2 0 1 1 4 0v.5z"/>
      </svg>
      <span>Snippet Studio</span>
    </div>
    {#if store.saveStatus === 'saving'}
      <div class="status-item subtle">Saving to cloud...</div>
    {:else if store.saveStatus === 'saved'}
      <div class="status-item subtle">Saved to cloud</div>
    {:else if store.saveStatus === 'error'}
      <div class="status-item error" title={store.saveError || 'Save failed'}>Save failed (local backup kept)</div>
    {/if}
  </div>
  <div class="right">
    {#if activeFile}
      <div class="status-item" title="Language Mode">{lang}</div>
      <div class="status-item" title="Encoding">UTF-8</div>
      <div class="status-item" title="Indentation">Spaces: 2</div>
    {/if}
    <div class="status-item" title="End of Line Sequence">LF</div>
    <div class="status-item" title="Storage">Neon DB</div>
  </div>
</div>

<style>
  .statusbar {
    height: 22px;
    min-height: 22px;
    background: var(--vscode-statusBar-background);
    color: var(--vscode-statusBar-foreground);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    font-size: 12px;
    user-select: none;
  }
  .left, .right {
    display: flex;
    align-items: center;
    height: 100%;
  }
  .status-item {
    display: inline-flex;
    align-items: center;
    height: 100%;
    padding: 0 6px;
    cursor: default;
    line-height: 22px;
    white-space: nowrap;
  }
  .status-item:hover {
    background: var(--vscode-statusBarItem-hoverBackground);
  }
  .status-item.subtle {
    opacity: 0.95;
  }
  .status-item.error {
    background: #a1260d;
    color: #fff;
  }
</style>
