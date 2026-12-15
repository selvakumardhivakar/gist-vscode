<script lang="ts">
  import { store } from '$lib/stores/workspace.svelte.ts';
  import type { FileNode } from '$lib/types/workspace';

  const tabs = $derived(
    store.workspace.openTabIds
      .map((id) => store.workspace.nodes[id])
      .filter((n): n is FileNode => !!n && n.type === 'file')
  );

  function iconColor(name: string): string {
    const lower = name.toLowerCase();
    if (lower.endsWith('.ts') || lower.endsWith('.tsx')) return '#519aba';
    if (lower.endsWith('.js') || lower.endsWith('.jsx')) return '#cbcb41';
    if (lower.endsWith('.json')) return '#cbcb41';
    if (lower.endsWith('.md')) return '#519aba';
    if (lower.endsWith('.html')) return '#e37933';
    if (lower.endsWith('.css')) return '#519aba';
    if (lower.endsWith('.scss')) return '#f5539e';
    if (lower.endsWith('.py')) return '#4b8bbe';
    if (lower.endsWith('.go')) return '#00add8';
    if (lower.endsWith('.rs')) return '#dea584';
    if (lower.endsWith('.svelte')) return '#ff3e00';
    if (lower.endsWith('.vue')) return '#41b883';
    if (lower.endsWith('.svg')) return '#ffb13b';
    if (lower.endsWith('.yaml') || lower.endsWith('.yml')) return '#cbcb41';
    return '#c5c5c5';
  }

  function onMiddleClick(e: MouseEvent, id: string) {
    if (e.button === 1) {
      e.preventDefault();
      store.closeTab(id);
    }
  }
</script>

<div class="tabs-bar" role="tablist">
  <div class="tabs-scroll">
    {#each tabs as tab (tab.id)}
      <div
        class="tab"
        class:active={store.workspace.activeTabId === tab.id}
        role="tab"
        tabindex="0"
        aria-selected={store.workspace.activeTabId === tab.id}
        onclick={() => store.setActive(tab.id)}
        onkeydown={(e) => e.key === 'Enter' && store.setActive(tab.id)}
        onmousedown={(e) => onMiddleClick(e, tab.id)}
        title={tab.name}
      >
        <span class="tab-icon" style="color: {iconColor(tab.name)}">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M10.57 1.14l3.28 3.3.15.36v9.7l-.5.5h-11l-.5-.5v-13l.5-.5h7.72l.35.14zM10 5h3l-3-3v3zM3 2v12h10V6H9.5L9 5.5V2H3z"/>
          </svg>
        </span>
        <span class="tab-label">{tab.name}</span>
        <button
          class="tab-close"
          aria-label="Close {tab.name}"
          title="Close"
          onclick={(e) => { e.stopPropagation(); store.closeTab(tab.id); }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.707.708L7.293 8l-3.646 3.646.707.708L8 8.707z"/>
          </svg>
        </button>
        {#if store.workspace.activeTabId === tab.id}
          <span class="active-line"></span>
        {/if}
      </div>
    {/each}
  </div>
  <div class="tabs-actions"></div>
</div>

<style>
  .tabs-bar {
    height: 35px;
    min-height: 35px;
    display: flex;
    background: var(--vscode-editorGroupHeader-tabsBackground);
    border-bottom: 1px solid var(--vscode-editorGroupHeader-tabsBorder);
    overflow: hidden;
  }
  .tabs-scroll {
    display: flex;
    overflow-x: auto;
    overflow-y: hidden;
    flex: 1;
    min-width: 0;
  }
  .tabs-scroll::-webkit-scrollbar {
    height: 3px;
  }
  .tab {
    height: 35px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0 10px;
    min-width: 110px;
    max-width: 220px;
    background: var(--vscode-tab-inactiveBackground);
    color: var(--vscode-tab-inactiveForeground);
    border-right: 1px solid var(--vscode-tab-border);
    cursor: pointer;
    position: relative;
    user-select: none;
    font-size: 13px;
  }
  .tab:hover {
    background: var(--vscode-tab-hoverBackground);
  }
  .tab.active {
    background: var(--vscode-tab-activeBackground);
    color: var(--vscode-tab-activeForeground);
  }
  .active-line {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: var(--vscode-tab-activeBorderTop);
  }
  .tab-icon {
    width: 16px;
    height: 16px;
    min-width: 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .tab-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tab-close {
    width: 20px;
    height: 20px;
    min-width: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    color: inherit;
    opacity: 0;
    background: transparent;
    border: none;
    cursor: pointer;
    margin-left: 2px;
  }
  .tab:hover .tab-close,
  .tab.active .tab-close {
    opacity: 0.8;
  }
  .tab-close:hover {
    opacity: 1 !important;
    background: rgba(255, 255, 255, 0.1);
  }
  .tabs-actions {
    min-width: 8px;
  }
</style>
