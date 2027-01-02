import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

/** Safari can get here before the styles do, and the rocket measures the page as soon as it appears. */
const stylesReady = Promise.race([
  new Promise((done) => setTimeout(done, 6000)),
  Promise.all([...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')]
    .filter((link) => link.href.startsWith(location.origin) && !link.sheet)
    .map((link) => new Promise((done) => {
      link.addEventListener('load', done)
      link.addEventListener('error', done)
    }))),
])

void stylesReady.then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
)
