import { expect, test } from '@playwright/test'

test('las páginas llevan cabeceras de seguridad', async ({ request }) => {
  const headers = (await request.get('/login')).headers()

  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['x-powered-by']).toBeUndefined()
})

test('la primera carga no deja errores en la consola', async ({ page }) => {
  const errors: string[] = []
  page.on('console', message => message.type() === 'error' && errors.push(message.text()))
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/login')
  await expect(page.getByRole('button', { name: 'Probar la demo' })).toBeVisible()

  expect(errors).toEqual([])
})

test('el servidor y el navegador generan las mismas clases de estilo', async ({ request }) => {
  const html = await (await request.get('/login')).text()

  expect(html).toContain('data-emotion="mui')
  expect(html).not.toContain('data-emotion="css')
})
