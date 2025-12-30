import { useState } from 'react'
import { Box, TablePagination, Typography } from '@mui/material'

export type PaginatedTableProps = {
  totalItems: number
  totalPages: number
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rowsPerPage: number) => void
  rowsPerPageOptions?: number[]
}

export function PaginatedTable({
  totalItems,
  totalPages: _totalPages,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [5, 10, 25, 50],
}: PaginatedTableProps) {
  const startItem = page * rowsPerPage + 1
  const endItem = Math.min((page + 1) * rowsPerPage, totalItems)

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        px: 2,
        py: 1,
        borderTop: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        borderRadius: '0 0 16px 16px',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {totalItems > 0
          ? `Affichage ${startItem}-${endItem} sur ${totalItems} éléments`
          : 'Aucun élément'}
      </Typography>
      <TablePagination
        component="div"
        count={totalItems}
        page={page}
        onPageChange={(_, newPage) => onPageChange(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => onRowsPerPageChange(parseInt(e.target.value, 10))}
        rowsPerPageOptions={rowsPerPageOptions}
        labelRowsPerPage="Par page:"
        labelDisplayedRows={() => ''}
        sx={{
          '.MuiTablePagination-toolbar': {
            minHeight: 48,
          },
          '.MuiTablePagination-selectLabel': {
            margin: 0,
          },
          '.MuiTablePagination-displayedRows': {
            display: 'none',
          },
        }}
      />
    </Box>
  )
}

// Helper hook for pagination
type UsePaginationOptions<T> = {
  items: T[]
  initialRowsPerPage?: number
}

export function usePagination<T>({ items, initialRowsPerPage = 10 }: UsePaginationOptions<T>) {
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage)

  const totalPages = Math.ceil(items.length / rowsPerPage)
  const paginatedItems = items.slice(page * rowsPerPage, (page + 1) * rowsPerPage)

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage)
    setPage(0)
  }

  return {
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    paginatedItems,
    handlePageChange,
    handleRowsPerPageChange,
    totalItems: items.length,
    totalPages,
  }
}
