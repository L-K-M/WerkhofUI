import type {Component} from 'svelte';
import type {HTMLButtonAttributes} from 'svelte/elements';
declare const Button: Component<HTMLButtonAttributes & {
  busy?: boolean;
  tone?: 'brand' | 'danger' | 'neutral';
  element?: HTMLButtonElement | null;
  styled?: boolean;
}, Record<never, never>, 'element'>;
export default Button;
