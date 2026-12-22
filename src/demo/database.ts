import { createSeed, type DemoDatabase } from './seed'

const STORAGE_KEY = 'kanban.demo.db'

let memory: DemoDatabase | null = null

export const loadDatabase = (): DemoDatabase => {
  if (memory) return memory

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) memory = JSON.parse(stored) as DemoDatabase
  } catch {
    // Sin almacenamiento o con datos dañados se empieza de cero.
  }

  return (memory ??= createSeed())
}

export const saveDatabase = (database: DemoDatabase) => {
  memory = database
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(database))
  } catch {
    // La demo sigue funcionando en memoria.
  }
}

export const resetDatabase = () => {
  memory = null
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nada que limpiar.
  }
}
