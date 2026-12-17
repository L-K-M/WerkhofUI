import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button, Dialog, Input} from '../dist/react/index.js';

function Example() {
  const [mode, setMode] = useState(null);
  return <>
    {['Confirm', 'Rename', 'Custom'].map(name =>
      <Button key={name} onClick={() => setMode(name)}>{name}</Button>)}
    {mode && <Dialog label={mode} onClose={() => setMode(null)}
      onOpened={mode === 'Custom' ? dialog => dialog.querySelector('input').focus() : undefined}>
      <Input label="File name" autoFocus={mode === 'Rename'} />
      <Button autoFocus={mode !== 'Rename'}>Cancel</Button>
    </Dialog>}
  </>;
}

createRoot(document.querySelector('main')).render(<Example />);
