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
  Card,
  CardContent,
  Tabs,
  Tab,
  Grid,
  Chip,
  Divider,
  InputAdornment,
} from '@mui/material'
import { Add, Visibility, CheckCircle, Cancel, Build, Schedule, Delete, Search } from '@mui/icons-material'
import {
  getInterventions,
  createIntervention,
  completeIntervention,
  cancelIntervention,
  InterventionStatus,
  type Intervention,
} from '../api/interventions'
import { getReclamations, ReclamationStatus } from '../api/reclamations'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { StatusChip } from '../components/StatusChip'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { PaginatedTable, usePagination } from '../components/PaginatedTable'
import { ExportMenu } from '../components/ExportMenu'
import { formatDateForExport, formatCurrencyForExport } from '../utils/exportUtils'
import { useAuth } from '../auth/AuthContext'

const INTERVENTION_STATUSES = [
  { value: InterventionStatus.Programmee, label: 'Programmée' },
  { value: InterventionStatus.EnCours, label: 'En cours' },
  { value: InterventionStatus.Terminee, label: 'Terminée' },
  { value: InterventionStatus.Annulee, label: 'Annulée' },
]

export function InterventionsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ResponsableSAV'
  const queryClient = useQueryClient()

  const [activeTab, setActiveTab] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [warrantyFilter, setWarrantyFilter] = useState<'all' | 'warranty' | 'noWarranty'>('all')
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [selectedIntervention, setSelectedIntervention] = useState<Intervention | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [newIntervention, setNewIntervention] = useState({
    reclamationId: 0,
    technicianId: 0,
    clientArticleId: 0,
    clientId: 0,
    scheduledDate: '',
    description: '',
    isUnderWarranty: false,
  })

  const [completeData, setCompleteData] = useState({
    technicianNotes: '',
    laborCost: 0,
    parts: [] as { partName: string; partReference: string; quantity: number; unitPrice: number }[],
  })

  const [newPart, setNewPart] = useState({
    partName: '',
    partReference: '',
    quantity: 1,
    unitPrice: 0,
  })

  const { data: interventions, isLoading } = useQuery({
    queryKey: ['interventions'],
    queryFn: () => getInterventions(),
  })

  const { data: reclamations } = useQuery({
    queryKey: ['reclamations', 'pending'],
    queryFn: () => getReclamations({ status: ReclamationStatus.EnCours }),
    enabled: isAdmin,
  })

  const createMutation = useMutation({
    mutationFn: createIntervention,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interventions'] })
      queryClient.invalidateQueries({ queryKey: ['reclamations'] })
      setCreateDialogOpen(false)
      setNewIntervention({ 
        reclamationId: 0, 
        technicianId: user?.id || 0,
        clientArticleId: 0,
        clientId: 0,
        scheduledDate: '', 
        description: '',
        isUnderWarranty: false,
      })
    },
    onError: (err: Error) => setError(err.message),
  })

  const completeMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: typeof completeData }) =>
      completeIntervention(id, {
        technicianNotes: data.technicianNotes,
        laborCost: data.laborCost,
        parts: data.parts,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interventions'] })
      setCompleteDialogOpen(false)
      setSelectedIntervention(null)
      setCompleteData({ technicianNotes: '', laborCost: 0, parts: [] })
    },
    onError: (err: Error) => setError(err.message),
  })

  const cancelMutation = useMutation({
    mutationFn: cancelIntervention,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interventions'] })
      queryClient.invalidateQueries({ queryKey: ['reclamations'] })
      setCancelDialogOpen(false)
      setSelectedIntervention(null)
    },
    onError: (err: Error) => setError(err.message),
  })

  const handleViewDetails = (intervention: Intervention) => {
    setSelectedIntervention(intervention)
    setDetailDialogOpen(true)
  }

  const handleOpenComplete = (intervention: Intervention) => {
    setSelectedIntervention(intervention)
    setCompleteData({ technicianNotes: '', laborCost: 0, parts: [] })
    setNewPart({ partName: '', partReference: '', quantity: 1, unitPrice: 0 })
    setCompleteDialogOpen(true)
  }

  const handleOpenCancel = (intervention: Intervention) => {
    setSelectedIntervention(intervention)
    setCancelDialogOpen(true)
  }

  const handleCreateIntervention = () => {
    if (!newIntervention.reclamationId) {
      setError('Veuillez sélectionner une réclamation')
      return
    }
    if (!newIntervention.scheduledDate) {
      setError('Veuillez sélectionner une date')
      return
    }
    if (!newIntervention.description.trim()) {
      setError('Veuillez saisir une description')
      return
    }
    
    // Get the selected reclamation to extract clientId and clientArticleId
    const selectedReclamation = reclamations?.find(r => r.id === newIntervention.reclamationId)
    
    // Use current user as technician
    // Use client.userId (from Users table) instead of clientId (from Clients table)
    createMutation.mutate({
      ...newIntervention,
      technicianId: user?.id || 0,
      clientArticleId: selectedReclamation?.clientArticleId || newIntervention.reclamationId,
      clientId: selectedReclamation?.client?.userId || 0,
      isUnderWarranty: selectedReclamation?.isUnderWarranty ?? false,
    })
  }

  const handleAddPart = () => {
    if (newPart.partName && newPart.partReference && newPart.quantity > 0 && newPart.unitPrice > 0) {
      setCompleteData({
        ...completeData,
        parts: [...completeData.parts, { ...newPart }]
      })
      setNewPart({ partName: '', partReference: '', quantity: 1, unitPrice: 0 })
    }
  }

  const handleRemovePart = (index: number) => {
    setCompleteData({
      ...completeData,
      parts: completeData.parts.filter((_, i) => i !== index)
    })
  }

  const calculatePartsCost = () => {
    return completeData.parts.reduce((sum, p) => sum + (p.quantity * p.unitPrice), 0)
  }

  const handleCompleteIntervention = () => {
    if (selectedIntervention) {
      completeMutation.mutate({ id: selectedIntervention.id, data: completeData })
    }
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

  const filteredInterventions = useMemo(() => {
    let result = interventions || []
    
    // Tab filter
    if (activeTab === 1) result = result.filter(i => i.status === InterventionStatus.Programmee)
    else if (activeTab === 2) result = result.filter(i => i.status === InterventionStatus.EnCours)
    else if (activeTab === 3) result = result.filter(i => i.status === InterventionStatus.Terminee)
    
    // Warranty filter
    if (warrantyFilter === 'warranty') {
      result = result.filter(i => i.isUnderWarranty)
    } else if (warrantyFilter === 'noWarranty') {
      result = result.filter(i => !i.isUnderWarranty)
    }
    
    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(i =>
        i.id.toString().includes(query) ||
        i.reclamationId.toString().includes(query) ||
        i.description?.toLowerCase().includes(query)
      )
    }
    
    return result
  }, [interventions, activeTab, searchQuery, warrantyFilter])

  const { page, setPage, rowsPerPage, setRowsPerPage, paginatedItems, totalPages } = usePagination<Intervention>({
    items: filteredInterventions,
    initialRowsPerPage: 10,
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>Interventions</Typography>
          <Typography variant="body2" color="text.secondary">
            Planifiez et suivez les interventions techniques
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <ExportMenu
            options={{
              baseFilename: 'interventions',
              title: 'Liste des Interventions',
              columns: [
                { header: 'ID', key: 'id', width: 8 },
                { header: 'Réclamation', key: 'reclamationId', width: 12 },
                { header: 'Description', key: 'description', width: 35 },
                { header: 'Statut', key: 'statusLabel', width: 12 },
                { header: 'Garantie', key: 'warrantyLabel', width: 12 },
                { header: 'Coût Total', key: 'totalCost', width: 12 },
                { header: 'Date programmée', key: 'scheduledDate', width: 15 },
              ],
              data: filteredInterventions.map(i => ({
                id: i.id,
                reclamationId: i.reclamationId,
                description: i.description || 'N/A',
                statusLabel: INTERVENTION_STATUSES.find(s => s.value === i.status)?.label || i.status,
                warrantyLabel: i.isUnderWarranty ? 'Sous garantie' : 'Hors garantie',
                totalCost: i.totalCost ? formatCurrencyForExport(i.totalCost) : 'N/A',
                scheduledDate: formatDateForExport(i.scheduledDate),
              })),
            }}
            disabled={isLoading}
          />
          {isAdmin && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                setError(null)
                setCreateDialogOpen(true)
              }}
            >
              Programmer une intervention
            </Button>
          )}
        </Box>
      </Box>

      {/* Search and Filter */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Rechercher par ID, réclamation..."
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
            <InputLabel>Garantie</InputLabel>
            <Select
              value={warrantyFilter}
              label="Garantie"
              onChange={(e) => setWarrantyFilter(e.target.value as typeof warrantyFilter)}
            >
              <MenuItem value="all">Tous</MenuItem>
              <MenuItem value="warranty">Sous garantie</MenuItem>
              <MenuItem value="noWarranty">Hors garantie</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <Paper sx={{ mb: 2 }}>
        <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
          <Tab label={`Toutes (${interventions?.length || 0})`} />
          <Tab
            label={`Programmées (${interventions?.filter((i) => i.status === InterventionStatus.Programmee).length || 0})`}
          />
          <Tab
            label={`En cours (${interventions?.filter((i) => i.status === InterventionStatus.EnCours).length || 0})`}
          />
          <Tab
            label={`Terminées (${interventions?.filter((i) => i.status === InterventionStatus.Terminee).length || 0})`}
          />
        </Tabs>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Réclamation</TableCell>
              <TableCell>Date prévue</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Garantie</TableCell>
              <TableCell>Coût total</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedItems.length > 0 ? (
              paginatedItems.map((intervention) => (
                <TableRow key={intervention.id} hover>
                  <TableCell>
                    <Typography variant="body2">Réclamation #{intervention.reclamationId}</Typography>
                  </TableCell>
                  <TableCell>{formatDate(intervention.scheduledDate)}</TableCell>
                  <TableCell>
                    <StatusChip type="intervention" value={intervention.status} />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={intervention.isUnderWarranty ? 'Sous garantie' : 'Hors garantie'}
                      color={intervention.isUnderWarranty ? 'success' : 'warning'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {intervention.totalCost != null ? `${intervention.totalCost.toFixed(2)} €` : '-'}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Voir détails">
                      <IconButton size="small" onClick={() => handleViewDetails(intervention)}>
                        <Visibility />
                      </IconButton>
                    </Tooltip>
                    {isAdmin && intervention.status === InterventionStatus.Programmee && (
                      <>
                        <Tooltip title="Terminer">
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => handleOpenComplete(intervention)}
                          >
                            <CheckCircle />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Annuler">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenCancel(intervention)}
                          >
                            <Cancel />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState
                    icon={<Build sx={{ fontSize: 48 }} />}
                    title={searchQuery || warrantyFilter !== 'all' ? "Aucun résultat" : "Aucune intervention"}
                    description={searchQuery || warrantyFilter !== 'all'
                      ? "Essayez de modifier vos critères de recherche"
                      : "Aucune intervention n'a encore été programmée"
                    }
                    action={isAdmin && !searchQuery && warrantyFilter === 'all' ? (
                      <Button variant="contained" startIcon={<Add />} onClick={() => setCreateDialogOpen(true)}>
                        Programmer une intervention
                      </Button>
                    ) : undefined}
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {filteredInterventions.length > 0 && (
          <PaginatedTable
            page={page}
            totalPages={totalPages}
            totalItems={filteredInterventions.length}
            rowsPerPage={rowsPerPage}
            onPageChange={setPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        )}
      </TableContainer>

      {/* Create Intervention Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Programmer une intervention</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl fullWidth required>
              <InputLabel>Réclamation</InputLabel>
              <Select
                value={newIntervention.reclamationId || ''}
                label="Réclamation"
                onChange={(e) => {
                  const recId = e.target.value as number
                  const rec = reclamations?.find(r => r.id === recId)
                  setNewIntervention({ 
                    ...newIntervention, 
                    reclamationId: recId,
                    clientArticleId: rec?.clientArticleId || 0,
                    isUnderWarranty: rec?.isUnderWarranty || false
                  })
                }}
              >
                {reclamations?.filter(rec => rec.status === 'EnAttente' || rec.status === 'EnCours')
                  .map((rec) => (
                  <MenuItem key={rec.id} value={rec.id}>
                    #{rec.id} - {rec.description.substring(0, 50)}...
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            {newIntervention.reclamationId > 0 && (
              <Alert severity={newIntervention.isUnderWarranty ? 'success' : 'warning'}>
                {newIntervention.isUnderWarranty 
                  ? 'Article sous garantie - Intervention gratuite'
                  : 'Hors garantie - Facturation applicable'}
              </Alert>
            )}

            <TextField
              label="Date et heure prévues"
              type="datetime-local"
              value={newIntervention.scheduledDate}
              onChange={(e) =>
                setNewIntervention({ ...newIntervention, scheduledDate: e.target.value })
              }
              fullWidth
              required
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Description de l'intervention"
              value={newIntervention.description}
              onChange={(e) =>
                setNewIntervention({ ...newIntervention, description: e.target.value })
              }
              fullWidth
              required
              multiline
              rows={3}
              placeholder="Décrivez les travaux à effectuer..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Annuler</Button>
          <Button
            variant="contained"
            onClick={handleCreateIntervention}
            disabled={createMutation.isPending}
          >
            Programmer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onClose={() => setDetailDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Build />
          Intervention #{selectedIntervention?.id}
        </DialogTitle>
        <DialogContent>
          {selectedIntervention && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle2" color="text.secondary">
                        Date prévue
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Schedule fontSize="small" />
                        <Typography>{formatDate(selectedIntervention.scheduledDate)}</Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle2" color="text.secondary">
                        Statut
                      </Typography>
                      <StatusChip type="intervention" value={selectedIntervention.status} />
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Garantie
                  </Typography>
                  <Chip
                    label={
                      selectedIntervention.isUnderWarranty
                        ? 'Article sous garantie - Intervention gratuite'
                        : 'Hors garantie - Facturation applicable'
                    }
                    color={selectedIntervention.isUnderWarranty ? 'success' : 'warning'}
                  />
                </CardContent>
              </Card>

              {selectedIntervention.technicianNotes && (
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2" color="text.secondary">
                      Notes technicien
                    </Typography>
                    <Typography>{selectedIntervention.technicianNotes}</Typography>
                  </CardContent>
                </Card>
              )}

              {selectedIntervention.status === InterventionStatus.Terminee && (
                <>
                  <Divider />
                  <Typography variant="h6">Rapport d'intervention</Typography>

                  {selectedIntervention.parts && selectedIntervention.parts.length > 0 && (
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Pièces utilisées
                        </Typography>
                        <TableContainer>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Pièce</TableCell>
                                <TableCell>Référence</TableCell>
                                <TableCell align="right">Qté</TableCell>
                                <TableCell align="right">Prix unit.</TableCell>
                                <TableCell align="right">Total</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {selectedIntervention.parts.map((part) => (
                                <TableRow key={part.id}>
                                  <TableCell>{part.partName}</TableCell>
                                  <TableCell>{part.partReference}</TableCell>
                                  <TableCell align="right">{part.quantity}</TableCell>
                                  <TableCell align="right">{part.unitPrice.toFixed(2)} €</TableCell>
                                  <TableCell align="right">{part.totalPrice.toFixed(2)} €</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </CardContent>
                    </Card>
                  )}

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 6, md: 4 }}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="subtitle2" color="text.secondary">
                            Coût main d'œuvre
                          </Typography>
                          <Typography variant="h6">
                            {selectedIntervention.laborCost?.toFixed(2) || '0.00'} €
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid size={{ xs: 6, md: 4 }}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="subtitle2" color="text.secondary">
                            Coût pièces
                          </Typography>
                          <Typography variant="h6">
                            {selectedIntervention.partsCost?.toFixed(2) || '0.00'} €
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                      <Card variant="outlined" sx={{ bgcolor: 'primary.main', color: 'white' }}>
                        <CardContent>
                          <Typography variant="subtitle2" sx={{ opacity: 0.8 }}>
                            Coût total
                          </Typography>
                          <Typography variant="h6">
                            {selectedIntervention.totalCost?.toFixed(2) || '0.00'} €
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Fermer</Button>
        </DialogActions>
      </Dialog>

      {/* Complete Intervention Dialog */}
      <Dialog open={completeDialogOpen} onClose={() => setCompleteDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Terminer l'intervention</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Notes du technicien"
              value={completeData.technicianNotes}
              onChange={(e) => setCompleteData({ ...completeData, technicianNotes: e.target.value })}
              fullWidth
              multiline
              rows={3}
              placeholder="Décrivez les travaux effectués..."
            />
            
            <TextField
              label="Coût main d'œuvre (€)"
              type="number"
              value={completeData.laborCost}
              onChange={(e) =>
                setCompleteData({ ...completeData, laborCost: parseFloat(e.target.value) || 0 })
              }
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
            />

            <Divider />
            <Typography variant="subtitle1">Pièces utilisées</Typography>
            
            <Grid container spacing={1} alignItems="flex-end">
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  label="Nom de la pièce"
                  value={newPart.partName}
                  onChange={(e) => setNewPart({ ...newPart, partName: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  label="Référence"
                  value={newPart.partReference}
                  onChange={(e) => setNewPart({ ...newPart, partReference: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <TextField
                  label="Quantité"
                  type="number"
                  value={newPart.quantity}
                  onChange={(e) => setNewPart({ ...newPart, quantity: parseInt(e.target.value) || 1 })}
                  fullWidth
                  size="small"
                  slotProps={{ htmlInput: { min: 1 } }}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <TextField
                  label="Prix unit. (€)"
                  type="number"
                  value={newPart.unitPrice}
                  onChange={(e) => setNewPart({ ...newPart, unitPrice: parseFloat(e.target.value) || 0 })}
                  fullWidth
                  size="small"
                  slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 2 }}>
                <Button 
                  variant="outlined" 
                  onClick={handleAddPart}
                  disabled={!newPart.partName || !newPart.partReference}
                  fullWidth
                >
                  Ajouter
                </Button>
              </Grid>
            </Grid>

            {completeData.parts.length > 0 && (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Pièce</TableCell>
                      <TableCell>Référence</TableCell>
                      <TableCell align="right">Qté</TableCell>
                      <TableCell align="right">Prix unit.</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {completeData.parts.map((part, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{part.partName}</TableCell>
                        <TableCell>{part.partReference}</TableCell>
                        <TableCell align="right">{part.quantity}</TableCell>
                        <TableCell align="right">{part.unitPrice.toFixed(2)} €</TableCell>
                        <TableCell align="right">{(part.quantity * part.unitPrice).toFixed(2)} €</TableCell>
                        <TableCell align="center">
                          <IconButton size="small" color="error" onClick={() => handleRemovePart(idx)}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <Divider />
            <Grid container spacing={2}>
              <Grid size={{ xs: 4 }}>
                <Typography variant="body2" color="text.secondary">Main d'œuvre</Typography>
                <Typography variant="h6">{completeData.laborCost.toFixed(2)} €</Typography>
              </Grid>
              <Grid size={{ xs: 4 }}>
                <Typography variant="body2" color="text.secondary">Pièces</Typography>
                <Typography variant="h6">{calculatePartsCost().toFixed(2)} €</Typography>
              </Grid>
              <Grid size={{ xs: 4 }}>
                <Typography variant="body2" color="text.secondary">Total</Typography>
                <Typography variant="h6" color="primary">
                  {(completeData.laborCost + calculatePartsCost()).toFixed(2)} €
                </Typography>
              </Grid>
            </Grid>

            {selectedIntervention?.isUnderWarranty && (
              <Alert severity="success">
                Article sous garantie - Cette intervention ne sera pas facturée au client
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompleteDialogOpen(false)}>Annuler</Button>
          <Button
            variant="contained"
            color="success"
            onClick={handleCompleteIntervention}
            disabled={completeMutation.isPending}
          >
            Terminer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={cancelDialogOpen}
        title="Annuler l'intervention"
        message={`Êtes-vous sûr de vouloir annuler l'intervention #${selectedIntervention?.id} ?`}
        onConfirm={() => selectedIntervention && cancelMutation.mutate(selectedIntervention.id)}
        onCancel={() => {
          setCancelDialogOpen(false)
          setSelectedIntervention(null)
        }}
        loading={cancelMutation.isPending}
        confirmColor="error"
      />
    </Box>
  )
}
