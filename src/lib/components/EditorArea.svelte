<script lang="ts">
  import EditorTabs from './EditorTabs.svelte';
  import MonacoEditor from './MonacoEditor.svelte';
  import { store } from '$lib/stores/workspace.svelte.ts';

  const hasActiveFile = $derived.by(() => {
    const id = store.workspace.activeTabId;
    if (!id) return false;
    const node = store.workspace.nodes[id];
    return !!node && node.type === 'file';
  });

  const breadcrumbs = $derived.by(() => {
    const id = store.workspace.activeTabId;
    if (!id) return [];
    const node = store.workspace.nodes[id];
    if (!node || node.type !== 'file') return [];
    const parts: { id: string; name: string }[] = [];
    let cur: typeof node | undefined = node;
    const seen = new Set<string>();
    while (cur) {
      if (seen.has(cur.id)) break;
      seen.add(cur.id);
      parts.unshift({ id: cur.id, name: cur.name });
      cur = cur.parentId ? store.workspace.nodes[cur.parentId] : undefined;
    }
    return parts;
  });
</script>

<div class="editor-area">
  <EditorTabs />
  {#if hasActiveFile}
    <div class="breadcrumbs">
      {#each breadcrumbs as part, i (part.id)}
        {#if i > 0}
          <span class="crumb-sep">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M10.072 8.024L5.715 3.667l.618-.62L11 7.716v.618L6.333 13l-.618-.619 4.357-4.357z"/></svg>
          </span>
        {/if}
        <span class="crumb" class:last={i === breadcrumbs.length - 1}>{part.name}</span>
      {/each}
    </div>
    <div class="editor-container">
      <MonacoEditor />
    </div>
  {:else}
    <div class="empty-state">
      <div class="empty-inner">
        <div class="empty-logo" aria-hidden="true">
          <svg width="96" height="96" viewBox="0 0 24 24" fill="none">
            <path d="M8 7L3 12L8 17" stroke="#3c3c3c" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16 7L21 12L16 17" stroke="#3c3c3c" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M13 5L11 19" stroke="#2f6f9a" stroke-width="1" stroke-linecap="round"/>
          </svg>
        </div>
        <h2 class="empty-title">Snippet Studio</h2>
        <p class="empty-sub">Save and organize your code snippets</p>
        <div class="empty-hints">
          <div class="hint"><span class="hint-key">New File</span><span class="hint-desc">create a snippet from the Explorer</span></div>
          <div class="hint"><span class="hint-key">Local Save</span><span class="hint-desc">changes are saved in your browser automatically</span></div>
          <div class="hint"><span class="hint-key">Export</span><span class="hint-desc">use the activity bar to back up your workspace as JSON</span></div>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .editor-area {
    flex: 1;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    background: var(--vscode-editor-background);
  }
  .breadcrumbs {
    height: 22px;
    min-height: 22px;
    display: flex;
    align-items: center;
    padding: 0 12px;
    font-size: 12px;
    color: #a9a9a9;
    background: var(--vscode-editor-background);
    border-bottom: 1px solid #2a2a2a;
    overflow: hidden;
    white-space: nowrap;
  }
  .crumb {
    display: inline-flex;
    align-items: center;
    padding: 0 2px;
  }
  .crumb.last {
    color: #d4d4d4;
  }
  .crumb-sep {
    display: inline-flex;
    align-items: center;
    color: #888;
    width: 16px;
    height: 16px;
  }
  .editor-container {
    flex: 1;
    min-height: 0;
    min-width: 0;
    position: relative;
  }
  .empty-state {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--vscode-editor-background);
    color: #888;
  }
  .empty-inner {
    text-align: center;
    max-width: 520px;
    padding: 24px;
  }
  .empty-logo {
    margin-bottom: 16px;
    opacity: 0.9;
  }
  .empty-title {
    margin: 0 0 6px 0;
    font-size: 24px;
    font-weight: 500;
    color: #cfcfcf;
    letter-spacing: 0.2px;
  }
  .empty-sub {
    margin: 0 0 28px 0;
    font-size: 13px;
    color: #8a8a8a;
  }
  .empty-hints {
    display: inline-flex;
    flex-direction: column;
    gap: 10px;
    text-align: left;
  }
  .hint {
    display: flex;
    gap: 16px;
    font-size: 12px;
    align-items: baseline;
  }
  .hint-key {
    color: #c5c5c5;
    min-width: 90px;
    text-align: right;
  }
  .hint-desc {
    color: #888;
  }
</style>
