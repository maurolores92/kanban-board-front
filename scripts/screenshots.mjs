/**
 * Regenera las capturas del README usando el modo demo.
 * Uso: `npm run build && npm start` en una terminal y `npm run screenshots` en otra.
 */
import { chromium } from '@playwright/test'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000'
const OUTPUT = process.env.OUTPUT ?? 'docs'

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' })

const capture = async (mode, viewport, shots) => {
  const context = await browser.newContext({ viewport, locale: 'es-AR', reducedMotion: 'reduce' })
  await context.addInitScript(value => {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        mode: value,
        themeColor: 'primary',
        skin: 'default',
        direction: 'ltr',
        contentWidth: 'full',
        navCollapsed: false,
        appBarBlur: true,
        verticalNavToggleType: 'accordion'
      })
    )
  }, mode)
  const page = await context.newPage()
  page.on('console', message => message.type() === 'error' && console.log(`[${mode}] ${message.text()}`))
  page.on('pageerror', error => console.log(`[${mode}] ${error.message}`))

  const shot = async name => {
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${OUTPUT}/${name}.png` })
  }

  await page.goto(`${BASE_URL}/login`)
  if (shots.login) await shot(shots.login)
  await page.getByRole('button', { name: 'Probar la demo' }).click()
  await page.getByRole('heading', { name: 'Hola, Invitado' }).waitFor()
  if (shots.dashboard) await shot(shots.dashboard)
  await page.goto(`${BASE_URL}/kanban`)
  await page.getByRole('link', { name: 'Lanzamiento tienda online' }).waitFor()
  if (shots.boards) await shot(shots.boards)
  await page.getByRole('link', { name: 'Lanzamiento tienda online' }).click()
  await page.getByRole('region', { name: 'Columna Pendiente' }).waitFor()
  if (shots.board) await shot(shots.board)
  if (shots.task) {
    await page.getByText('Carrito persistente').click()
    await page.getByRole('region', { name: 'Comentarios' }).waitFor()
    await shot(shots.task)
  }
  for (const [path, name] of shots.pages ?? []) {
    await page.goto(`${BASE_URL}${path}`)
    await page.getByRole('heading', { level: 1 }).waitFor()
    await shot(name)
  }
  await context.close()
}

const desktop = { width: 1440, height: 860 }
await Promise.all([
  capture('light', desktop, { login: 'login', dashboard: 'panel', board: 'tablero-claro', task: 'tarea' }),
  capture('dark', desktop, { board: 'tablero-oscuro' }),
  capture('dark', { width: 390, height: 800 }, { board: 'movil' })
])
await browser.close()
