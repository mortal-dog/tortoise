// The back button (D-096). The tabs are the top-level pages; a day page and the player are their sub pages. Back from a
// sub page returns to the page that opened it; back from a top-level page leaves the app. So the browser history holds
// at most one top-level page, at its root, with the sub pages opened from it above it:
// - opening a sub page adds an entry, one level deeper;
// - opening a top-level page (a tab, the player's ✕, "Week" on a day page) never adds one: from a sub page it goes back
//   to the root entry, then puts the page there; from a top-level page it puts the page in place of the current one.
// Each entry keeps its depth in its history state, so a reload or the back and forward buttons keep it.
import type { RouterHistory } from '@tanstack/react-router'

/** The paths of the top-level pages: the four tabs (D-056). */
export const TOP_PATHS: readonly string[] = ['/', '/week', '/progress', '/settings']

/** Whether an href (path, search and hash) opens a top-level page. */
export function isTopPath(href: string): boolean {
  const path = href.split(/[?#]/)[0]?.replace(/\/+$/, '') || '/'
  return TOP_PATHS.includes(path)
}

/** How many sub pages deep the current entry is: 0 on a top-level page and on an entry from before D-096. */
export function depthOf(history: RouterHistory): number {
  const d = (history.location.state as { depth?: unknown }).depth
  return typeof d === 'number' && Number.isInteger(d) && d > 0 ? d : 0
}

/** How long to wait for the browser to land on the root entry before putting the page in place anyway. */
const LAND_MS = 500

/** Makes a router history keep the top-level page at its root (D-096). Returns the same history, changed in place. */
export function keepTopLevelAtRoot(history: RouterHistory): RouterHistory {
  const push = history.push
  const replace = history.replace
  history.push = (path, state, opts) => {
    if (!isTopPath(path)) {
      push(path, { ...state, depth: depthOf(history) + 1 }, opts)
      return
    }
    const depth = depthOf(history)
    if (depth === 0) {
      replace(path, { ...state, depth: 0 }, opts)
      return
    }
    // Back to the root entry, then the page in its place unless the root already is that page.
    let landed = false
    const land = () => {
      if (landed) return
      landed = true
      unsubscribe()
      clearTimeout(timer)
      if (history.location.href !== path) replace(path, { ...state, depth: 0 }, opts)
    }
    const unsubscribe = history.subscribe(land)
    // A browser that cannot go back that far (an entry lost) never lands: the page is put in place anyway.
    const timer = setTimeout(land, LAND_MS)
    history.go(-depth)
  }
  history.replace = (path, state, opts) => {
    replace(path, { ...state, depth: isTopPath(path) ? 0 : depthOf(history) }, opts)
  }
  return history
}
