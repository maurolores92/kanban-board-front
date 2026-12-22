/**
 * Junta en un solo JSON los íconos de Tabler que usa la aplicación.
 * Así se muestran al instante y no dependen de la API pública de Iconify.
 *
 * Correr `npm run build:icons` después de usar un ícono nuevo.
 */
import { createRequire } from 'node:module'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const source = createRequire(import.meta.url)('@iconify-json/tabler/icons.json')
const files = readdirSync('src', { recursive: true }).filter(file => /\.tsx?$/.test(file))
const names = new Set(
  files.flatMap(file => [...readFileSync(join('src', file), 'utf8').matchAll(/tabler:([a-z0-9-]+)/g)].map(m => m[1]))
)

const icons = {}
for (const name of [...names].sort()) {
  const icon = source.icons[name] ?? source.icons[source.aliases?.[name]?.parent]
  if (!icon) throw new Error(`El ícono "tabler:${name}" no existe`)
  icons[name] = { body: icon.body }
}

const collection = { prefix: 'tabler', width: source.width, height: source.height, icons }
writeFileSync('src/configs/icons.json', `${JSON.stringify(collection, null, 2)}\n`)
console.log(`${names.size} íconos guardados en src/configs/icons.json`)
