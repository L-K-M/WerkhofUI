/** Enhance a trigger and a list of real buttons. Resolve items on demand so
 * permission changes and conditional actions never leave stale references. */
export function connectMenu(host: HTMLElement) {
  const trigger = host.querySelector<HTMLElement>('[slot=trigger]');
  const menu = host.querySelector<HTMLElement>('[role=menu]');
  if (!trigger || !menu) throw new Error('A menu needs a trigger and an action list');
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const items = () => Array.from(menu.querySelectorAll<HTMLElement>('[role=menuitem]:not(:disabled):not([hidden])'));
  const outside = (event: PointerEvent) => {
    if (!event.composedPath().includes(host)) close();
  };
  const close = (restore = false) => {
    document.removeEventListener('pointerdown', outside, true);
    menu.hidden = true;
    host.removeAttribute('open');
    trigger.setAttribute('aria-expanded', 'false');
    if (restore && trigger.isConnected) trigger.focus();
  };
  const open = (last = false) => {
    const list = items();
    if (!list.length) return;
    document.addEventListener('pointerdown', outside, { ...options, capture: true });
    menu.hidden = false;
    host.setAttribute('open', '');
    trigger.setAttribute('aria-expanded', 'true');
    const rect = trigger.getBoundingClientRect();
    const below = innerHeight - rect.bottom - 8;
    const above = rect.top - 8;
    const flip = below < menu.scrollHeight && above > below;
    menu.style.maxHeight = Math.max(48, flip ? above : below) + 'px';
    menu.style.insetInlineStart = rect.left + menu.offsetWidth > innerWidth - 8 ? 'auto' : '0';
    menu.style.insetInlineEnd = menu.style.insetInlineStart === 'auto' ? '0' : 'auto';
    menu.style.top = flip ? 'auto' : '100%';
    menu.style.bottom = flip ? '100%' : 'auto';
    list[last ? list.length - 1 : 0].focus();
  };
  trigger.setAttribute('aria-haspopup', 'menu');
  close();
  trigger.addEventListener('click', () => menu.hidden ? open() : close(true), options);
  menu.addEventListener('click', event => {
    const item = (event.target as Element).closest<HTMLButtonElement>('[role=menuitem]');
    if (!item || item.disabled) return;
    close(menu.contains(document.activeElement));
    host.dispatchEvent(new CustomEvent('wh-select', { bubbles: true, detail: { value: item.value } }));
  }, options);
  host.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key;
    if (menu.hidden) {
      if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
      event.preventDefault();
      open(key === 'ArrowUp');
      return;
    }
    if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    const index = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[key];
    if (index === undefined || !list.length) return;
    event.preventDefault();
    list[(index + list.length) % list.length].focus();
  }, options);
  host.addEventListener('focusout', event => {
    if (!host.contains(event.relatedTarget as Node)) close();
  }, options);
  return () => controller.abort();
}
