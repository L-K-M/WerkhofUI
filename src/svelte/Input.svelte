<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';
  type Props = Omit<HTMLInputAttributes,'value' | 'type'> & {
    type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'search';
    value?: string;
    element?: HTMLInputElement | null;
    styled?: boolean;
  };
  let { value = $bindable(''), element = $bindable(null), styled = true,
    type = 'text', class: classes, ...props }: Props = $props();
</script>

<input {...props} {type} bind:this={element} bind:value class={[styled && 'wh-input', classes]} />
