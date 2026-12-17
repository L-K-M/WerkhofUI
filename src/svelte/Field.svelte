<script lang="ts">
  import type { Snippet } from 'svelte';
  let { id, label, hint, error, children }: {
    id: string; label: string; hint?: string; error?: string;
    children: Snippet<[{id: string; describedBy?: string; invalid: boolean}]>;
  } = $props();
  const describedBy = $derived([hint && id + '-hint', error && id + '-error'].filter(Boolean).join(' ') || undefined);
</script>
<div class="wh-field">
  <label for={id}>{label}</label>
  {@render children({ id, describedBy, invalid: !!error })}
  {#if hint}<small id={id + '-hint'}>{hint}</small>{/if}
  {#if error}<span id={id + '-error'} role="alert">{error}</span>{/if}
</div>
