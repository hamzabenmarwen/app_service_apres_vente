import { Button, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <Stack spacing={2}>
      <Typography variant="h5">Page introuvable</Typography>
      <Button variant="contained" component={RouterLink} to="/">
        Retour au dashboard
      </Button>
    </Stack>
  )
}
