import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task } from 'src/types'
import { toTaskDndId } from './dnd'
import TaskCard from './TaskCard'

type Props = { task: Task; columnId: number; disabled: boolean; done: boolean; onOpen: (task: Task) => void }

const SortableTask = ({ task, columnId, disabled, done, onOpen }: Props) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: toTaskDndId(task.id),
    data: { columnId }
  })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
    >
      <TaskCard
        task={task}
        done={done}
        draggable={!disabled}
        {...attributes}
        {...listeners}
        aria-disabled={undefined}
        onClick={() => onOpen(task)}
        onKeyDown={event => {
          // Enter abre la tarea; espacio la levanta para moverla.
          if (event.key === 'Enter' && !isDragging) {
            event.preventDefault()
            onOpen(task)
          } else {
            listeners?.onKeyDown?.(event)
          }
        }}
      />
    </li>
  )
}

export default SortableTask
