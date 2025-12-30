import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  Alert,
  Chip,
  InputAdornment,
  Avatar,
  Stack,
} from '@mui/material'
import {
  Add,
  Delete,
  Search,
  Inventory,
  Person,
  QrCode,
  CheckCircle,
  Warning,
  AutoAwesome,
} from '@mui/icons-material'
import { getClients } from '../api/clients'
import { getUsers } from '../api/auth'
import { getArticles, getCategoryLabel } from '../api/articles'
import {
  getClientArticlesByClient,
  createClientArticle,
  deleteClientArticle,
  type ClientArticle,
  type CreateClientArticleRequest,
} from '../api/clientArticles'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { EmptyState } from '../components/EmptyState'
import { ConfirmDialog } from '../components/ConfirmDialog'
import toast from 'react-hot-toast'

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function generateSerialNumber(): string {
  const year = new Date().getFullYear()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  const timestamp = Date.now().toString().slice(-6)
  return `SN-${year}-${random}${timestamp}`
}

export function ClientArticlesManagePage() {
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [articleToDelete, setArticleToDelete] = useState<ClientArticle | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [newClientArticle, setNewClientArticle] = useState<{
    clientId: number | null
    articleId: number | null
    serialNumber: string
    purchaseDate: string
    notes: string
  }>({
    clientId: null,
    articleId: null,
    serialNumber: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    notes: '',
  })

  // Fetch all clients
  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => getClients(),
  })

  // Fetch users for client names
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => getUsers(),
  })

  // Fetch all articles
  const { data: articles = [], isLoading: loadingArticles } = useQuery({
    queryKey: ['articles'],
    queryFn: () => getArticles(),
  })

  // Fetch client articles for selected client
  const { data: clientArticles = [], isLoading: loadingClientArticles } = useQuery({
    queryKey: ['client-articles', selectedClientId],
    queryFn: () => selectedClientId ? getClientArticlesByClient(selectedClientId) : Promise.resolve([]),
    enabled: !!selectedClientId,
  })

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: CreateClientArticleRequest) => createClientArticle(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-articles', selectedClientId] })
      setCreateDialogOpen(false)
      setNewClientArticle({
        clientId: selectedClientId,
        articleId: null,
        serialNumber: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        notes: '',
      })
      toast.success('Produit assigné avec succès')
    },
    onError: (err: Error) => {
      setError(err.message || 'Erreur lors de l\'assignation du produit')
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteClientArticle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-articles', selectedClientId] })
      setDeleteDialogOpen(false)
      setArticleToDelete(null)
      toast.success('Produit retiré avec succès')
    },
    onError: () => {
      toast.error('Erreur lors de la suppression')
    },
  })

  // User map for display
  const userMap = useMemo(() => {
    const map = new Map<number, { firstName: string; lastName: string; email: string }>()
    users.forEach(user => {
      map.set(user.id, {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      })
    })
    return map
  }, [users])

  // Filter clients by search
  const filteredClients = useMemo(() => {
    if (!searchQuery.trim()) return clients
    const query = searchQuery.toLowerCase()
    return clients.filter(client => {
      const user = userMap.get(client.userId)
      const fullName = user ? `${user.firstName} ${user.lastName}`.toLowerCase() : ''
      const email = user?.email?.toLowerCase() || ''
      return fullName.includes(query) || email.includes(query) || client.city.toLowerCase().includes(query)
    })
  }, [clients, searchQuery, userMap])

  const handleCreateClientArticle = () => {
    if (!newClientArticle.clientId) {
      setError('Veuillez sélectionner un client')
      return
    }
    if (!newClientArticle.articleId) {
      setError('Veuillez sélectionner un article')
      return
    }
    if (!newClientArticle.serialNumber.trim()) {
      setError('Veuillez saisir un numéro de série')
      return
    }
    if (!newClientArticle.purchaseDate) {
      setError('Veuillez sélectionner une date d\'achat')
      return
    }

    createMutation.mutate({
      clientId: newClientArticle.clientId,
      articleId: newClientArticle.articleId,
      serialNumber: newClientArticle.serialNumber,
      purchaseDate: newClientArticle.purchaseDate,
      notes: newClientArticle.notes || undefined,
    })
  }

  const handleDeleteClick = (article: ClientArticle) => {
    setArticleToDelete(article)
    setDeleteDialogOpen(true)
  }

  const handleOpenCreate = () => {
    setNewClientArticle({
      clientId: selectedClientId,
      articleId: null,
      serialNumber: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      notes: '',
    })
    setError(null)
    setCreateDialogOpen(true)
  }

  if (loadingClients || loadingArticles) return <LoadingSpinner />

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Gestion des produits clients
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Assignez des produits aux clients et gérez leurs garanties
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 3 }}>
        {/* Client List */}
        <Paper sx={{ width: 350, p: 2, height: 'fit-content' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
            Clients
          </Typography>
          <TextField
            placeholder="Rechercher un client..."
            size="small"
            fullWidth
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />
          <Box sx={{ maxHeight: 500, overflow: 'auto' }}>
            {filteredClients.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                Aucun client trouvé
              </Typography>
            ) : (
              filteredClients.map(client => {
                const user = userMap.get(client.userId)
                const isSelected = selectedClientId === client.userId
                return (
                  <Box
                    key={client.id}
                    onClick={() => setSelectedClientId(client.userId)}
                    sx={{
                      p: 1.5,
                      borderRadius: 1,
                      cursor: 'pointer',
                      bgcolor: isSelected ? 'primary.main' : 'transparent',
                      color: isSelected ? 'primary.contrastText' : 'text.primary',
                      '&:hover': {
                        bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                      },
                      mb: 0.5,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar 
                        sx={{ 
                          width: 32, 
                          height: 32, 
                          bgcolor: isSelected ? 'rgba(255,255,255,0.2)' : 'primary.main',
                          fontSize: 12,
                        }}
                      >
                        {user ? `${user.firstName[0]}${user.lastName[0]}` : '?'}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {user ? `${user.firstName} ${user.lastName}` : `Client #${client.userId}`}
                        </Typography>
                        <Typography 
                          variant="caption" 
                          sx={{ color: isSelected ? 'rgba(255,255,255,0.7)' : 'text.secondary' }}
                        >
                          {client.city}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                )
              })
            )}
          </Box>
        </Paper>

        {/* Client Articles */}
        <Paper sx={{ flex: 1, p: 3 }}>
          {!selectedClientId ? (
            <EmptyState
              icon={<Person sx={{ fontSize: 48 }} />}
              title="Sélectionnez un client"
              description="Choisissez un client dans la liste pour voir et gérer ses produits"
            />
          ) : (
            <>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Produits de {userMap.get(selectedClientId)?.firstName} {userMap.get(selectedClientId)?.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {clientArticles.length} produit(s) enregistré(s)
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleOpenCreate}
                >
                  Assigner un produit
                </Button>
              </Box>

              {loadingClientArticles ? (
                <LoadingSpinner />
              ) : clientArticles.length === 0 ? (
                <EmptyState
                  icon={<Inventory sx={{ fontSize: 48 }} />}
                  title="Aucun produit"
                  description="Ce client n'a pas encore de produit enregistré"
                  action={
                    <Button variant="contained" startIcon={<Add />} onClick={handleOpenCreate}>
                      Assigner un produit
                    </Button>
                  }
                />
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Produit</TableCell>
                        <TableCell>N° Série</TableCell>
                        <TableCell>Date d'achat</TableCell>
                        <TableCell>Garantie</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {clientArticles.map(ca => (
                        <TableRow key={ca.id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                                <Inventory fontSize="small" />
                              </Avatar>
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {ca.article?.name || `Article #${ca.articleId}`}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {ca.article?.category ? getCategoryLabel(ca.article.category) : 'N/A'}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <QrCode fontSize="small" color="action" />
                              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                {ca.serialNumber}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatDate(ca.purchaseDate)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              icon={ca.isUnderWarranty ? <CheckCircle /> : <Warning />}
                              label={ca.isUnderWarranty ? `Jusqu'au ${formatDate(ca.warrantyEndDate)}` : 'Expirée'}
                              color={ca.isUnderWarranty ? 'success' : 'default'}
                              variant={ca.isUnderWarranty ? 'filled' : 'outlined'}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Retirer le produit">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteClick(ca)}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}
        </Paper>
      </Box>

      {/* Create Client Article Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Assigner un produit au client</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Stack spacing={3} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Client</InputLabel>
              <Select
                value={newClientArticle.clientId || ''}
                label="Client"
                onChange={(e) => setNewClientArticle({ ...newClientArticle, clientId: e.target.value as number })}
              >
                {clients.map(client => {
                  const user = userMap.get(client.userId)
                  return (
                    <MenuItem key={client.id} value={client.userId}>
                      {user ? `${user.firstName} ${user.lastName}` : `Client #${client.userId}`}
                    </MenuItem>
                  )
                })}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Article</InputLabel>
              <Select
                value={newClientArticle.articleId || ''}
                label="Article"
                onChange={(e) => setNewClientArticle({ ...newClientArticle, articleId: e.target.value as number })}
              >
                {articles.filter(a => a.isActive).map(article => (
                  <MenuItem key={article.id} value={article.id}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {article.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {getCategoryLabel(article.category)} • Garantie: {article.warrantyMonths} mois
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Numéro de série"
              value={newClientArticle.serialNumber}
              onChange={(e) => setNewClientArticle({ ...newClientArticle, serialNumber: e.target.value })}
              fullWidth
              required
              placeholder="Ex: SN-2024-001234"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <QrCode fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Tooltip title="Générer automatiquement">
                      <IconButton
                        size="small"
                        onClick={() => setNewClientArticle({ ...newClientArticle, serialNumber: generateSerialNumber() })}
                        edge="end"
                      >
                        <AutoAwesome fontSize="small" color="primary" />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Date d'achat"
              type="date"
              value={newClientArticle.purchaseDate}
              onChange={(e) => setNewClientArticle({ ...newClientArticle, purchaseDate: e.target.value })}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Notes (optionnel)"
              value={newClientArticle.notes}
              onChange={(e) => setNewClientArticle({ ...newClientArticle, notes: e.target.value })}
              fullWidth
              multiline
              rows={2}
              placeholder="Informations supplémentaires..."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>
            Annuler
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateClientArticle}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? 'Assignation...' : 'Assigner'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Retirer le produit"
        message={`Êtes-vous sûr de vouloir retirer "${articleToDelete?.article?.name || 'ce produit'}" (S/N: ${articleToDelete?.serialNumber}) de ce client ?`}
        confirmLabel="Retirer"
        onConfirm={() => articleToDelete && deleteMutation.mutate(articleToDelete.id)}
        onCancel={() => {
          setDeleteDialogOpen(false)
          setArticleToDelete(null)
        }}
        loading={deleteMutation.isPending}
      />
    </Box>
  )
}
