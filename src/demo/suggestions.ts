import type { TaskSuggestion } from 'src/types'

/** Respuestas fijas que simulan a la IA: la demo no llama a ningún modelo. */

export const DEMO_BOARDS = ['Producto y diseño', 'Desarrollo', 'Marketing de lanzamiento']

const COLUMNS_BY_TOPIC: [topic: RegExp, columns: string[]][] = [
  [/venta|cliente|crm|comercial/i, ['Contacto inicial', 'Propuesta enviada', 'Negociación', 'Ganado']],
  [/contenido|marketing|redes|blog/i, ['Ideas', 'Redacción', 'Diseño', 'Programado', 'Publicado']]
]

export const getDemoColumns = (prompt: string) =>
  COLUMNS_BY_TOPIC.find(([topic]) => topic.test(prompt))?.[1] ?? [
    'Por hacer',
    'En progreso',
    'En revisión',
    'Bloqueado',
    'Hecho'
  ]

export const getDemoTasks = (prompt: string): TaskSuggestion[] => {
  const topic = prompt.trim().replace(/\s+/g, ' ').slice(0, 60)

  return [
    { name: 'Definir alcance y objetivo', description: `Acordar qué incluye y qué no: ${topic}` },
    { name: 'Relevar requisitos', description: 'Listar necesidades, dependencias y riesgos.' },
    { name: 'Preparar una primera versión', description: 'Lo mínimo para validar la idea con el equipo.' },
    { name: 'Probar y corregir', description: 'Revisar casos límite y registrar los ajustes.' },
    { name: 'Publicar y comunicar', description: 'Avisar al equipo y medir el resultado.' }
  ]
}
