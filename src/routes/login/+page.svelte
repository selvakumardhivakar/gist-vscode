<script lang="ts">
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let email = $state('admin@gmail.com');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);
  let checking = $state(true);

  onMount(async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
      if (res.ok) {
        await goto('/', { replaceState: true });
        return;
      }
    } catch {
      // ignore
    } finally {
      checking = false;
    }
  });

  async function submit(e: Event) {
    e.preventDefault();
    error = '';
    loading = true;
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        error = data?.error || 'Login failed';
        return;
      }
      await goto('/', { replaceState: true });
    } catch (err: any) {
      error = err?.message || 'Login failed';
    } finally {
      loading = false;
    }
  }
</script>

<div class="login-page">
  <div class="login-card">
    <div class="brand">
      <div class="brand-icon" aria-hidden="true">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
          <path d="M8 7L3 12L8 17" stroke="#9cdcfe" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M16 7L21 12L16 17" stroke="#9cdcfe" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13 5L11 19" stroke="#007acc" stroke-width="1.2" stroke-linecap="round"/>
        </svg>
      </div>
      <h1>Snippet Studio</h1>
      <p>Sign in to access your code snippets</p>
    </div>

    {#if checking}
      <div class="checking">Checking session...</div>
    {:else}
      <form class="form" onsubmit={submit}>
        <label class="field">
          <span class="label">Email</span>
          <input
            class="input"
            type="email"
            bind:value={email}
            placeholder="admin@gmail.com"
            autocomplete="username"
            required
          />
        </label>

        <label class="field">
          <span class="label">Password</span>
          <input
            class="input"
            type="password"
            bind:value={password}
            placeholder="Enter password"
            autocomplete="current-password"
            required
          />
        </label>

        {#if error}
          <div class="error" role="alert">{error}</div>
        {/if}

        <button class="submit" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div class="hint">
        <span class="hint-label">Admin login</span>
        <span class="hint-text">Use the configured admin credentials.</span>
      </div>
    {/if}
  </div>
</div>

<style>
  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #1e1e1e;
    color: #cccccc;
    padding: 24px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }
  .login-card {
    width: 100%;
    max-width: 420px;
    background: #252526;
    border: 1px solid #3c3c3c;
    border-radius: 8px;
    padding: 32px 28px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  }
  .brand {
    text-align: center;
    margin-bottom: 28px;
  }
  .brand-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    background: #1e1e1e;
    border: 1px solid #3c3c3c;
    border-radius: 12px;
    margin-bottom: 14px;
  }
  .brand h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
    color: #e8e8e8;
  }
  .brand p {
    margin: 8px 0 0;
    font-size: 13px;
    color: #9d9d9d;
  }
  .form {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .label {
    font-size: 12px;
    color: #bbbbbb;
    font-weight: 500;
  }
  .input {
    height: 34px;
    padding: 0 10px;
    background: #3c3c3c;
    color: #cccccc;
    border: 1px solid #3c3c3c;
    border-radius: 4px;
    font-size: 13px;
    outline: none;
  }
  .input:focus {
    border-color: #007fd4;
  }
  .input::placeholder {
    color: #7f7f7f;
  }
  .error {
    background: rgba(244, 135, 113, 0.12);
    border: 1px solid rgba(244, 135, 113, 0.35);
    color: #f48771;
    padding: 8px 10px;
    border-radius: 4px;
    font-size: 12px;
  }
  .submit {
    margin-top: 6px;
    height: 34px;
    background: #0e639c;
    color: #ffffff;
    border: none;
    border-radius: 4px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
  }
  .submit:hover:not(:disabled) {
    background: #1177bb;
  }
  .submit:disabled {
    opacity: 0.7;
    cursor: default;
  }
  .hint {
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid #3c3c3c;
    display: flex;
    gap: 10px;
    align-items: baseline;
    font-size: 12px;
  }
  .hint-label {
    color: #9d9d9d;
    white-space: nowrap;
  }
  .hint-text {
    color: #7f7f7f;
  }
  .checking {
    text-align: center;
    color: #9d9d9d;
    padding: 24px 0;
    font-size: 13px;
  }
</style>
