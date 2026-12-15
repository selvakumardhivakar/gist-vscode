<script lang="ts">
  import type { NodeId } from '$lib/types/workspace';
  import { store } from '$lib/stores/workspace.svelte.ts';
  import { childrenOf } from '$lib/services/fs';
  import TreeNode from './TreeNode.svelte';

  let { parentId, depth }: { parentId: NodeId | null; depth: number } = $props();

  const nodes = $derived(childrenOf(store.workspace, parentId));
</script>

<div class="tree" role="tree">
  {#each nodes as node (node.id)}
    <TreeNode {node} {depth} />
  {/each}
  {#if nodes.length === 0 && depth === 0}
    <div class="empty">
      <p>No snippets yet.</p>
      <button class="link-btn" onclick={() => store.newFile(null)}>Create a file</button>
    </div>
  {/if}
</div>

<style>
  .tree {
    width: 100%;
  }
  .empty {
    padding: 16px 20px;
    color: #9d9d9d;
    font-size: 12px;
  }
  .empty p {
    margin: 0 0 8px 0;
  }
  .link-btn {
    color: #3794ff;
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    font-size: 12px;
    text-decoration: none;
  }
  .link-btn:hover {
    text-decoration: underline;
  }
</style>
