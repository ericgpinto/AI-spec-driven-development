import { expect, test } from '@playwright/test'

const APP_NAME = 'SDD Finance'

test('given the app is running, when the home page is opened, then shows the app heading', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: APP_NAME })).toBeVisible()
})
