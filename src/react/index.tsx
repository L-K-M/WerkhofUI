import {
  Children, Fragment, forwardRef, isValidElement, useEffect, useId, useImperativeHandle,
  useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes,
  type InputHTMLAttributes, type OptionHTMLAttributes, type ReactNode, type ReactElement, type SelectHTMLAttributes
} from 'react';
import {connectMenu} from '../menu.js';

type Tone = 'neutral' | 'brand' | 'danger' | 'success' | 'warning';
type Common = { variant?: Tone; size?: 'small' | 'medium' | 'large' };
const classes = (...parts: Array<string | undefined | false>) => parts.filter(Boolean).join(' ');

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & Common & {
  appearance?: 'plain' | 'outlined' | 'accent';
  loading?: boolean;
  styled?: boolean;
};
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({
  variant, size, appearance, loading, disabled, type = 'button', autoFocus, className,
  styled = true, children, onClick, ...props
}, ref) {
  return <button {...props} type={type} ref={ref} className={classes(styled && 'wh-button', className)}
    {...(variant && {'data-tone':variant})} {...(size && {'data-size':size})} {...(appearance && {'data-appearance':appearance})}
    disabled={disabled} aria-disabled={loading || disabled || props['aria-disabled']}
    aria-busy={loading || undefined} autoFocus={autoFocus} data-autofocus={autoFocus || undefined}
    onClick={loading ? event => event.preventDefault() : onClick}>
    {loading && <span className="wh-spinner" aria-hidden="true" />}{children}
  </button>;
});

export function LinkButton({variant, size, appearance, className, ...props}:
  AnchorHTMLAttributes<HTMLAnchorElement> & Common & Pick<ButtonProps,'appearance'> & {href: string}) {
  return <a {...props} className={classes('wh-button',className)}
    {...(variant && {'data-tone':variant})} {...(size && {'data-size':size})} {...(appearance && {'data-appearance':appearance})}/>;
}

export function Field({ label, children, style }: {label?: ReactNode; children: ReactNode; style?: CSSProperties}) {
  return <label className="wh-field" style={style}>{label && <span>{label}</span>}{children}</label>;
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & Common & {
  label?: ReactNode; revealLabel?: string;
};
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({
  size, type, label, style, children, className, revealLabel, ...props
}, ref) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  const input = <input {...props} type={visible ? 'text' : type} ref={ref} id={props.id ?? id}
    data-autofocus={props.autoFocus || undefined} data-size={size}
    className={classes('wh-input', className)} />;
  return <div className="wh-field" style={style}>
    {label && <label htmlFor={props.id ?? id}>{label}</label>}
    {children || revealLabel ? <div className="wh-field-line">{children}{input}
      {revealLabel && <Button aria-pressed={visible} onClick={() => setVisible(!visible)}>{revealLabel}</Button>}
    </div> : input}
  </div>;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string; placeholder?: string;
}>(function Select({label, style, children, className, placeholder, ...props}, ref) {
  return <Field label={label} style={style}>
    <select defaultValue={placeholder && props.value === undefined ? '' : undefined} {...props} ref={ref} className={classes('wh-select', className)}>
      {placeholder && <option value="" disabled>{placeholder}</option>}{children}
    </select>
  </Field>;
});
export function Option(props: OptionHTMLAttributes<HTMLOptionElement>) { return <option {...props}/>; }

export const Checkbox = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Checkbox({
  children, className, ...props
},ref) {
  return <label><input {...props} ref={ref} type="checkbox" className={classes('wh-checkbox',className)}/>{children}</label>;
});

export function Card({className,...props}: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={classes('wh-card',className)}/>;
}
export function Badge({variant,className,...props}: HTMLAttributes<HTMLSpanElement> & Pick<Common,'variant'>) {
  return <span {...props} data-tone={variant} className={classes('wh-badge',className)}/>;
}
export function Callout({variant,className,...props}: HTMLAttributes<HTMLDivElement> & Pick<Common,'variant'>) {
  return <div {...props} data-tone={variant} className={classes('wh-callout',className)}/>;
}
export function Spinner(props: {style?: CSSProperties; label?: string}) {
  return <span className="wh-spinner" style={props.style} role="status" aria-label={props.label ?? 'Loading'}/>;
}
export function ProgressBar({value,label,children}: {value?: number;label?: string; children?: ReactNode}) {
  return <progress value={value} max={100} aria-label={label ?? 'Progress'} className="wh-progress">{children}</progress>;
}

type DialogProps = Omit<HTMLAttributes<HTMLDialogElement>,'onClose'> & {
  label: string; closeLabel?: string; lightDismiss?: boolean;
  onOpened?: (node: HTMLDialogElement) => void;
  onClose?: () => void;
  style?: CSSProperties & {'--width'?: string};
};
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog({
  label, closeLabel = 'Close', lightDismiss, children, onOpened, onClose, className, ...props
}, ref) {
  const node = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => node.current!, []);
  const initialOpen = useRef(onOpened);
  useEffect(() => {
    const dialog = node.current!;
    if (!dialog.open) dialog.showModal();
    if (initialOpen.current) {
      initialOpen.current(dialog);
    } else {
      // React applies autoFocus while the dialog is still closed. Replay it
      // after showModal so the browser does not leave focus on Close.
      const targets = dialog.querySelectorAll<HTMLElement>('[data-autofocus="true"]:not(:disabled)');
      Array.from(targets).find(el => el.closest('dialog') === dialog)?.focus();
    }
    return () => dialog.close();
  }, []);
  return <dialog {...props} ref={node} aria-label={label} className={classes('wh-dialog',className)}
    onClose={event => {
      if (event.target === node.current && !node.current.open) onClose?.();
    }}
    onClick={event => {
      if (!lightDismiss || event.target !== event.currentTarget) return;
      const r = event.currentTarget.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
        event.currentTarget.close();
    }}>
    <header>{label}<Button appearance="plain" aria-label={closeLabel} onClick={() => node.current?.close()}>×</Button></header>
    {children}
  </dialog>;
});

function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap(child =>
    isValidElement<{children?:ReactNode}>(child) && child.type === Fragment ? flatten(child.props.children) : [child]);
}

export function Dropdown({children}: {children: ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  const nodes = flatten(children);
  const trigger = nodes.find(child => isValidElement<{slot?:string}>(child) && child.props.slot === 'trigger');
  const triggerType = isValidElement(trigger) ? trigger.type : undefined;
  const triggerKey = isValidElement(trigger) ? trigger.key : undefined;
  useEffect(() => connectMenu(ref.current!), [triggerType,triggerKey]);
  return <div ref={ref} className="wh-dropdown">{trigger}
    <div hidden role="menu" className="wh-menu">{nodes.filter(child => child !== trigger)}</div>
  </div>;
}
export function DropdownItem({variant,...props}: ButtonProps) {
  return <button {...props} type="button" tabIndex={-1} role="menuitem" data-tone={variant}/>;
}

type TabProps = {panel: string; children: ReactNode; slot?: string};
export function Tab({children}: TabProps) { return <>{children}</>; }
type PanelProps = {name: string; children: ReactNode};
export function TabPanel({children}: PanelProps) { return <>{children}</>; }

export function TabGroup({children, label}: {children: ReactNode; label?: string}) {
  const id = useId();
  const nodes = flatten(children);
  const tabs = nodes.filter((node): node is ReactElement<TabProps> => isValidElement<TabProps>(node) && node.type === Tab);
  const panels = nodes.filter((node): node is ReactElement<PanelProps> => isValidElement<PanelProps>(node) && node.type === TabPanel);
  const [active, setActive] = useState('');
  const current = tabs.some(tab => tab.props.panel === active) ? active : tabs[0]?.props.panel;
  return <>
    <div role="tablist" className="wh-tabs" aria-label={label}>
      {tabs.map(({props:{panel,children}}, i) => <button key={panel} type="button" role="tab"
        id={id + '-tab-' + panel} aria-controls={panels.some(p => p.props.name === panel) ? id + '-panel-' + panel : undefined}
        aria-selected={panel === current} tabIndex={panel === current ? 0 : -1}
        onClick={() => setActive(panel)} onKeyDown={event => {
          const step = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
          const next = {ArrowLeft:i-step, ArrowRight:i+step, Home:0, End:tabs.length-1}[event.key];
          if (next === undefined) return;
          event.preventDefault();
          const index = (next + tabs.length) % tabs.length;
          setActive(tabs[index].props.panel);
          (event.currentTarget.parentElement?.children[index] as HTMLElement)?.focus();
        }}>{children}</button>)}
    </div>
    {panels.map(({props:{name, children}}) => <div key={name} id={id + '-panel-' + name}
      role="tabpanel" aria-labelledby={tabs.some(t => t.props.panel === name) ? id + '-tab-' + name : undefined} hidden={name !== current}>{children}</div>)}
  </>;
}

export function CopyButton({value, label = 'Copy', copied = 'Copied', failed = 'Copy failed'}:
  {value: string; label?: string; copied?: string; failed?: string}) {
  const [result,setResult] = useState('');
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(''), 2000);
    return () => clearTimeout(timer);
  }, [result]);
  return <Button aria-live="polite" onClick={async () => {
    try { await navigator.clipboard.writeText(value); setResult(copied); }
    catch { setResult(failed); }
  }}>{result || label}</Button>;
}
