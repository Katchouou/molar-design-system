import { createRoot } from 'react-dom/client';
import '../src/styles/index.css';
import './playground.css';
import { ButtonDemo } from './demos/ButtonDemo';

createRoot(document.getElementById('root')!).render(<ButtonDemo />);
