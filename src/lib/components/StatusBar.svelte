<script lang="ts">
  import { store } from '$lib/stores/workspace.svelte.ts';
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
        <path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 1h2.5l.5.5v3.793l2.146-2.147.708.708L5.707 5.5H9.5l.5.5v2.5l-.5.5H5.707l1.647 1.646-.708.708L4.5 8.707V12.5l-.5.5H1.5l-.5-.5v-11l.5-.5zM2 2v10h2V2H2z"/>
      </svg>
      <span>Snippet Studio</span>
    </div>
    {#if store.saveStatus === 'saving'}
      <div class="status-item subtle">Saving...</div>
    {:else if store.saveStatus === 'saved'}
      <div class="status-item subtle">Saved</div>
    {/if}
  </div>
  <div class="right">
    {#if activeFile}
      <div class="status-item" title="Language Mode">{lang}</div>
      <div class="status-item" title="Encoding">UTF-8</div>
      <div class="status-item" title="Indentation">Spaces: 2</div>
    {/if}
    <div class="status-item" title="End of Line Sequence">LF</div>
    <div class="status-item bell" title="Notifications">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
        <path d="M13.377 10.573a7.63 7.63 0 0 1-.383-2.38V6.195a5.115 5.115 0 0 0-1.268-3.446 5.138 5.138 0 0 0-3.242-1.722c-.694-.072-1.4 0-2.07.227-.67.215-1.28.574-1.794 1.053a4.923 4.923 0 0 0-1.208 1.675 5.067 5.067 0 0 0-.431 2.022v2.2a7.61 7.61 0 0 1-.383 2.37L2 12.343l.479.658h3.505c0 .526.215 1.04.586 1.412.37.37.885.586 1.412.586.526 0 1.04-.215 1.411-.586s.587-.886.587-1.412h3.505l.478-.658-.586-1.77zm-4.69 3.147a.997.997 0 0 1-.705.299.997.997 0 0 1-.706-.3.997.997 0 0 1-.3-.705h1.999a.939.939 0 0 1-.287.706zm-5.515-1.71l.371-1.114a8.633 8.633 0 0 0 .443-2.691V6.004c0-.563.12-1.113.347-1.616.227-.514.55-.969.969-1.34.419-.382.91-.67 1.436-.837.538-.18 1.1-.24 1.65-.18a4.147 4.147 0 0 1 2.597 1.4 4.133 4.133 0 0 1 1.004 2.776v2.01c0 .909.144 1.818.443 2.691l.371 1.113h-9.63v-.012z"/>
      </svg>
    </div>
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
    opacity: 0.9;
  }
  .bell {
    padding: 0 4px;
  }
</style>
