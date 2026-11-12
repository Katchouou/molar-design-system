import { useEffect, useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/styles/index.css';
import './playground.css';
import { ButtonDemo } from './demos/ButtonDemo';
import { InputDemo } from './demos/InputDemo';
import { FieldDemo } from './demos/FieldDemo';
import { CheckboxDemo } from './demos/CheckboxDemo';
import { SwitcherToggleDemo } from './demos/SwitcherToggleDemo';
import { TabsDemo } from './demos/TabsDemo';
import { ToastDemo } from './demos/ToastDemo';
import { TooltipDemo } from './demos/TooltipDemo';
import { DialogDemo } from './demos/DialogDemo';
import { Toaster } from '../src';

const DEMOS: Array<{ key: string; label: string; Comp: ComponentType }> = [
  { key: 'button', label: 'Button', Comp: ButtonDemo },
  { key: 'input', label: 'Input', Comp: InputDemo },
  { key: 'field', label: 'Field', Comp: FieldDemo },
  { key: 'checkbox', label: 'Checkbox', Comp: CheckboxDemo },
  { key: 'switcher-toggle', label: 'Switcher & Toggle', Comp: SwitcherToggleDemo },
  { key: 'tabs', label: 'Tabs', Comp: TabsDemo },
  { key: 'toast', label: 'Toast · ActionBar · Pagination', Comp: ToastDemo },
  { key: 'tooltip', label: 'Tooltip', Comp: TooltipDemo },
  { key: 'dialog', label: 'Dialog', Comp: DialogDemo },
];

function App() {
  const read = () => location.hash.slice(1) || DEMOS[0].key;
  const [key, setKey] = useState(read);
  useEffect(() => {
    const on = () => setKey(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const Demo = (DEMOS.find((d) => d.key === key) ?? DEMOS[0]).Comp;
  return (
    <>
      <nav className="pg-nav">
        {DEMOS.map((d) => (
          <a key={d.key} href={`#${d.key}`} className={d.key === key ? 'is-active' : undefined}>
            {d.label}
          </a>
        ))}
      </nav>
      <Demo />
      <Toaster />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
