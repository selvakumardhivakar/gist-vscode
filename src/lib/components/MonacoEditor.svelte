<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import type * as Monaco from 'monaco-editor';
  import { store } from '$lib/stores/workspace.svelte.ts';

  let container: HTMLDivElement;
  let editor: Monaco.editor.IStandaloneCodeEditor | null = null;
  let monaco: typeof Monaco | null = null;
  let currentModelUri: string | null = null;
  let models = new Map<string, Monaco.editor.ITextModel>();
  let ignoreChange = false;
  let resizeObserver: ResizeObserver | null = null;

  const activeFile = $derived.by(() => {
    const id = store.workspace.activeTabId;
    if (!id) return null;
    const node = store.workspace.nodes[id];
    if (!node || node.type !== 'file') return null;
    return node;
  });

  function uriFor(id: string) {
    return monaco!.Uri.parse(`inmemory://snippet/${id}`);
  }

  function ensureModel(id: string, content: string, language: string) {
    if (!monaco) return null;
    let model = models.get(id);
    const uri = uriFor(id);
    if (!model) {
      const existing = monaco.editor.getModel(uri);
      if (existing) {
        model = existing;
      } else {
        model = monaco.editor.createModel(content, language, uri);
      }
      models.set(id, model);
      model.onDidChangeContent(() => {
        if (ignoreChange) return;
        // only sync if this is the active file's model
        if (store.workspace.activeTabId === id) {
          store.updateContent(id, model!.getValue());
        }
      });
    }
    // sync content if it changed externally (e.g. import)
    if (model.getValue() !== content) {
      // avoid clobbering cursor if it's the active model being edited; but this means external change
      const wasIgnore = ignoreChange;
      ignoreChange = true;
      model.pushEditOperations([], [{ range: model.getFullModelRange(), text: content }], () => null);
      ignoreChange = wasIgnore;
    }
    monaco.editor.setModelLanguage(model, language);
    return model;
  }

  function syncEditor() {
    if (!editor || !monaco) return;
    const file = activeFile;
    if (!file) {
      editor.setModel(null);
      currentModelUri = null;
      return;
    }
    const model = ensureModel(file.id, file.content, file.language);
    if (!model) return;
    const modelUri = model.uri.toString();
    if (currentModelUri !== modelUri) {
      editor.setModel(model);
      currentModelUri = modelUri;
    } else {
      // ensure content/language in sync
      ensureModel(file.id, file.content, file.language);
    }
  }

  onMount(async () => {
    const m = await import('monaco-editor');
    monaco = m;

    // Configure workers for Vite
    const workerBase = 'monaco-editor/esm/vs';
    // @ts-ignore
    self.MonacoEnvironment = {
      getWorker: async function (_: string, label: string) {
        let worker;
        if (label === 'json') {
          worker = await import('monaco-editor/esm/vs/language/json/json.worker?worker');
        } else if (label === 'css' || label === 'scss' || label === 'less') {
          worker = await import('monaco-editor/esm/vs/language/css/css.worker?worker');
        } else if (label === 'html' || label === 'handlebars' || label === 'razor') {
          worker = await import('monaco-editor/esm/vs/language/html/html.worker?worker');
        } else if (label === 'typescript' || label === 'javascript') {
          worker = await import('monaco-editor/esm/vs/language/typescript/ts.worker?worker');
        } else {
          worker = await import('monaco-editor/esm/vs/editor/editor.worker?worker');
        }
        return new worker.default();
      }
    };

    monaco.editor.defineTheme('vscode-dark-plus', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1e1e1e',
        'editor.foreground': '#d4d4d4',
        'editor.lineHighlightBackground': '#2a2d2e',
        'editorLineNumber.foreground': '#858585',
        'editorLineNumber.activeForeground': '#c6c6c6',
        'editor.selectionBackground': '#264f78',
        'editor.inactiveSelectionBackground': '#3a3d41',
        'editorIndentGuide.background1': '#404040',
        'editorIndentGuide.activeBackground1': '#707070',
        'editorCursor.foreground': '#aeafad',
        'editorWidget.background': '#252526',
        'editorWidget.border': '#454545',
        'editorSuggestWidget.background': '#252526',
        'editorSuggestWidget.border': '#454545',
        'editorSuggestWidget.selectedBackground': '#094771',
        'minimap.background': '#1e1e1e'
      }
    });

    editor = monaco.editor.create(container, {
      theme: 'vscode-dark-plus',
      automaticLayout: false,
      minimap: { enabled: true },
      fontSize: 13,
      lineHeight: 20,
      fontFamily: "'SF Mono', Monaco, Menlo, Consolas, 'Ubuntu Mono', 'Liberation Mono', monospace",
      fontLigatures: false,
      padding: { top: 12, bottom: 12 },
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      renderLineHighlight: 'line',
      bracketPairColorization: { enabled: true },
      guides: { indentation: true, bracketPairs: true },
      tabSize: 2,
      insertSpaces: true,
      wordWrap: 'off',
      fixedOverflowWidgets: true,
      scrollbar: {
        verticalScrollbarSize: 10,
        horizontalScrollbarSize: 10
      }
    });

    resizeObserver = new ResizeObserver(() => {
      editor?.layout();
    });
    resizeObserver.observe(container);

    syncEditor();
  });

  $effect(() => {
    // track dependencies
    const file = activeFile;
    // also track content changes for external sync (like import)
    if (file) {
      // access content so effect re-runs
      void file.content;
      void file.language;
      void file.id;
    }
    syncEditor();
  });

  onDestroy(() => {
    resizeObserver?.disconnect();
    for (const m of models.values()) {
      m.dispose();
    }
    models.clear();
    editor?.dispose();
  });
</script>

<div class="editor-host" bind:this={container}></div>

<style>
  .editor-host {
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
</style>
