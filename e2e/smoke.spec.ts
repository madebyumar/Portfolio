import { test, expect } from '@playwright/test'

test.describe('portfolio smoke', () => {
  test('home loads with brand', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('body')).toBeVisible()
    await expect(page).toHaveTitle(/Umar|Shoaib|Portfolio/i)
  })

  test('hire page is reachable', async ({ page }) => {
    await page.goto('/hire')
    await expect(page.getByRole('heading', { name: /Hire Umar Shoaib/i })).toBeVisible()
  })

  test('privacy and terms exist', async ({ page }) => {
    await page.goto('/privacy')
    await expect(page.locator('main, body')).toContainText(/privacy/i)
    await page.goto('/terms')
    await expect(page.locator('main, body')).toContainText(/terms/i)
  })

  test('rss feed responds', async ({ request }) => {
    const res = await request.get('/rss.xml')
    expect(res.ok()).toBeTruthy()
    const body = await res.text()
    expect(body).toMatch(/rss|feed|xml/i)
  })

  test('health endpoint', async ({ request }) => {
    const res = await request.get('/api/health')
    expect(res.ok()).toBeTruthy()
  })
})
