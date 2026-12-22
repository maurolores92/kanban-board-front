import Card from '@mui/material/Card'
import Skeleton from '@mui/material/Skeleton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import type { ReactNode } from 'react'

export type TableColumn<T> = { header: string; render: (row: T) => ReactNode; align?: 'right' }

type Props<T> = { label: string; rows?: T[]; columns: TableColumn<T>[]; emptyText: string }

const DataTable = <T extends { id: number }>({ label, rows, columns, emptyText }: Props<T>) => (
  <Card>
    <TableContainer>
      <Table aria-label={label} aria-busy={!rows}>
        <TableHead>
          <TableRow>
            {columns.map(({ header, align }) => (
              <TableCell key={header} align={align}>
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows?.map(row => (
            <TableRow key={row.id} hover>
              {columns.map(({ header, render, align }) => (
                <TableCell key={header} align={align}>
                  {render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {!rows?.length && (
            <TableRow>
              <TableCell colSpan={columns.length} align='center'>
                {rows ? emptyText : <Skeleton height={48} />}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  </Card>
)

export default DataTable
