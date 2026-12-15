<script lang="ts">
  import { onMount } from 'svelte';

  type Item =
    | { type: 'separator' }
    | { label: string; action: () => void; danger?: boolean; type?: undefined };

  let { x, y, items, onclose }: { x: number; y: number; items: Item[]; onclose: () => void } = $props();
  let menuEl = $state<HTMLDivElement | null>(null);
  let pos = $state({ x: 0, y: 0 });

  onMount(() => {
    // adjust to viewport
    const pad = 8;
    const rect = menuEl?.getBoundingClientRect();
    const w = rect?.width || 180;
    const h = rect?.height || 200;
    pos = {
      x: Math.min(x, window.innerWidth - w - pad),
      y: Math.min(y, window.innerHeight - h - pad)
    };
    const onDoc = (e: MouseEvent) => {
      if (menuEl && !menuEl.contains(e.target as Node)) onclose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onclose();
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onclose);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onclose);
    };
  });
</script>

<div class="menu" bind:this={menuEl} style="left: {pos.x}px; top: {pos.y}px;">
  {#each items as item, i (i)}
    {#if item.type === 'separator'}
      <div class="sep"></div>
    {:else}
      <button class="menu-item" class:danger={item.danger} onclick={() => { item.action(); }}>
        {item.label}
      </button>
    {/if}
  {/each}
</div>

<style>
  .menu {
    position: fixed;
    z-index: 1000;
    min-width: 180px;
    background: var(--vscode-menu-background);
    color: var(--vscode-menu-foreground);
    border: 1px solid var(--vscode-menu-border);
    box-shadow: 0 2px 8px var(--vscode-widget-shadow);
    padding: 4px 0;
    border-radius: 5px;
    font-size: 13px;
  }
  .menu-item {
    display: block;
    width: 100%;
    text-align: left;
    padding: 5px 20px;
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    font-size: 13px;
    line-height: 1.4;
  }
  .menu-item:hover {
    background: var(--vscode-menu-selectionBackground);
    color: var(--vscode-menu-selectionForeground);
  }
  .menu-item.danger:hover {
    background: #5a1d1d;
    color: #f48771;
  }
  .sep {
    height: 1px;
    background: var(--vscode-menu-separatorBackground);
    margin: 4px 8px;
  }
</style>
