import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import '@fontsource/prompt/400.css'
import '@fontsource/prompt/500.css'
import '@fontsource/prompt/600.css'
import '@fontsource/prompt/700.css'
import './index.css'

createRoot(document.getElementById("root")!).render(<App />);
