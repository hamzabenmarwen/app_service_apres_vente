import { Skeleton, TableRow, TableCell, Box } from '@mui/material'

interface TableSkeletonProps {
  rows?: number
  columns?: number
  hasActions?: boolean
}

export function TableSkeleton({ rows = 5, columns = 5, hasActions = true }: TableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow key={rowIndex}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <TableCell key={colIndex}>
              <Skeleton 
                variant="text" 
                width={colIndex === 0 ? 40 : colIndex === 1 ? '80%' : '60%'} 
                height={24}
                animation="wave"
              />
            </TableCell>
          ))}
          {hasActions && (
            <TableCell align="right">
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Skeleton variant="circular" width={32} height={32} animation="wave" />
                <Skeleton variant="circular" width={32} height={32} animation="wave" />
              </Box>
            </TableCell>
          )}
        </TableRow>
      ))}
    </>
  )
}

interface CardSkeletonProps {
  count?: number
}

export function CardSkeleton({ count = 4 }: CardSkeletonProps) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
      {Array.from({ length: count }).map((_, index) => (
        <Box 
          key={index} 
          sx={{ 
            flex: '1 1 calc(25% - 24px)', 
            minWidth: 250,
            p: 3,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <Skeleton variant="circular" width={48} height={48} sx={{ mb: 2 }} animation="wave" />
          <Skeleton variant="text" width="60%" height={24} sx={{ mb: 1 }} animation="wave" />
          <Skeleton variant="text" width="40%" height={36} sx={{ mb: 1 }} animation="wave" />
          <Skeleton variant="text" width="80%" height={16} animation="wave" />
        </Box>
      ))}
    </Box>
  )
}

interface DashboardSkeletonProps {}

export function DashboardSkeleton({}: DashboardSkeletonProps) {
  return (
    <Box>
      {/* Header skeleton */}
      <Box sx={{ mb: 4 }}>
        <Skeleton variant="text" width={300} height={40} animation="wave" />
        <Skeleton variant="text" width={400} height={24} animation="wave" />
      </Box>

      {/* Stats cards skeleton */}
      <CardSkeleton count={4} />

      {/* Charts skeleton */}
      <Box sx={{ display: 'flex', gap: 3, mt: 4 }}>
        <Box sx={{ flex: 1, p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
          <Skeleton variant="text" width="40%" height={28} sx={{ mb: 2 }} animation="wave" />
          <Skeleton variant="rectangular" height={250} sx={{ borderRadius: 2 }} animation="wave" />
        </Box>
        <Box sx={{ flex: 1, p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
          <Skeleton variant="text" width="40%" height={28} sx={{ mb: 2 }} animation="wave" />
          <Skeleton variant="rectangular" height={250} sx={{ borderRadius: 2 }} animation="wave" />
        </Box>
      </Box>
    </Box>
  )
}

interface FormSkeletonProps {
  fields?: number
}

export function FormSkeleton({ fields = 4 }: FormSkeletonProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {Array.from({ length: fields }).map((_, index) => (
        <Box key={index}>
          <Skeleton variant="text" width={100} height={20} sx={{ mb: 0.5 }} animation="wave" />
          <Skeleton variant="rectangular" height={56} sx={{ borderRadius: 1 }} animation="wave" />
        </Box>
      ))}
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
        <Skeleton variant="rectangular" width={100} height={40} sx={{ borderRadius: 1 }} animation="wave" />
        <Skeleton variant="rectangular" width={100} height={40} sx={{ borderRadius: 1 }} animation="wave" />
      </Box>
    </Box>
  )
}
