<script lang="ts">
  import { store } from '$lib/stores/workspace.svelte.ts';
  import { exportWorkspace, parseWorkspace } from '$lib/services/storage';

  let fileInput: HTMLInputElement;

  function doExport() {
    const json = exportWorkspace(store.workspace);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'snippet-studio-workspace.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function triggerImport() {
    fileInput.click();
  }

  async function handleImport(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ws = parseWorkspace(text);
    if (!ws) {
      alert('Could not import: invalid workspace file.');
      input.value = '';
      return;
    }
    if (confirm('Replace current workspace with imported file? This cannot be undone.')) {
      store.replaceWorkspace(ws);
    }
    input.value = '';
  }
</script>

<div class="activity-bar">
  <div class="actions-top">
    <button
      class="action"
      class:active={store.ui.sidebarVisible}
      onclick={() => store.toggleSidebar()}
      title="Explorer"
      aria-label="Explorer"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 7.5C3 6.11929 4.11929 5 5.5 5H9.17157C9.43679 5 9.69114 5.10536 9.87868 5.29289L11.1213 6.53553C11.3089 6.72321 11.5632 6.82843 11.8284 6.82843H18.5C19.8807 6.82843 21 7.94772 21 9.32843V16.5C21 17.8807 19.8807 19 18.5 19H5.5C4.11929 19 3 17.8807 3 16.5V7.5Z"/>
        <path d="M3 9H21" opacity="0.5"/>
      </svg>
      <span class="active-indicator"></span>
    </button>
  </div>

  <div class="actions-bottom">
    <button class="action" onclick={doExport} title="Export workspace (JSON)" aria-label="Export workspace">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 3V15M12 15L8 11M12 15L16 11"/>
        <path d="M5 17V18C5 19.1046 5.89543 20 7 20H17C18.1046 20 19 19.1046 19 18V17"/>
      </svg>
    </button>
    <button class="action" onclick={triggerImport} title="Import workspace (JSON)" aria-label="Import workspace">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 15V3M12 3L8 7M12 3L16 7"/>
        <path d="M5 17V18C5 19.1046 5.89543 20 7 20H17C18.1046 20 19 19.1046 19 18V17"/>
      </svg>
    </button>
    <div class="action brand" title="Snippet Studio">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M8 7L3 12L8 17" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M16 7L21 12L16 17" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M13 5L11 19" stroke="#007acc" stroke-width="1.4" stroke-linecap="round"/>
      </svg>
    </div>
  </div>
  <input
    bind:this={fileInput}
    type="file"
    accept="application/json,.json"
    style="display:none"
    onchange={handleImport}
  />
</div>

<style>
  .activity-bar {
    width: 48px;
    min-width: 48px;
    background: var(--vscode-activityBar-background);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    padding: 0;
    border-right: 1px solid #2b2b2b;
    z-index: 5;
  }
  .actions-top, .actions-bottom {
    display: flex;
    flex-direction: column;
    width: 100%;
    align-items: center;
  }
  .actions-bottom {
    padding-bottom: 8px;
  }
  .action {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--vscode-activityBar-inactiveForeground);
    position: relative;
    cursor: pointer;
    background: transparent;
    border: none;
  }
  .action:hover {
    color: var(--vscode-activityBar-foreground);
  }
  .action.active {
    color: var(--vscode-activityBar-foreground);
  }
  .active-indicator {
    display: none;
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--vscode-activityBar-activeBorder);
  }
  .action.active .active-indicator {
    display: block;
  }
  .brand {
    cursor: default;
    opacity: 0.7;
    margin-top: 4px;
  }
</style>
