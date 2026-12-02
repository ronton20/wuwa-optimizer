import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { cloud } from './cloud'
import { startSync } from './cloud/sync'

if (cloud) startSync(cloud)

// `hires:` styles (index.css): the window's width in real screen pixels, whatever the scaling or zoom
const hires = () => document.documentElement.classList.toggle('hires', innerWidth * devicePixelRatio >= 2200)
hires()
addEventListener('resize', hires)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// installable + offline (production builds only, so dev reloads never serve stale files)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
