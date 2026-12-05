import { createMemoryHistory } from '@tanstack/react-router'
import { describe, expect, it } from 'vitest'
import { depthOf, isTopPath, keepTopLevelAtRoot } from '@/lib/nav-history'

// The back button (D-096): the top-level page stays at the history's root, its sub pages above it.
function history() {
  return keepTopLevelAtRoot(createMemoryHistory({ initialEntries: ['/'] }))
}
const index = (h: ReturnType<typeof history>) => h.location.state.__TSR_index

describe('the back button (D-096)', () => {
  it('knows the top-level pages by their path, with or without search and hash', () => {
    expect(['/', '/week', '/progress', '/settings', '/settings#drive', '/week/'].map(isTopPath)).toEqual([
      true,
      true,
      true,
      true,
      true,
      true,
    ])
    expect(['/day/2026-12-01', '/play/2026-12-01/main?v=indoor', '/debug/week'].map(isTopPath)).toEqual([
      false,
      false,
      false,
    ])
  })

  it('opens a tab in place of the current one, so back from a tab leaves the app', () => {
    const h = history()
    h.push('/week')
    h.push('/progress')
    h.push('/settings#drive')
    expect(h.location.href).toBe('/settings#drive')
    expect(index(h)).toBe(0)
    expect(h.length).toBe(1)
  })

  it('opens a sub page one level deeper, and back returns to the page that opened it', () => {
    const h = history()
    h.push('/week')
    h.push('/day/2026-12-01')
    expect(depthOf(h)).toBe(1)
    expect(index(h)).toBe(1)
    h.back()
    expect(h.location.href).toBe('/week')
    expect(depthOf(h)).toBe(0)
  })

  it('goes back to the root from a sub page, then puts the tab there', () => {
    const h = history()
    h.push('/day/2026-12-01')
    h.push('/play/2026-12-01/main')
    expect(depthOf(h)).toBe(2)
    h.push('/week')
    expect(h.location.href).toBe('/week')
    expect(index(h)).toBe(0)
    expect(depthOf(h)).toBe(0)
  })

  it("returns from the player to Today without a new entry (the player's ✕)", () => {
    const h = history()
    h.push('/play/2026-12-01/morning')
    h.push('/')
    expect(h.location.href).toBe('/')
    expect(index(h)).toBe(0)
  })

  it('keeps the depth of a sub page whose address is replaced', () => {
    const h = history()
    h.push('/play/2026-12-01/main')
    h.replace('/play/2026-12-01/main?v=indoor')
    expect(depthOf(h)).toBe(1)
  })
})
