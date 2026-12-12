import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { enableAnalytics, localPreview } from './lib/engagement';

const root = createRoot(document.getElementById('root')!);
if ((import.meta.env.DEV || import.meta.env.MODE === 'offline') &&
    localPreview && new URLSearchParams(location.search).has('insights')) {
  void import('./components/Insights').then(({ default: Insights }) => root.render(<Insights />));
} else {
  enableAnalytics();
  root.render(<App />);
}
