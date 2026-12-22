import { expect, type Locator, type Page } from '@playwright/test'
import { DemoHttpError, handleDemoRequest } from 'src/demo/router'
import { createSeed } from 'src/demo/seed'

export const BOARD = 'Lanzamiento tienda online'

export const column = (page: Page, name: string) => page.getByRole('region', { name: `Columna ${name}` })

export const card = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name })

export const taskNames = (page: Page, columnName: string) =>
  column(page, columnName).getByRole('listitem').locator('p:first-child').allTextContents()

export const enterDemo = async (page: Page) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Probar la demo' }).click()
  await expect(page.getByRole('heading', { name: 'Hola, Invitado' })).toBeVisible()
}

export const openBoard = async (page: Page) => {
  await page.goto('/kanban')
  await page.getByRole('link', { name: BOARD }).click()
  await expect(column(page, 'Pendiente')).toBeVisible()
}

/** Arrastra con el mouse como una persona: levanta, avanza de a poco y suelta en el centro del destino. */
export const drag = async (page: Page, source: Locator, target: Locator, { drop = true, offsetY = 0 } = {}) => {
  const from = (await source.boundingBox())!
  const to = (await target.boundingBox())!
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x + from.width / 2 + 10, from.y + from.height / 2 + 4, { steps: 3 })
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2 + offsetY, { steps: 15 })
  if (drop) await page.mouse.up()
}

type ApiCall = { method: string; path: string; body?: Record<string, unknown> }

/** Atiende los pedidos a la API con las reglas de la demo. `fail` permite simular errores. */
export const mockApi = async (page: Page, fail?: (call: ApiCall) => number | undefined) => {
  const db = createSeed()
  const calls: ApiCall[] = []

  await page.route('http://api.test/**', async route => {
    const request = route.request()
    const url = new URL(request.url())
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': '*'
    }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })

    const call: ApiCall = {
      method: request.method().toLowerCase(),
      path: url.pathname.replace('/api', ''),
      body: request.postDataJSON() ?? undefined
    }
    calls.push(call)
    const failure = fail?.(call)
    if (failure) return route.fulfill({ status: failure, headers, json: {} })
    if (call.path === '/auth/login') return route.fulfill({ headers, json: { accessToken: 'token-de-prueba' } })

    try {
      const json = handleDemoRequest(db, { ...call, params: Object.fromEntries(url.searchParams) }) ?? null

      return route.fulfill({ headers, json })
    } catch (error) {
      return route.fulfill({ status: error instanceof DemoHttpError ? error.status : 500, headers, json: {} })
    }
  })

  return calls
}

export const login = async (page: Page) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('invitado@demo.test')
  await page.getByLabel('Contraseña', { exact: true }).fill('clave-de-prueba')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Hola, Invitado' })).toBeVisible()
}
