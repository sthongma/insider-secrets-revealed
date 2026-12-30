import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import '@fontsource/kanit/500.css'
import '@fontsource/kanit/600.css'
import '@fontsource/kanit/800-italic.css'
import './index.css'

// โหลดน้ำหนักที่หน้าแรกยังไม่ได้ใช้ไว้เลย เน็ตหลุดกลางเกมตัวหนังสือจึงไม่เพี้ยน
document.fonts.load('600 1em Kanit', 'ก1')

createRoot(document.getElementById("root")!).render(<App />);
