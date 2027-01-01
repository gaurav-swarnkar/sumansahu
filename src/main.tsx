import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/index.css'
import startMediaSkeleton from './lib/mediaSkeleton'

startMediaSkeleton()

// Preview builds only: a small switch to compare colour palettes on the home page
if (import.meta.env.VITE_PALETTE_PICKER) void import('./lib/palettePicker').then((m) => m.default())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
