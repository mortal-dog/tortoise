import { expect, type Page, test } from '@playwright/test'

// Greenwich's zone: neutral example data. Week 0 begins on Monday 23 November 2026.
test.use({ timezoneId: 'Europe/London', locale: 'en-GB' })

async function at(page: Page, isoDate: string) {
  await page.clock.setFixedTime(new Date(`${isoDate}T09:00:00Z`))
  await page.reload()
}

async function streak(page: Page) {
  return Number(await page.getByTestId('streak').textContent())
}

/** Taps "Done as planned" on one of Today's cards. */
async function done(page: Page, card: 'morning' | 'main' | 'split') {
  await page
    .getByTestId(`card-${card}`)
    .getByRole('button', { name: /Done as planned/ })
    .click()
}

test('a day is done only with every part done, and missed days follow the streak rules, offline', async ({
  page,
  context,
}) => {
  await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'))
  await page.goto('/')
  // Let the service worker take control, then cut the network: everything below runs offline.
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
  await context.setOffline(true)
  await page.reload()

  // First run: the install hint, then the start Monday (today, a Monday, by default).
  await page.getByRole('button', { name: 'Start in this browser instead' }).click()
  await expect(page.getByLabel('Week 0 begins on')).toHaveValue('2026-11-23')
  await page.getByRole('button', { name: 'Start the plan' }).click()

  // Monday: two of the three cards leave the day open; the third makes it done (D-099).
  await expect(page.getByTestId('today-label')).toContainText('Mon 23 Nov · Week 0')
  expect(await streak(page)).toBe(0)
  await done(page, 'morning')
  await done(page, 'main')
  await expect(page.getByTestId('card-main').getByLabel('done')).toBeVisible()
  expect(await streak(page)).toBe(0)
  // Nothing folds the day or marks it as shortened.
  await expect(page.getByText('Short on time?')).toHaveCount(0)
  await done(page, 'split')
  await expect(page.getByTestId('streak')).toHaveText('1')

  // Tuesday: the walk is optional (D-090), so the morning block and the split block make the day done; the walk's
  // card stays on the screen.
  await at(page, '2026-11-24')
  await expect(page.getByTestId('streak')).toHaveText('1') // counted from yesterday while today is open
  await expect(page.getByTestId('card-main')).toContainText('Brisk walk · optional')
  await done(page, 'morning')
  await expect(page.getByTestId('streak')).toHaveText('1')
  await done(page, 'split')
  await expect(page.getByTestId('streak')).toHaveText('2')
  await expect(page.getByRole('button', { name: 'Skip the walk' })).toHaveCount(0)
  await expect(page.getByTestId('card-main')).toBeVisible()

  // Wednesday: nothing. Thursday: every part; one missed day is bridged, and there is no sick-day pause (D-057).
  await at(page, '2026-11-26')
  await expect(page.getByRole('button', { name: 'It was a sick day' })).toHaveCount(0)
  await expect(page.getByTestId('streak')).toHaveText('2')
  await done(page, 'morning')
  await done(page, 'main')
  await done(page, 'split')
  await expect(page.getByTestId('streak')).toHaveText('3')

  // Friday: the morning block and the main session, no split block: the day stays open, and will read as missed.
  await at(page, '2026-11-27')
  await done(page, 'morning')
  await done(page, 'main')
  await expect(page.getByTestId('streak')).toHaveText('3')

  // Saturday is an ordinary Week 0 day, no test (D-067); Friday, done in part, is one missed day and does not end
  // the run.
  await at(page, '2026-11-28')
  await expect(page.getByText(/Tortoise Test/)).toHaveCount(0)
  await expect(page.getByTestId('card-main')).toBeVisible()
  await expect(page.getByTestId('card-split')).toBeVisible()
  await expect(page.getByTestId('streak')).toHaveText('3')

  // Sunday, with Saturday missed as well: two missed days in a row end the run.
  await at(page, '2026-11-29')
  await expect(page.getByTestId('streak')).toHaveText('0')

  // The Week tab shows each day's status by its mark: done, missed or ahead, nothing else.
  await page.getByRole('link', { name: 'Week', exact: true }).click()
  const statuses = await Promise.all(
    ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) =>
      page.getByTestId(`week-row-${d}`).getAttribute('data-status'),
    ),
  )
  expect(statuses).toEqual(['done', 'done', 'missed', 'done', 'missed', 'missed', 'ahead'])
  await expect(page.getByLabel('Status key').getByRole('listitem')).toHaveText(['Done', 'Missed', 'Ahead'])

  // Progress keeps the longest streak and counts the done days of the month.
  await page.getByRole('link', { name: 'Progress', exact: true }).click()
  await expect(page.getByTestId('progress-longest')).toHaveText('3')
  await expect(page.getByTestId('progress-done-month')).toHaveText('3')
  await context.setOffline(false)
})

test('Today shows the calories of the finished sessions once the profile is set (D-100)', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'))
  await page.goto('/')
  await page.getByRole('button', { name: 'Start in this browser instead' }).click()
  await page.getByRole('button', { name: 'Start the plan' }).click()

  // No profile yet: the line asks for it and leads to Settings.
  const prompt = page.getByTestId('kcal-prompt')
  await expect(prompt).toHaveText(
    'Want to see how many calories you burned today? Set your weight, height, birth year and sex in Settings.',
  )
  await expect(page.getByTestId('kcal-today')).toHaveCount(0)
  await prompt.getByRole('link').click()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  // An example body: neutral round numbers.
  for (const [label, value] of [
    ['Birth year', '1986'],
    ['Height (cm)', '175'],
    ['Weight (kg)', '70'],
  ] as const) {
    await page.getByLabel(label, { exact: true }).fill(value)
    await page.getByLabel(label, { exact: true }).blur()
  }

  // Three of the four set: the line names the one still missing.
  await page.getByRole('link', { name: 'Today', exact: true }).click()
  await expect(prompt).toHaveText('Want to see how many calories you burned today? Set your sex in Settings.')
  await prompt.getByRole('link').click()
  await page.getByRole('button', { name: 'Male', exact: true }).click()
  await page.getByRole('link', { name: 'Today', exact: true }).click()

  // Nothing done yet: nothing burned. Each finished card adds its part; an undone card takes it away again.
  const kcal = page.getByTestId('kcal')
  await expect(page.getByTestId('kcal-today')).toHaveText("🔥 About 0 kcal burned by today's training")
  await expect(prompt).toHaveCount(0)
  await done(page, 'morning')
  // 8 min at 2.8 METs and 7 min at 2.3 METs, above rest, for 70 kg, 175 cm, 40 years, male: 30.1 kcal.
  await expect(kcal).toHaveText('30')
  await done(page, 'main')
  const withMain = Number(await kcal.textContent())
  expect(withMain).toBeGreaterThan(100)
  await page.getByRole('button', { name: 'Undo Morning block' }).click()
  await expect(kcal).toHaveText(String(withMain - 30))
})

test('a day page lists the exercises and the week keeps its fixed schedule', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'))
  await page.goto('/')
  await page.getByRole('button', { name: 'Start in this browser instead' }).click()
  await page.getByRole('button', { name: 'Start the plan' }).click()
  await at(page, '2026-12-02') // Wednesday of Week 1

  await page.getByRole('link', { name: 'Week', exact: true }).click()
  await expect(page.getByTestId('week-label')).toContainText('Week 1 · Block 1 · build')
  // A past day with nothing done: the same list as any day, each exercise marked not done (D-057).
  await page.getByTestId('week-row-mon').click()
  await expect(page.getByTestId('day-nothing')).toHaveText('Nothing was done this day.')
  await expect(page.getByTestId('day-part').first()).toContainText('Morning block')
  await expect(page.getByTestId('day-part').nth(1)).toContainText('Strength A')
  await expect(page.getByTestId('exercise-purpose').first()).toHaveText(
    'Feel it along the whole spine, moving gently: it loosens the back for the day.',
  )
  await expect(page.getByTestId('day-item').getByLabel('not done').first()).toBeVisible()
  await expect(page.getByTestId('day-item').getByLabel('done', { exact: true })).toHaveCount(0)
  // A tap on a name plays its video inside the app; nothing from YouTube loads before the tap (D-060).
  const youtube: string[] = []
  page.on('request', (r) => {
    if (/youtube/.test(r.url())) youtube.push(r.url())
  })
  await page.route(/youtube/, (route) => route.abort())
  expect(youtube).toEqual([])
  await page.getByRole('button', { name: 'Goblet squat, 3 s down and a 1-s pause' }).click()
  const sheet = page.getByTestId('video-sheet')
  await expect(sheet.locator('iframe')).toHaveAttribute(
    'src',
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}\?playsinline=1&rel=0$/,
  )
  await expect(sheet.getByRole('link', { name: 'Open in YouTube' })).toHaveAttribute(
    'href',
    /^https:\/\/www\.youtube\.com\/watch\?v=/,
  )
  await sheet.getByRole('button', { name: 'Close the video' }).click()
  await expect(sheet).toHaveCount(0)
  await expect(page.getByLabel('Minutes')).toHaveCount(0)
  await expect(page.getByText('Sick or injured')).toHaveCount(0)
  // A day to come: the exercises with no marks, and the indoor walk on a run day.
  await page.getByRole('link', { name: 'Week', exact: true }).click()
  await page.getByTestId('week-row-sat').click()
  await expect(page.getByTestId('day-part').nth(1)).toContainText('Long outdoor')
  await expect(page.getByTestId('day-part').nth(1)).toContainText('Indoors (rain or ice)')
  await expect(page.getByTestId('day-part').nth(1)).toContainText('In the pool (a knee that needs a rest)')
  // The knee cues (D-097): the run's, under its purpose.
  await expect(page.getByTestId('day-part').nth(1).getByTestId('exercise-knees').first()).toContainText(
    'Knees: Short, quick steps',
  )
  await expect(page.getByTestId('day-item').getByLabel('not done')).toHaveCount(0)
  await page.getByRole('link', { name: 'Week', exact: true }).click()
  await expect(page.getByTestId('week-row-mon')).toHaveAttribute('data-status', 'missed')
  await expect(page.getByTestId('week-row-tue')).toHaveAttribute('data-status', 'missed')

  await expect(page.getByRole('button', { name: 'Swap days' })).toHaveCount(0)
  await expect(page.getByTestId('week-row-tue')).toContainText('Brisk walk (optional)')
  await expect(page.getByTestId('week-row-wed')).toContainText('Strength B')
  // Tuesday's walk is optional (D-090): the day page still lists it.
  await page.getByTestId('week-row-tue').click()
  await expect(page.getByTestId('day-part')).toHaveCount(3)
  await expect(page.getByTestId('day-part').nth(1)).toContainText('Brisk walk · optional')
})
