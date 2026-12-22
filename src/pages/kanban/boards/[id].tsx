import { useRouter } from 'next/router'
import type { AppPage } from 'src/types/page'
import BoardView from 'src/views/board/BoardView'

const BoardPage: AppPage = () => {
  const { query } = useRouter()
  const boardId = Number(query.id)

  // La clave evita que filtros y diálogos pasen de un tablero a otro.
  return <BoardView key={boardId} boardId={boardId} />
}

BoardPage.permission = 'view-boards'
BoardPage.title = 'Tablero'

export default BoardPage
