import { useState, useMemo } from 'react'
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Skeleton,
  Alert,
  Avatar,
} from '@mui/material'
import {
  Search,
  Visibility,
  Delete,
  LocationCity,
  Person,
  CalendarMonth,
  Support,
  Phone,
} from '@mui/icons-material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getClients, deleteClient, type ClientDto } from '../api/clients'
import { getUsers } from '../api/auth'
import { EmptyState } from '../components/EmptyState'
import { ConfirmDialog } from '../components/ConfirmDialog'
import toast from 'react-hot-toast'

export function ClientsPage() {
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedClient, setSelectedClient] = useState<ClientDto | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [clientToDelete, setClientToDelete] = useState<ClientDto | null>(null)

  const { data: clients = [], isLoading, error } = useQuery({
    queryKey: ['clients'],
    queryFn: () => getClients(),
  })

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => getUsers(),
  })

  // Create a map of userId to user info for quick lookup
  const userMap = useMemo(() => {
    const map = new Map<number, { firstName: string; lastName: string; email: string; phoneNumber?: string }>()
    users.forEach(user => {
      map.set(user.id, {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
      })
    })
    return map
  }, [users])

  const deleteMutation = useMutation({
    mutationFn: deleteClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      toast.success('Client supprimé avec succès')
      setDeleteDialogOpen(false)
      setClientToDelete(null)
    },
    onError: () => {
      toast.error('Erreur lors de la suppression')
    },
  })

  const filteredClients = clients.filter((client) => {
    const search = searchTerm.toLowerCase()
    const user = userMap.get(client.userId)
    const fullName = user ? `${user.firstName} ${user.lastName}`.toLowerCase() : ''
    const email = user?.email?.toLowerCase() || ''
    
    return (
      client.city.toLowerCase().includes(search) ||
      client.address.toLowerCase().includes(search) ||
      client.postalCode.toLowerCase().includes(search) ||
      fullName.includes(search) ||
      email.includes(search)
    )
  })

  const handleDeleteClick = (client: ClientDto) => {
    setClientToDelete(client)
    setDeleteDialogOpen(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Erreur lors du chargement des clients</Alert>
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Clients
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Gérez vos clients et leurs informations
        </Typography>
      </Box>

      {/* Search and Filters */}
      <Card sx={{ mb: 3, p: 2 }}>
        <TextField
          placeholder="Rechercher par nom, email, ville, adresse..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          size="small"
          fullWidth
          aria-label="Rechercher des clients"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: 400 }}
        />
      </Card>

      {/* Clients Table */}
      <Card>
        <TableContainer>
          <Table aria-label="Liste des clients">
            <TableHead>
              <TableRow>
                <TableCell>Client</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Ville</TableCell>
                <TableCell>Adresse</TableCell>
                <TableCell>Réclamations</TableCell>
                <TableCell>Inscrit le</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                // Loading skeletons
                [...Array(5)].map((_, index) => (
                  <TableRow key={index}>
                    <TableCell><Skeleton width={150} /></TableCell>
                    <TableCell><Skeleton width={180} /></TableCell>
                    <TableCell><Skeleton width={100} /></TableCell>
                    <TableCell><Skeleton width={200} /></TableCell>
                    <TableCell><Skeleton width={40} /></TableCell>
                    <TableCell><Skeleton width={100} /></TableCell>
                    <TableCell><Skeleton width={80} /></TableCell>
                  </TableRow>
                ))
              ) : filteredClients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <EmptyState
                      title="Aucun client trouvé"
                      description={searchTerm ? "Essayez de modifier vos critères de recherche" : "Aucun client n'a été enregistré"}
                      icon={<Person sx={{ fontSize: 48 }} />}
                    />
                  </TableCell>
                </TableRow>
              ) : (
                filteredClients.map((client) => {
                  const user = userMap.get(client.userId)
                  return (
                  <TableRow 
                    key={client.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => setSelectedClient(client)}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}>
                          {user ? `${user.firstName[0]}${user.lastName[0]}` : '?'}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {user ? `${user.firstName} ${user.lastName}` : `Client #${client.userId}`}
                          </Typography>
                          {user?.phoneNumber && (
                            <Typography variant="caption" color="text.secondary">
                              {user.phoneNumber}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {user?.email || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationCity fontSize="small" color="primary" />
                        <Typography variant="body2">{client.city}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {client.address}, {client.postalCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<Support fontSize="small" />}
                        label={client.totalReclamations}
                        size="small"
                        color={client.totalReclamations > 0 ? 'primary' : 'default'}
                        variant={client.totalReclamations > 0 ? 'filled' : 'outlined'}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarMonth fontSize="small" sx={{ color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(client.createdAt)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Tooltip title="Voir détails">
                        <IconButton
                          size="small"
                          onClick={() => setSelectedClient(client)}
                          aria-label={`Voir détails du client ${client.id}`}
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(client)}
                          aria-label={`Supprimer le client ${client.id}`}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                )})
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Client Details Dialog */}
      <Dialog
        open={!!selectedClient}
        onClose={() => setSelectedClient(null)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="client-details-title"
      >
        <DialogTitle id="client-details-title">
          {selectedClient && userMap.get(selectedClient.userId) 
            ? `${userMap.get(selectedClient.userId)?.firstName} ${userMap.get(selectedClient.userId)?.lastName}`
            : `Client #${selectedClient?.id}`
          }
        </DialogTitle>
        <DialogContent dividers>
          {selectedClient && (() => {
            const user = userMap.get(selectedClient.userId)
            return (
            <Stack spacing={3}>
              {user && (
                <>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontSize: 20 }}>
                      {user.firstName[0]}{user.lastName[0]}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {user.firstName} {user.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {user.email}
                      </Typography>
                    </Box>
                  </Box>
                  {user.phoneNumber && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Phone fontSize="small" color="primary" />
                      <Typography variant="body1">{user.phoneNumber}</Typography>
                    </Box>
                  )}
                </>
              )}
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Adresse complète
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {selectedClient.address}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedClient.postalCode} {selectedClient.city}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Total Réclamations
                </Typography>
                <Chip 
                  label={selectedClient.totalReclamations}
                  color={selectedClient.totalReclamations > 0 ? 'primary' : 'default'}
                  size="small"
                  sx={{ ml: 1 }}
                />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Date d'inscription
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {formatDate(selectedClient.createdAt)}
                </Typography>
              </Box>
              {selectedClient.updatedAt && (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Dernière modification
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {formatDate(selectedClient.updatedAt)}
                  </Typography>
                </Box>
              )}
            </Stack>
          )})()}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedClient(null)}>
            Fermer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Supprimer le client"
        message={`Êtes-vous sûr de vouloir supprimer le client #${clientToDelete?.id} ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        onConfirm={() => clientToDelete && deleteMutation.mutate(clientToDelete.id)}
        onCancel={() => {
          setDeleteDialogOpen(false)
          setClientToDelete(null)
        }}
        loading={deleteMutation.isPending}
      />
    </Box>
  )
}
