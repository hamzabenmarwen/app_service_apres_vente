import { useState, useMemo, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation } from 'react-router-dom'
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
  Card,
  CardContent,
  Tabs,
  Tab,
  InputAdornment,
  ListItemText,
  ListItemIcon,
} from '@mui/material'
import { Add, Visibility, Edit, Search, ReportProblem, CheckCircle, Warning } from '@mui/icons-material'
import {
  getReclamations,
  createReclamation,
  updateReclamationStatus,
  ReclamationPriority,
  RECLAMATION_STATUSES,
  RECLAMATION_PRIORITIES,
  type Reclamation,
} from '../api/reclamations'
import { getArticles } from '../api/articles'
import { getMyClientArticles } from '../api/clientArticles'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { StatusChip } from '../components/StatusChip'
import { EmptyState } from '../components/EmptyState'
import { PaginatedTable, usePagination } from '../components/PaginatedTable'
import { ExportMenu } from '../components/ExportMenu'
import { formatDateForExport } from '../utils/exportUtils'
import { useAuth } from '../auth/AuthContext'

export function ReclamationsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ResponsableSAV'
  const queryClient = useQueryClient()
  const location = useLocation()

  // Check if we have a pre-selected article from MyArticlesPage
  const preSelectedArticleId = (location.state as { articleId?: number })?.articleId

  const [activeTab, setActiveTab] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<string>('')
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [selectedReclamation, setSelectedReclamation] = useState<Reclamation | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [newReclamation, setNewReclamation] = useState<{
    articleId: number
    title: string
    description: string
    priority: ReclamationPriority
  }>({
    articleId: preSelectedArticleId || 0,
    title: '',
    description: '',
    priority: ReclamationPriority.Normale,
  })

  // Open create dialog automatically if we have a pre-selected article
  useEffect(() => {
    if (preSelectedArticleId) {
      setNewReclamation(prev => ({ ...prev, articleId: preSelectedArticleId }))
      setCreateDialogOpen(true)
      // Clear the state so it doesn't trigger again
      window.history.replaceState({}, document.title)
    }
  }, [preSelectedArticleId])

  const [newStatus, setNewStatus] = useState<string>('EnAttente')

  const { data: reclamations, isLoading } = useQuery({
    queryKey: ['reclamations', isAdmin ? 'all' : 'my'],
    queryFn: () => getReclamations({ myReclamations: !isAdmin }),
  })

  // For admins: get all articles; For clients: get their own articles
  const { data: articles } = useQuery({
    queryKey: ['articles'],
    queryFn: () => getArticles(),
    enabled: isAdmin,
  })

  const { data: myClientArticles } = useQuery({
    queryKey: ['my-client-articles'],
    queryFn: () => getMyClientArticles(),
    enabled: !isAdmin,
  })

  const createMutation = useMutation({
    mutationFn: createReclamation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reclamations'] })
      setCreateDialogOpen(false)
      setNewReclamation({ articleId: 0, title: '', description: '', priority: ReclamationPriority.Normale })
    },
    onError: (err: Error) => setError(err.message),
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      updateReclamationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reclamations'] })
      setStatusDialogOpen(false)
      setSelectedReclamation(null)
    },
    onError: (err: Error) => setError(err.message),
  })

  const handleViewDetails = (reclamation: Reclamation) => {
    setSelectedReclamation(reclamation)
    setDetailDialogOpen(true)
  }

  const handleOpenStatusUpdate = (reclamation: Reclamation) => {
    setSelectedReclamation(reclamation)
    setNewStatus(reclamation.status)
    setStatusDialogOpen(true)
  }

  const handleUpdateStatus = () => {
    if (selectedReclamation) {
      updateStatusMutation.mutate({ id: selectedReclamation.id, status: newStatus })
    }
  }

  const handleCreateReclamation = () => {
    if (!newReclamation.articleId) {
      setError('Veuillez sélectionner un article')
      return
    }
    if (!newReclamation.title.trim()) {
      setError('Veuillez saisir un titre')
      return
    }
    if (!newReclamation.description.trim()) {
      setError('Veuillez décrire le problème')
      return
    }
    createMutation.mutate(newReclamation)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const filteredReclamations = useMemo(() => {
    let result = reclamations || []
    
    // Tab filter (compare with string values since backend returns strings)
    if (activeTab === 1) result = result.filter(rec => rec.status === 'EnAttente')
    else if (activeTab === 2) result = result.filter(rec => rec.status === 'EnCours')
    else if (activeTab === 3) result = result.filter(rec => 
      rec.status === 'Resolue' || rec.status === 'InterventionProgrammee'
    )
    
    // Priority filter (compare with string values)
    if (priorityFilter) {
      result = result.filter(rec => rec.priority === priorityFilter)
    }
    
    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(rec =>
        rec.title?.toLowerCase().includes(query) ||
        rec.description.toLowerCase().includes(query) ||
        rec.id.toString().includes(query)
      )
    }
    
    return result
  }, [reclamations, activeTab, searchQuery, priorityFilter])

  const { page, setPage, rowsPerPage, setRowsPerPage, paginatedItems, totalPages } = usePagination<Reclamation>({
    items: filteredReclamations,
    initialRowsPerPage: 10,
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            {isAdmin ? 'Toutes les réclamations' : 'Mes réclamations'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isAdmin ? 'Gérez et traitez les réclamations clients' : 'Suivez vos réclamations en cours'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <ExportMenu
            options={{
              baseFilename: 'reclamations',
              title: isAdmin ? 'Toutes les Réclamations' : 'Mes Réclamations',
              columns: [
                { header: 'ID', key: 'id', width: 8 },
                { header: 'Titre', key: 'title', width: 25 },
                { header: 'Description', key: 'description', width: 40 },
                { header: 'Statut', key: 'statusLabel', width: 15 },
                { header: 'Priorité', key: 'priorityLabel', width: 12 },
                { header: 'Date de création', key: 'createdAt', width: 18 },
              ],
              data: filteredReclamations.map(rec => ({
                id: rec.id,
                title: rec.title || 'Sans titre',
                description: rec.description,
                statusLabel: RECLAMATION_STATUSES.find(s => s.value === rec.status)?.label || rec.status,
                priorityLabel: RECLAMATION_PRIORITIES.find(p => p.value === rec.priority)?.label || rec.priority,
                createdAt: formatDateForExport(rec.createdAt),
              })),
            }}
            disabled={isLoading}
          />
          {!isAdmin && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                setError(null)
                setCreateDialogOpen(true)
              }}
            >
              Nouvelle réclamation
            </Button>
          )}
        </Box>
      </Box>

      {/* Search and Filter */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Rechercher par titre, description, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ flex: 1, minWidth: 250 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              },
            }}
          />
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel>Priorité</InputLabel>
            <Select
              value={priorityFilter}
              label="Priorité"
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <MenuItem value="">Toutes les priorités</MenuItem>
              {RECLAMATION_PRIORITIES.map((p) => (
                <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <Paper sx={{ mb: 2 }}>
        <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
          <Tab label={`Toutes (${reclamations?.length || 0})`} />
          <Tab
            label={`En attente (${reclamations?.filter((r) => r.status === 'EnAttente').length || 0})`}
          />
          <Tab
            label={`En cours (${reclamations?.filter((r) => r.status === 'EnCours').length || 0})`}
          />
          <Tab
            label={`Résolues (${reclamations?.filter((r) => r.status === 'Resolue' || r.status === 'InterventionProgrammee').length || 0})`}
          />
        </Tabs>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Titre</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Priorité</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedItems.length > 0 ? (
              paginatedItems.map((rec) => (
                <TableRow key={rec.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {rec.title || 'Sans titre'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography noWrap sx={{ maxWidth: 250 }}>
                      {rec.description}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusChip type="priority" value={rec.priority} />
                  </TableCell>
                  <TableCell>
                    <StatusChip type="reclamation" value={rec.status} />
                  </TableCell>
                  <TableCell>{formatDate(rec.createdAt)}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Voir détails">
                      <IconButton size="small" onClick={() => handleViewDetails(rec)}>
                        <Visibility />
                      </IconButton>
                    </Tooltip>
                    {isAdmin && (
                      <Tooltip title="Modifier statut">
                        <IconButton size="small" onClick={() => handleOpenStatusUpdate(rec)}>
                          <Edit />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState
                    icon={<ReportProblem sx={{ fontSize: 48 }} />}
                    title={searchQuery || priorityFilter ? "Aucun résultat" : "Aucune réclamation"}
                    description={searchQuery || priorityFilter 
                      ? "Essayez de modifier vos critères de recherche" 
                      : isAdmin 
                        ? "Aucune réclamation n'a encore été soumise" 
                        : "Vous n'avez pas encore créé de réclamation"
                    }
                    action={!isAdmin && !searchQuery && !priorityFilter ? (
                      <Button variant="contained" startIcon={<Add />} onClick={() => setCreateDialogOpen(true)}>
                        Créer une réclamation
                      </Button>
                    ) : undefined}
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {filteredReclamations.length > 0 && (
          <PaginatedTable
            page={page}
            totalPages={totalPages}
            totalItems={filteredReclamations.length}
            rowsPerPage={rowsPerPage}
            onPageChange={setPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        )}
      </TableContainer>

      {/* Create Reclamation Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Nouvelle réclamation</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>{isAdmin ? 'Article concerné' : 'Produit concerné'}</InputLabel>
              <Select
                value={newReclamation.articleId}
                label={isAdmin ? 'Article concerné' : 'Produit concerné'}
                onChange={(e) =>
                  setNewReclamation({ ...newReclamation, articleId: e.target.value as number })
                }
              >
                {isAdmin ? (
                  // Admin sees all articles
                  articles?.map((art) => (
                    <MenuItem key={art.id} value={art.id}>
                      {art.name}
                    </MenuItem>
                  ))
                ) : (
                  // Client sees their own products with warranty info
                  myClientArticles?.map((ca) => (
                    <MenuItem key={ca.articleId} value={ca.articleId} sx={{ py: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          {ca.isUnderWarranty ? (
                            <CheckCircle fontSize="small" color="success" />
                          ) : (
                            <Warning fontSize="small" color="warning" />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={ca.article?.name || `Article #${ca.articleId}`}
                          secondary={`S/N: ${ca.serialNumber} • ${ca.isUnderWarranty ? 'Sous garantie' : 'Hors garantie'}`}
                          primaryTypographyProps={{ fontWeight: 500 }}
                          secondaryTypographyProps={{ fontSize: '0.75rem' }}
                        />
                      </Box>
                    </MenuItem>
                  ))
                )}
              </Select>
              {!isAdmin && (!myClientArticles || myClientArticles.length === 0) && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                  Vous n'avez aucun produit enregistré. Contactez le service client pour enregistrer vos produits.
                </Typography>
              )}
            </FormControl>
            <TextField
              label="Titre de la réclamation"
              value={newReclamation.title}
              onChange={(e) =>
                setNewReclamation({ ...newReclamation, title: e.target.value })
              }
              fullWidth
              required
            />
            <TextField
              label="Description du problème"
              value={newReclamation.description}
              onChange={(e) =>
                setNewReclamation({ ...newReclamation, description: e.target.value })
              }
              fullWidth
              multiline
              rows={4}
              required
            />
            <FormControl fullWidth>
              <InputLabel>Priorité</InputLabel>
              <Select
                value={newReclamation.priority}
                label="Priorité"
                onChange={(e) =>
                  setNewReclamation({
                    ...newReclamation,
                    priority: Number(e.target.value) as ReclamationPriority,
                  })
                }
              >
                {RECLAMATION_PRIORITIES.map((p) => (
                  <MenuItem key={p.numValue} value={p.numValue}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Annuler</Button>
          <Button
            variant="contained"
            onClick={handleCreateReclamation}
            disabled={createMutation.isPending}
          >
            Créer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onClose={() => setDetailDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Réclamation #{selectedReclamation?.id}</DialogTitle>
        <DialogContent>
          {selectedReclamation && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    Titre
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedReclamation.title || 'Sans titre'}
                  </Typography>
                </CardContent>
              </Card>

              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    Description du problème
                  </Typography>
                  <Typography variant="body1">{selectedReclamation.description}</Typography>
                </CardContent>
              </Card>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Card variant="outlined" sx={{ flex: 1 }}>
                  <CardContent>
                    <Typography variant="subtitle2" color="text.secondary">
                      Priorité
                    </Typography>
                    <StatusChip type="priority" value={selectedReclamation.priority} />
                  </CardContent>
                </Card>
                <Card variant="outlined" sx={{ flex: 1 }}>
                  <CardContent>
                    <Typography variant="subtitle2" color="text.secondary">
                      Statut
                    </Typography>
                    <StatusChip type="reclamation" value={selectedReclamation.status} />
                  </CardContent>
                </Card>
              </Box>

              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    Date de création
                  </Typography>
                  <Typography variant="body1">
                    {formatDate(selectedReclamation.createdAt)}
                  </Typography>
                </CardContent>
              </Card>

              {selectedReclamation.responseNote && (
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2" color="text.secondary">
                      Réponse du SAV
                    </Typography>
                    <Typography variant="body1">{selectedReclamation.responseNote}</Typography>
                  </CardContent>
                </Card>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Fermer</Button>
        </DialogActions>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Modifier le statut</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2, mt: 1 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Box sx={{ mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Nouveau statut</InputLabel>
              <Select
                value={newStatus}
                label="Nouveau statut"
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {RECLAMATION_STATUSES.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)}>Annuler</Button>
          <Button
            variant="contained"
            onClick={handleUpdateStatus}
            disabled={updateStatusMutation.isPending}
          >
            Mettre à jour
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
