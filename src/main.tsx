import { createBrowserHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { listenForInstallPrompt } from './lib/install'
import { keepTopLevelAtRoot } from './lib/nav-history'
import { registerServiceWorker } from './lib/sw-register'
import { startAutoSync } from './lib/sync/sync'
import { routeTree } from './routeTree.gen'
import './styles.css'

// Back from a top-level page leaves the app; back from a sub page returns to its page (D-096).
const history = keepTopLevelAtRoot(createBrowserHistory())
const router = createRouter({ routeTree, history, defaultPreload: false, scrollRestoration: true })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Before the first render: the browser may offer its install prompt before React mounts (D-047).
listenForInstallPrompt()
if (import.meta.env.PROD) registerServiceWorker()
// The Google Drive sync runs by itself (D-054, D-055); it makes no request before the user signs in.
startAutoSync()

const root = document.getElementById('root')
if (!root) throw new Error('#root missing')
createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
