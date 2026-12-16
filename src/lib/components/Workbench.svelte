<script lang="ts">
  import { onMount } from 'svelte';
  import ActivityBar from './ActivityBar.svelte';
  import Sidebar from './Sidebar.svelte';
  import EditorArea from './EditorArea.svelte';
  import StatusBar from './StatusBar.svelte';
  import { store } from '$lib/stores/workspace.svelte';

  let dragging = $state(false);

  async function logout() {
    try {
      store.flushSave();
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } finally {
      window.location.href = '/login';
    }
  }

  onMount(() => {
    store.init();
    const onMove = (e: MouseEvent) => {
      if (!dragging) return;
      // activity bar is 48px
      const next = e.clientX - 48;
      store.setSidebarWidth(next);
    };
    const onUp = () => {
      if (dragging) return;
      dragging = false;
    };
    const onUp2 = () => {
      if (dragging) dragging = false;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp2);
    window.addEventListener('beforeunload', () => store.flushSave());
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp2);
      store.flushSave();
    };
  });

  function onSashDown(e: MouseEvent) {
    e.preventDefault();
    dragging = true;
  }
</script>

<div class="workbench" class:dragging>
  <div class="titlebar">
    <div class="titlebar-left">
      <span class="app-name">Snippet Studio</span>
      <span class="app-sep">—</span>
      <span class="app-sub">code snippets</span>
    </div>
    <div class="titlebar-right">
      <span class="save-indicator" class:saving={store.saveStatus === 'saving'} class:error={store.saveStatus === 'error'}>
        {store.saveStatus === 'saving' ? 'Saving...' : store.saveStatus === 'saved' ? 'Saved' : store.saveStatus === 'error' ? 'Save failed' : ''}
      </span>
      <button class="logout-btn" onclick={logout} title="Log out">Log out</button>
    </div>
  </div>

  <div class="main">
    <ActivityBar />
    {#if store.ui.sidebarVisible}
      <div class="sidebar-wrap" style="width: {store.ui.sidebarWidth}px">
        <Sidebar />
      </div>
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="sash" onmousedown={onSashDown}></div>
    {/if}
    <div class="editor-wrap">
      <EditorArea />
    </div>
  </div>

  <StatusBar />
</div>

<style>
  .workbench {
    height: 100vh;
    width: 100vw;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--vscode-editor-background);
    color: var(--vscode-foreground);
  }
  .workbench.dragging {
    cursor: col-resize;
    user-select: none;
  }
  .titlebar {
    height: 35px;
    min-height: 35px;
    background: var(--vscode-titleBar-activeBackground);
    color: var(--vscode-titleBar-activeForeground);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 12px;
    font-size: 12px;
    border-bottom: 1px solid #1f1f1f;
    -webkit-app-region: drag;
  }
  .titlebar-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .app-name {
    font-weight: 600;
    color: #e7e7e7;
    letter-spacing: 0.2px;
  }
  .app-sep {
    color: #888;
  }
  .app-sub {
    color: #a0a0a0;
  }
  .titlebar-right {
    color: #a0a0a0;
    font-size: 11px;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .save-indicator.saving {
    color: #cccccc;
  }
  .save-indicator.error {
    color: #f48771;
  }
  .logout-btn {
    color: #cfcfcf;
    background: transparent;
    border: 1px solid #555;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 11px;
    cursor: pointer;
    -webkit-app-region: no-drag;
  }
  .logout-btn:hover {
    background: #4a4a4a;
    color: #fff;
  }
  .main {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }
  .sidebar-wrap {
    min-width: 160px;
    max-width: 520px;
    height: 100%;
    overflow: hidden;
    background: var(--vscode-sideBar-background);
    border-right: 1px solid #1e1e1e;
  }
  .sash {
    width: 4px;
    min-width: 4px;
    cursor: col-resize;
    background: transparent;
    height: 100%;
    margin-left: -2px;
    margin-right: -2px;
    z-index: 10;
  }
  .sash:hover {
    background: var(--vscode-focusBorder);
    transition: background 0.15s ease 0.2s;
  }
  .editor-wrap {
    flex: 1;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    background: var(--vscode-editor-background);
  }
</style>
