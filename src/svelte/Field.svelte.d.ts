import type {Component, Snippet} from 'svelte';
declare const Field: Component<{
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: Snippet<[{id:string; describedBy?:string; invalid:boolean}]>;
}>;
export default Field;
