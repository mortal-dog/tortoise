import { expect, type Page, test } from '@playwright/test'

// Greenwich's zone: neutral example data. Week 0 begins on Monday 23 November 2026; London is on UTC in November.
test.use({ timezoneId: 'Europe/London', locale: 'en-GB' })

async function at(page: Page, iso: string) {
  await page.clock.setFixedTime(new Date(iso))
  await page.reload()
}

test('the sleep check: in bed by 22:00 at bedtime or next morning, late from 22:00 (D-080, D-081)', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'))
  await page.goto('/')
  await page.getByRole('button', { name: 'Start in this browser instead' }).click()
  await page.getByRole('button', { name: 'Start the plan' }).click()

  const card = page.getByTestId('card-sleep')
  const tonight = card.getByTestId('sleep-tonight')

  // Morning of Week 0's first day: tonight is not open yet, and there is no last night to ask about.
  await expect(tonight).toContainText('Tonight can be ticked from 18:00.')
  await expect(card.getByTestId('sleep-last-night')).toHaveCount(0)

  // 21:40: in bed by 22:00 can be tapped; Late waits for 22:00.
  await at(page, '2026-11-23T21:40:00Z')
  await expect(tonight.getByRole('button', { name: 'Late tonight' })).toBeDisabled()
  await tonight.getByRole('button', { name: 'In bed by 22:00 tonight' }).click()
  await expect(tonight).toContainText('Tonight: in bed by 22:00.')

  // Next morning: the good night can turn late, and a mis-tap is undone.
  await at(page, '2026-11-24T07:00:00Z')
  const last = card.getByTestId('sleep-last-night')
  await last.getByRole('button', { name: 'Late last night' }).click()
  await expect(last).toContainText('Last night: late.')
  await last.getByRole('button', { name: "Undo last night's sleep tick" }).click()
  await expect(last).toContainText('Last night: in bed by 22:00.')

  // Tuesday night is not ticked: Wednesday morning prompts, and it can be ticked until noon.
  await at(page, '2026-11-25T08:00:00Z')
  await expect(card.getByTestId('sleep-reminder')).toHaveText('Last night is not ticked yet.')
  await card
    .getByTestId('sleep-last-night')
    .getByRole('button', { name: 'In bed by 22:00 last night' })
    .click()
  await expect(card.getByTestId('sleep-reminder')).toHaveCount(0)

  // 23:00 on Wednesday: only Late can be tapped for tonight.
  await at(page, '2026-11-25T23:00:00Z')
  await expect(tonight.getByRole('button', { name: 'In bed by 22:00 tonight' })).toBeDisabled()
  await tonight.getByRole('button', { name: 'Late tonight' }).click()
  await expect(tonight).toContainText('Tonight: late.')

  await page.getByRole('link', { name: 'Progress', exact: true }).click()
  await expect(page.getByTestId('progress-nights')).toHaveText('2')
})
