/**
 * main.jsx
 *
 * Application entry point. Mounts the root React component into the
 * <div id="root"> element defined in index.html.
 *
 * StrictMode enables additional development-time warnings, including
 * detecting side-effects in render and deprecated lifecycle usage.
 * It has no effect in production builds.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './App.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
