import { connectMenu } from './menu.js';

export type Icons = Readonly<Record<string, string>>;

/** Values are URLs of icons supplied by the host. Names never become paths. */
export function registerIcons(icons: Icons) {
  if (typeof customElements === 'undefined' || customElements.get('wh-icon')) return;
  customElements.define('wh-icon', class extends HTMLElement {
    static observedAttributes = ['name'];
    get name() { return this.getAttribute('name') ?? ''; }
    set name(value: string) { this.setAttribute('name', value); }
    connectedCallback() {
      if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-hidden')) this.setAttribute('aria-hidden', 'true');
      this.attributeChangedCallback();
    }
    attributeChangedCallback() {
      const key = Object.hasOwn(icons, this.name) ? this.name : 'question-circle';
      const url = Object.hasOwn(icons, key) ? icons[key] : '';
      this.style.setProperty('--wh-icon', url ? 'url(' + JSON.stringify(url) + ')' : 'none');
      this.toggleAttribute('data-missing', !url);
    }
  });
}

/** Register after parsing markup, or import from a deferred module. */
export function registerElements() {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get('wh-dropdown')) customElements.define('wh-dropdown', class extends HTMLElement {
    private cleanup?: () => void;
    connectedCallback() {
      if (!this.querySelector(':scope > [role=menu]')) {
        const list = document.createElement('div');
        list.className = 'wh-menu';
        list.setAttribute('role', 'menu');
        for (const item of this.querySelectorAll<HTMLButtonElement>(':scope > button:not([slot])')) {
          item.setAttribute('role', 'menuitem');
          item.tabIndex = -1;
          list.append(item);
        }
        if (!list.children.length) throw new Error('wh-dropdown needs direct child action buttons');
        this.append(list);
      }
      this.cleanup = connectMenu(this);
    }
    disconnectedCallback() { this.cleanup?.(); }
  });

  if (!customElements.get('wh-split-panel')) customElements.define('wh-split-panel', class extends HTMLElement {
    private divider = document.createElement('div');
    private size?: number;
    private observer = new ResizeObserver(() => this.layout());
    get orientation() { return this.getAttribute('orientation') ?? 'horizontal'; }
    set orientation(value: string) {
      if (value === this.orientation) return;
      this.setAttribute('orientation', value);
      this.size = undefined;
      this.layout();
    }
    get position() {
      const start = parseFloat(this.getAttribute('position-in-pixels') ?? '');
      return this.size ?? 100 * (Number.isNaN(start) ? this.extent / 2 : start) / (this.extent || 1);
    }
    set position(value: number) {
      if (!Number.isFinite(value)) return;
      this.size = Math.min(90, Math.max(10, value));
      this.layout();
    }
    private get vertical() { return this.orientation === 'vertical'; }
    private get extent() { return this.vertical ? this.clientHeight : this.clientWidth; }
    private layout() {
      const value = Math.min(90, Math.max(10, this.position));
      this.divider.setAttribute('aria-valuenow', String(Math.round(value)));
      this.divider.setAttribute('aria-orientation', this.vertical ? 'horizontal' : 'vertical');
      this.style.setProperty('--wh-position', value + '%');
    }
    connectedCallback() {
      const bar = this.divider;
      bar.className = 'wh-divider';
      bar.tabIndex = 0;
      bar.setAttribute('role', 'separator');
      bar.setAttribute('aria-label', this.getAttribute('label') || 'Resize panes');
      bar.setAttribute('aria-valuemin', '10');
      bar.setAttribute('aria-valuemax', '90');
      const end = this.querySelector(':scope > [slot=end]');
      if (!end || !this.querySelector(':scope > [slot=start]')) throw new Error('wh-split-panel needs start and end slots');
      end.before(bar);
      bar.onkeydown = e => {
        const delta = this.vertical ? ['ArrowUp','ArrowDown'] : ['ArrowLeft','ArrowRight'];
        if (delta.includes(e.key)) this.position += delta.indexOf(e.key) ? 2 : -2;
        else if (e.key === 'Home' || e.key === 'End') this.position = e.key === 'Home' ? 10 : 90;
        else return;
        e.preventDefault();
      };
      bar.onpointerdown = e => { if (e.button === 0) bar.setPointerCapture(e.pointerId); };
      bar.onpointermove = e => {
        if (!bar.hasPointerCapture(e.pointerId)) return;
        const r = this.getBoundingClientRect();
        this.position = 100 * (this.vertical ? e.clientY - r.top : e.clientX - r.left) / this.extent;
      };
      this.observer.observe(this);
      this.layout();
    }
    disconnectedCallback() { this.observer.disconnect(); }
  });

  if (!customElements.get('wh-color-picker')) customElements.define('wh-color-picker', class extends HTMLElement {
    static observedAttributes = ['value', 'opacity'];
    attributeChangedCallback(name: string) {
      if (!this.childElementCount) return;
      if (name === 'value') this.value = this.getAttribute('value') || '#000000';
      this.alpha.hidden = !this.hasAttribute('opacity');
    }
    private color = document.createElement('input');
    private alpha = document.createElement('input');
    private original = '';
    get value() { return this.original; }
    set value(input: string) {
      if (!CSS.supports('color', input)) return;
      if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(input)) {
        this.color.value = input.slice(0,7);
        this.alpha.value = String(parseInt(input.slice(7) || 'ff',16));
        this.original = input;
        return;
      }
      const canvas = document.createElement('canvas').getContext('2d');
      if (!canvas) return;
      const read = (color: string) => {
        canvas.fillStyle = color;
        canvas.clearRect(0, 0, 1, 1);
        canvas.fillRect(0, 0, 1, 1);
        return canvas.getImageData(0, 0, 1, 1).data;
      };
      this.alpha.value = String(read(input)[3]);
      // Canvas premultiplies alpha, losing RGB when opacity reaches zero. Read the
      // opaque color. A browser that doesn't know this syntax keeps the last one.
      const rgb = read(`rgb(from ${input} r g b / 1)`).slice(0, 3);
      this.color.value = '#' + [...rgb].map(n => n.toString(16).padStart(2, '0')).join('');
      this.original = input;
    }
    connectedCallback() {
      if (this.childElementCount) return;
      const label = this.getAttribute('label') || this.id.replaceAll('-', ' ') || 'Color';
      this.color.type = 'color';
      this.color.setAttribute('aria-label', label);
      this.alpha.type = 'range';
      this.alpha.min = '0';
      this.alpha.max = '255';
      this.alpha.setAttribute('aria-label', label + ' opacity');
      this.alpha.hidden = !this.hasAttribute('opacity');
      this.append(this.color, this.alpha);
      this.value = this.original || this.getAttribute('value') || '#000000';
      for (const el of [this.color, this.alpha]) {
        el.onchange = el.oninput = () => {
          const opacity = Number(this.alpha.value);
          this.original = this.color.value + (opacity === 255 ? '' : opacity.toString(16).padStart(2, '0'));
        };
      }
    }
    click() { this.color.click(); }
  });
}
