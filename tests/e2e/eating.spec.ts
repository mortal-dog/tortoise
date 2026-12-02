import { expect, type Page, test } from '@playwright/test'

// Greenwich's zone: neutral example data. Week 0 begins on Monday 23 November 2026; London is on UTC in November.
test.use({ timezoneId: 'Europe/London', locale: 'en-GB' })

async function at(page: Page, iso: string) {
  await page.clock.setFixedTime(new Date(iso))
  await page.reload()
}

test('the eating check: healthy from 21:00, unhealthy any time, yesterday until noon (D-079)', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'))
  await page.goto('/')
  await page.getByRole('button', { name: 'Start in this browser instead' }).click()
  await page.getByRole('button', { name: 'Start the plan' }).click()

  const card = page.getByTestId('card-eating')
  const healthy = card.getByRole('button', { name: 'Ate healthy today' })
  const unhealthy = card.getByRole('button', { name: 'Ate unhealthy today' })

  // Morning: only Unhealthy can be tapped, and no reminder yet.
  await expect(healthy).toBeDisabled()
  await expect(unhealthy).toBeEnabled()
  await expect(card).toContainText('Healthy can be ticked from 21:00')
  await expect(card.getByTestId('eating-reminder')).toHaveCount(0)

  // 21:10: the reminder shows until a tick.
  await at(page, '2026-11-23T21:10:00Z')
  await expect(card.getByTestId('eating-reminder')).toBeVisible()
  await healthy.click()
  await expect(card.getByTestId('eating-today')).toHaveText('Ate healthy today.')
  await expect(card.getByTestId('eating-reminder')).toHaveCount(0)

  // Healthy turns unhealthy after all; the Undo just after brings healthy back.
  await unhealthy.click()
  await expect(card.getByTestId('eating-today')).toContainText('Ate unhealthy today.')
  await expect(healthy).toHaveCount(0)
  await card.getByRole('button', { name: "Undo today's eating tick" }).click()
  await expect(card.getByTestId('eating-today')).toHaveText('Ate healthy today.')

  // Tuesday is left unticked; on Wednesday morning it can still be ticked, until noon.
  await at(page, '2026-11-25T09:00:00Z')
  const yesterday = card.getByTestId('eating-yesterday')
  await expect(yesterday).toContainText('Yesterday is not ticked yet')
  await yesterday.getByRole('button', { name: 'Ate healthy yesterday' }).click()
  await expect(yesterday).toContainText('Yesterday: ate healthy.')

  // Thursday after noon: Wednesday, never ticked, is closed (unknown) and offers nothing.
  await at(page, '2026-11-26T13:00:00Z')
  await expect(card.getByTestId('eating-yesterday')).toHaveCount(0)

  // A mis-tapped Unhealthy can still be undone hours later, while the day is open (D-081).
  await unhealthy.click()
  await at(page, '2026-11-26T18:00:00Z')
  await card.getByRole('button', { name: "Undo today's eating tick" }).click()
  await expect(card.getByTestId('eating-today')).toContainText('Healthy can be ticked from 21:00')

  // Progress counts the healthy days in all.
  await page.getByRole('link', { name: 'Progress', exact: true }).click()
  await expect(page.getByTestId('progress-healthy')).toHaveText('2')
})
