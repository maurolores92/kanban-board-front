# Kanban Board

[![CI](https://github.com/maurolores92/kanban-board-front/actions/workflows/ci.yml/badge.svg)](https://github.com/maurolores92/kanban-board-front/actions/workflows/ci.yml)

Tableros Kanban para equipos: drag & drop, permisos por rol, comentarios con menciones, notificaciones en tiempo real y generación de tareas con IA.

![Tablero Kanban en modo oscuro](docs/tablero-oscuro.png)

## Probarlo en un minuto

**[Abrir la demo](https://kanban-board-front-wheat.vercel.app)** y elegir **Probar la demo**. No hace falta backend ni registro: corre completa en el navegador, con datos de ejemplo.

Para correrla en tu computadora:

```bash
git clone https://github.com/maurolores92/kanban-board-front.git
cd kanban-board-front
npm install
npm run dev
```

Abrí <http://localhost:3000> y elegí **Probar la demo**.

## Qué se puede hacer

- **Mover tareas y columnas** con mouse, pantalla táctil o teclado. El cambio se ve al instante y, si la API falla, el tablero vuelve a su estado anterior.
- **Trabajar en equipo**: los cambios de otras personas aparecen en el tablero sin recargar.
- **Organizar el trabajo** con prioridades, vencimientos y filtros, y ver el avance de cada tablero en el panel.
- **Conversar en cada tarea** con respuestas y menciones (`@José`), que generan notificaciones.
- **Generar tableros, columnas y tareas con IA** y elegir cuáles crear.
- **Definir qué puede hacer cada rol**, permiso por permiso.
- **Tema claro y oscuro**, y diseño adaptado a móvil.

| Panel                                                  | Detalle de una tarea                     |
| ------------------------------------------------------ | ---------------------------------------- |
| ![Panel con el avance de los tableros](docs/panel.png) | ![Tarea con comentarios](docs/tarea.png) |

| Tema claro                                       | Móvil                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| ![Tablero en modo claro](docs/tablero-claro.png) | <img src="docs/movil.png" alt="Tablero en un teléfono" width="240"> |

## Tecnologías

Next.js 16 · React 19 · TypeScript · MUI 9 · TanStack Query · dnd-kit · React Hook Form · Zod · Socket.IO · Vitest · Playwright

## Conectarlo al backend

La API está en [kanban-board-back](https://github.com/maurolores92/kanban-board-back) (NestJS + PostgreSQL) y se levanta sin instalar una base de datos.

```bash
cp .env.example .env.local
```

| Variable              | Descripción                                                                    |
| --------------------- | ------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL` | URL de la API con el prefijo `/api`. Vacía, la app funciona solo en modo demo. |

Con Docker, la variable se define al construir la imagen:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5002/api docker compose up --build
```

## Cómo está organizado

```
src/
├── @core/        Base de la plantilla: tema y layout
├── components/   Piezas reutilizables (diálogos, tablas, guards)
├── demo/         API simulada en el navegador
├── lib/          Lógica pura, sin React ni red
├── queries/      Consultas y caché
├── services/     Llamadas HTTP
├── views/        Pantallas, agrupadas por función
└── pages/        Rutas
```

Algunas decisiones:

- **La lógica del tablero es pura** ([`src/lib/board.ts`](src/lib/board.ts)): mover, reordenar y filtrar son funciones sin efectos, probadas por separado.
- **Colisiones por columna** ([`src/views/board/dnd.ts`](src/views/board/dnd.ts)): primero se resuelve la columna bajo el puntero y después la tarea más cercana, así soltar en una columna vacía es predecible.
- **La demo es un adaptador de axios** ([`src/demo/adapter.ts`](src/demo/adapter.ts)): responde a las mismas rutas que el backend, y el resto de la app no sabe que existe. Los tests e2e reutilizan esa misma API.
- **La tarea abierta vive en la URL**, para compartirla o llegar desde una notificación.

## Scripts

| Comando                              | Qué hace                                        |
| ------------------------------------ | ----------------------------------------------- |
| `npm run dev`                        | Servidor de desarrollo                          |
| `npm run build` / `npm start`        | Compilar y servir en producción                 |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript                             |
| `npm test`                           | Tests unitarios                                 |
| `npm run test:e2e`                   | Tests de punta a punta, incluido el drag & drop |
| `npm run build:icons`                | Actualiza los íconos después de usar uno nuevo  |
| `npm run screenshots`                | Regenera las capturas de este README            |

## Créditos

Hecho por [Mauricio Lores](https://github.com/maurolores92). El tema y el layout (`src/@core`) y las ilustraciones parten de la plantilla comercial [Vuexy](https://themeforest.net/item/vuexy-vuejs-html-laravel-admin-dashboard-template/23328599). La uso con una licencia comprada; la plantilla no es de mi autoría y conserva su propia licencia.
