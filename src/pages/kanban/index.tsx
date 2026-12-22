import type { AppPage } from 'src/types/page'
import BoardsView from 'src/views/boards/BoardsView'

const BoardsPage: AppPage = () => <BoardsView />

BoardsPage.permission = 'view-boards'
BoardsPage.title = 'Tableros'

export default BoardsPage
