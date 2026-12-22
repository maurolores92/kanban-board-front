import { expect, test } from '@playwright/test'
import { BOARD, card, column, drag, enterDemo, login, mockApi, openBoard, taskNames } from './helpers'

test.describe('demo', () => {
  test('crear un tablero, sus columnas y una tarea', async ({ page }) => {
    await enterDemo(page)
    await page.goto('/kanban')
    await page.getByRole('button', { name: 'Nuevo tablero' }).click()
    await page.getByLabel('Nombre').fill('Mudanza')
    await page.getByRole('button', { name: 'Guardar' }).click()
    await expect(page.getByRole('heading', { name: 'Mudanza' })).toBeVisible()

    await page.getByRole('button', { name: 'Columnas con IA' }).click()
    await page.getByLabel('¿Qué necesitás organizar?').fill('Mudar la oficina')
    await page.getByRole('button', { name: 'Generar', exact: true }).click()
    await page.getByRole('button', { name: 'Crear 5' }).click()
    await expect(page.getByRole('region', { name: /^Columna/ })).toHaveCount(5)

    await column(page, 'Por hacer').getByRole('button', { name: 'Agregar tarea' }).click()
    await page.getByLabel('Título').fill('Embalar equipos')
    await page.getByLabel('Prioridad').click()
    await page.getByRole('option', { name: 'Alta' }).click()
    await page.getByLabel('Vencimiento').fill('2020-02-28')
    await page.getByRole('button', { name: 'Crear tarea' }).click()
    await expect(column(page, 'Por hacer')).toContainText('Embalar equipos')
    await expect(card(page, 'Embalar equipos')).toContainText('Venció el 28 feb')
    await expect(card(page, 'Embalar equipos')).toContainText('Alta')
  })

  test('comentar con una mención con acentos', async ({ page }) => {
    await enterDemo(page)
    await openBoard(page)
    await card(page, 'Ficha de producto').click()
    await page.getByLabel('Nuevo comentario').pressSequentially('Revisalo @jose')
    await page.keyboard.press('Enter')
    await expect(page.getByLabel('Nuevo comentario')).toHaveValue('Revisalo @José Martínez ')
    await page.getByRole('button', { name: 'Comentar' }).click()

    await expect(page.getByRole('region', { name: 'Comentarios' })).toContainText('Revisalo @José Martínez')
  })

  test('una notificación abre su tarea', async ({ page }) => {
    await enterDemo(page)
    await page.getByRole('button', { name: 'Notificaciones: 2 sin leer' }).click()
    await page.getByRole('link', { name: 'Ver todas' }).click()
    await page.getByRole('button', { name: /Lucía Fernández te mencionó/ }).click()

    await expect(page.getByRole('dialog', { name: 'Tarea Carrito persistente' })).toBeVisible()
  })

  test('reiniciar la demo recupera los datos originales', async ({ page }) => {
    await enterDemo(page)
    await page.goto('/kanban')
    await page.getByRole('button', { name: `Acciones de ${BOARD}` }).click()
    await page.getByRole('menuitem', { name: 'Eliminar' }).click()
    await page.getByRole('button', { name: 'Eliminar' }).click()
    await expect(page.getByRole('link', { name: BOARD })).toBeHidden()

    await page.getByRole('button', { name: 'Abrir menú de usuario' }).click()
    await page.getByRole('menuitem', { name: 'Reiniciar la demo' }).click()
    await expect(page.getByRole('link', { name: BOARD })).toBeVisible()
  })

  test('buscar filtra las tareas', async ({ page }) => {
    await enterDemo(page)
    await openBoard(page)
    await page.getByRole('searchbox', { name: 'Buscar tareas' }).fill('stock')

    await expect(card(page, 'Ficha de producto')).toBeVisible()
    await expect(card(page, 'Integrar medios de pago')).toBeHidden()
  })
})

test.describe('con API', () => {
  test('un login incorrecto muestra el error', async ({ page }) => {
    await mockApi(page, ({ path }) => (path === '/auth/login' ? 401 : undefined))
    await page.goto('/login')
    await page.getByLabel('Email').fill('alguien@demo.test')
    await page.getByLabel('Contraseña', { exact: true }).fill('incorrecta')
    await page.getByRole('button', { name: 'Iniciar sesión' }).click()

    await expect(page.getByRole('alert').first()).toContainText('No pudimos iniciar sesión')
  })

  test('después del login vuelve a la página pedida', async ({ page }) => {
    await mockApi(page)
    await page.goto('/settings/roles')
    await expect(page).toHaveURL(/returnUrl/)
    await page.getByLabel('Email').fill('invitado@demo.test')
    await page.getByLabel('Contraseña', { exact: true }).fill('clave-de-prueba')
    await page.getByRole('button', { name: 'Iniciar sesión' }).click()

    await expect(page.getByRole('heading', { name: 'Roles' })).toBeVisible()
  })

  test('mover una tarea envía un solo pedido con su lugar final', async ({ page }) => {
    const calls = await mockApi(page)
    await login(page)
    await openBoard(page)
    await drag(page, card(page, 'Integrar medios de pago'), card(page, 'Carrito persistente'))

    const moves = () => calls.filter(({ path }) => path.endsWith('/move'))
    await expect.poll(() => moves().length).toBe(1)
    const order = await taskNames(page, 'En progreso')
    expect(moves()[0].body?.position).toBe(order.indexOf('Integrar medios de pago'))
  })

  test('si falla el guardado, la tarea vuelve a su lugar', async ({ page }) => {
    await mockApi(page, ({ path }) => (path.endsWith('/move') ? 500 : undefined))
    await login(page)
    await openBoard(page)
    const before = await taskNames(page, 'Pendiente')
    await drag(page, card(page, 'Integrar medios de pago'), card(page, 'Ficha de producto'))

    await expect(page.getByText('Volvimos al estado anterior')).toBeVisible()
    await expect.poll(() => taskNames(page, 'Pendiente')).toEqual(before)
  })

  test('una sesión vencida vuelve al login', async ({ page }) => {
    let expired = false
    await mockApi(page, () => (expired ? 401 : undefined))
    await login(page)
    expired = true
    await page.getByRole('button', { name: /^Notificaciones/ }).click()
    await page.getByRole('link', { name: 'Ver todas' }).click()

    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByText('Tu sesión venció')).toBeVisible()
  })

  test('sin permisos no se muestran las acciones', async ({ page }) => {
    await mockApi(page)
    await page.route('http://api.test/api/auth/me', route =>
      route.fulfill({
        headers: { 'access-control-allow-origin': '*' },
        json: {
          id: 2,
          name: 'Invitado',
          email: 'lector@demo.test',
          permissions: [{ slug: 'view-dashboard' }, { slug: 'view-boards' }]
        }
      })
    )
    await login(page)
    await openBoard(page)

    await expect(page.getByRole('heading', { name: BOARD })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Nueva columna' })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Agregar tarea' })).toHaveCount(0)
    await page.goto('/settings/users')
    await expect(page.getByText('No tenés acceso a esta sección')).toBeVisible()
  })
})
