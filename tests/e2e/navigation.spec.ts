import { expect, test } from '@playwright/test'

// The back button (D-096): back from a sub page returns to the page that opened it; back from a top-level page (a tab)
// leaves the app, never to another tab or a sub page. Greenwich's zone: neutral example data.
test.use({ timezoneId: 'Europe/London', locale: 'en-GB' })

const left = (url: string) => !url.startsWith('http')

test('back returns from a sub page to its page, and leaves the app from a tab', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'))
  await page.goto('/')
  await page.getByRole('button', { name: 'Start in this browser instead' }).click()
  await page.getByRole('button', { name: 'Start the plan' }).click()
  await expect(page.getByTestId('today-label')).toBeVisible()
  const tab = (name: string) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name })

  // Tabs replace each other; a day page opened from the Week goes back to the Week.
  await tab('Week').click()
  await tab('Progress').click()
  await tab('Week').click()
  await page.getByTestId('week-row-mon').click()
  await expect(page).toHaveURL(/\/day\//)
  await page.goBack()
  await expect(page).toHaveURL(/\/week$/)
  // A tab opened from a day page goes back to the root first: back from the tab leaves the app.
  await page.getByTestId('week-row-mon').click()
  await expect(page).toHaveURL(/\/day\//)
  await tab('Settings').click()
  await expect(page).toHaveURL(/\/settings$/)
  await page.goBack()
  expect(left(page.url())).toBe(true)

  // The player's ✕ returns to Today without a new entry: back from Today leaves the app, not into the player.
  await page.goto('/')
  await page.getByRole('link', { name: 'Start Morning block' }).click()
  await expect(page).toHaveURL(/\/play\//)
  await page.getByRole('link', { name: 'Leave the session' }).click()
  await expect(page.getByTestId('today-label')).toBeVisible()
  await page.goBack()
  expect(left(page.url())).toBe(true)
})
