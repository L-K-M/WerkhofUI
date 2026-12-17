<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';

  type Props = HTMLButtonAttributes & {
    busy?: boolean;
    tone?: 'brand' | 'danger' | 'neutral';
    element?: HTMLButtonElement | null;
    styled?: boolean;
  };
  let { busy = false, tone, element = $bindable(null), styled = true, type = 'button',
    disabled, children, class: classes, onclick, ...props }: Props = $props();
</script>

<button {...props} bind:this={element} {type} {disabled} data-tone={tone}
  class={[styled && 'wh-button', classes]} aria-busy={busy || undefined}
  aria-disabled={disabled || busy || undefined}
  onclick={(event) => {
    if (busy || disabled) event.preventDefault();
    else onclick?.(event);
  }}>
  {@render children?.()}
</button>
