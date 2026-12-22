import { expect, test } from '@playwright/test'
import { card, column, drag, enterDemo, openBoard, taskNames } from './helpers'

const PENDING = ['Integrar medios de pago', 'Configurar analítica de conversión', 'Textos legales y cambios']

test.beforeEach(async ({ page }) => {
  await enterDemo(page)
  await openBoard(page)
})

test('mover a otra columna se guarda y sobrevive a la recarga', async ({ page }) => {
  await drag(page, card(page, PENDING[0]), card(page, 'Ficha de producto'))
  await expect(column(page, 'En progreso')).toContainText(PENDING[0])
  const order = await taskNames(page, 'En progreso')

  await page.waitForTimeout(600)
  await page.reload()
  await expect(column(page, 'En progreso')).toContainText(PENDING[0])
  await expect(column(page, 'Pendiente')).not.toContainText(PENDING[0])
  expect(await taskNames(page, 'En progreso')).toEqual(order)
})

test('se puede soltar en una columna vacía', async ({ page }) => {
  await drag(page, card(page, 'Buscador con filtros'), card(page, 'Ficha de producto'))
  await expect(column(page, 'En revisión')).toContainText('Sin tareas')

  await drag(page, card(page, PENDING[1]), column(page, 'En revisión'))
  await expect(column(page, 'En revisión')).toContainText(PENDING[1])
  await page.waitForTimeout(600)
  await page.reload()
  await expect(column(page, 'En revisión')).toContainText(PENDING[1])
})

test('reordenar dentro de una columna se guarda', async ({ page }) => {
  await drag(page, card(page, PENDING[0]), card(page, PENDING[2]))
  await expect.poll(() => taskNames(page, 'Pendiente')).toEqual([PENDING[1], PENDING[2], PENDING[0]])

  await page.waitForTimeout(600)
  await page.reload()
  await expect(column(page, 'Pendiente')).toBeVisible()
  expect(await taskNames(page, 'Pendiente')).toEqual([PENDING[1], PENDING[2], PENDING[0]])
})

test('reordenar columnas se guarda', async ({ page }) => {
  const headings = page.getByRole('region', { name: /^Columna/ }).getByRole('heading')
  await drag(page, page.getByRole('button', { name: 'Mover columna Pendiente' }), column(page, 'En progreso'))
  await expect(headings).toHaveText(['En progreso', 'Pendiente', 'En revisión', 'Terminado'])

  await page.waitForTimeout(600)
  await page.reload()
  await expect(headings).toHaveText(['En progreso', 'Pendiente', 'En revisión', 'Terminado'])
})

test('escape cancela el movimiento', async ({ page }) => {
  await drag(page, card(page, PENDING[0]), card(page, 'Ficha de producto'), { drop: false })
  await page.keyboard.press('Escape')
  await page.mouse.up()

  await expect.poll(() => taskNames(page, 'Pendiente')).toEqual(PENDING)
})

test.describe('pantalla táctil', () => {
  test.use({ hasTouch: true })

  test('mantener apretado levanta la tarea', async ({ page }) => {
    const from = (await card(page, PENDING[0]).boundingBox())!
    const to = (await card(page, 'Ficha de producto').boundingBox())!
    const touch = await page.context().newCDPSession(page)
    const send = (type: 'touchStart' | 'touchMove', x: number, y: number) =>
      touch.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x, y }] })

    await send('touchStart', from.x + 60, from.y + 30)
    await page.waitForTimeout(300)
    for (let step = 1; step <= 10; step++) {
      await send('touchMove', from.x + 60 + ((to.x - from.x) * step) / 10, from.y + 30 + ((to.y - from.y) * step) / 10)
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })

    await expect(column(page, 'En progreso')).toContainText(PENDING[0])
    await expect(column(page, 'Pendiente')).not.toContainText(PENDING[0])
  })
})

test('se puede mover una tarea solo con el teclado', async ({ page }) => {
  await card(page, PENDING[0]).getByRole('button').focus()
  for (const key of ['Space', 'ArrowRight', 'ArrowRight', 'Space']) {
    await page.keyboard.press(key)
    await page.waitForTimeout(350)
  }

  await expect(column(page, 'En revisión')).toContainText(PENDING[0])
  await expect(column(page, 'Pendiente')).not.toContainText(PENDING[0])
})
