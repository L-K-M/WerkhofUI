import type {Component} from 'svelte';
import type {HTMLInputAttributes} from 'svelte/elements';
declare const Input: Component<Omit<HTMLInputAttributes,'value' | 'type'> & {
  type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'search';
  value?: string;
  element?: HTMLInputElement | null;
  styled?: boolean;
}, Record<never, never>, 'element' | 'value'>;
export default Input;
