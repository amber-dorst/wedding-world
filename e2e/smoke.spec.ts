import AxeBuilder from '@axe-core/playwright'
import { type Page, expect, test } from '@playwright/test'

async function noSeriousA11yIssues(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
}

const next = (page: Page) => page.getByRole('button', { name: /^(Next|Skip for now|See our board)$/ }).click()
const tap = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).click()

test('a couple designs a board, shares it, and starts planning', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('See your wedding before you plan it')
  await noSeriousA11yIssues(page)

  await tap(page, 'Start your board')
  await tap(page, 'A ring or an heirloom')
  await next(page)
  await page.getByLabel('In a few words').fill('Opal, white at the center, wrapped in black')
  await next(page)
  await tap(page, 'Moody')
  await tap(page, 'Wild')
  await next(page)
  await expect(page.getByText('2 colours came from your own words.')).toBeVisible()
  await noSeriousA11yIssues(page)
  await next(page)
  await tap(page, 'Our kids')
  await next(page)
  await next(page)
  await tap(page, 'Just a month')
  await next(page)
  await page.getByLabel('Plan A month').selectOption('10')
  await page.getByLabel('Plan A year').selectOption(String(new Date().getFullYear() + 2))
  await next(page)
  await tap(page, 'US Midwest')
  await next(page)
  await tap(page, 'Worth a drive')
  await next(page)
  await tap(page, 'Cliffs over water')
  await next(page)
  await tap(page, /Split Rock Lighthouse/)
  await noSeriousA11yIssues(page)
  // Optional steps from here: skip through to the board.
  for (let i = 0; i < 12 && (await page.getByRole('button', { name: /^(Next|Skip for now|See our board)$/ }).count()); i++) {
    const timeOfDay = page.getByRole('button', { name: 'Golden hour' })
    const flowers = page.getByRole('button', { name: 'Dark and dramatic' })
    if (await timeOfDay.count()) await timeOfDay.click()
    if (await flowers.count()) await flowers.click()
    await next(page)
  }

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Split Rock Lighthouse')
  await expect(page.getByText('Saved on this device.')).toBeVisible()
  await noSeriousA11yIssues(page)

  // Share: the link opens a read-only board without the story.
  await tap(page, 'Share')
  const link = await page.getByLabel('A link anyone can open').inputValue()
  expect(link).toContain('#/b/1')
  const download = page.waitForEvent('download')
  await tap(page, /Story/)
  expect((await download).suggestedFilename()).toBe('wedding-worlds-split-rock-story.png')
  await page.goto(link)
  await expect(page.getByRole('button', { name: 'Design your own world' })).toBeVisible()
  await expect(page.getByText(/Opal/)).toHaveCount(0)
  await noSeriousA11yIssues(page)

  // Plan.
  await page.goto('/#/board')
  await tap(page, 'Start planning it')
  await tap(page, /Photo and video/)
  await tap(page, 'Booked')
  await page.getByLabel('Actual').fill('4200')
  await noSeriousA11yIssues(page)
  await page.getByRole('button', { name: 'Back to the plan' }).first().click()
  await expect(page.getByLabel('Costs')).toContainText('$4,200')
  await page.getByRole('tab', { name: 'Timeline' }).click()
  const ics = page.waitForEvent('download')
  await tap(page, 'Add these dates to our calendar')
  expect((await ics).suggestedFilename()).toBe('wedding-plan.ics')
  await page.getByRole('tab', { name: 'The day' }).click()
  await expect(page.getByRole('tabpanel', { name: 'The day' }).getByText('Vows', { exact: true })).toBeVisible()
  await noSeriousA11yIssues(page)

  expect(errors).toEqual([])
})
