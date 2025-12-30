import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  LinearProgress,
} from '@mui/material'
import Grid from '@mui/material/Grid'
import {
  Search,
  Inventory,
  CheckCircle,
  Warning,
  CalendarMonth,
  QrCode,
  Info,
  ReportProblem,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { getMyClientProfile } from '../api/clients'
import { getMyClientArticles, type ClientArticle } from '../api/clientArticles'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { EmptyState } from '../components/EmptyState'
import { getCategoryLabel } from '../api/articles'

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function getDaysRemaining(warrantyEndDate: string): number {
  const end = new Date(warrantyEndDate)
  const now = new Date()
  const diff = end.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

function getWarrantyProgress(purchaseDate: string, warrantyEndDate: string): number {
  const start = new Date(purchaseDate).getTime()
  const end = new Date(warrantyEndDate).getTime()
  const now = new Date().getTime()
  
  if (now >= end) return 100
  if (now <= start) return 0
  
  return Math.round(((now - start) / (end - start)) * 100)
}

export function MyArticlesPage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedArticle, setSelectedArticle] = useState<ClientArticle | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // Get client profile first
  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ['my-profile'],
    queryFn: getMyClientProfile,
  })

  // Get client articles using the dedicated my-articles endpoint
  const { data: clientArticles = [], isLoading: loadingArticles } = useQuery({
    queryKey: ['my-articles'],
    queryFn: () => getMyClientArticles(),
  })

  const filteredArticles = clientArticles.filter((ca) => {
    if (!searchQuery) return true
    const search = searchQuery.toLowerCase()
    return (
      ca.article?.name.toLowerCase().includes(search) ||
      ca.serialNumber.toLowerCase().includes(search) ||
      ca.article?.reference?.toLowerCase().includes(search)
    )
  })

  const handleViewDetails = (article: ClientArticle) => {
    setSelectedArticle(article)
    setDetailOpen(true)
  }

  const handleCreateReclamation = (clientArticle: ClientArticle) => {
    // Navigate to reclamations with pre-selected article
    navigate('/reclamations', { state: { articleId: clientArticle.articleId, clientArticleId: clientArticle.id } })
  }

  if (loadingProfile || loadingArticles) return <LoadingSpinner />

  if (!profile) {
    return (
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>Mes Articles</Typography>
        <Alert severity="warning">
          Veuillez compléter votre profil client pour voir vos articles enregistrés.
        </Alert>
      </Box>
    )
  }

  const underWarrantyCount = clientArticles.filter(ca => ca.isUnderWarranty).length
  const expiredWarrantyCount = clientArticles.length - underWarrantyCount

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>Mes Articles</Typography>
          <Typography variant="body2" color="text.secondary">
            Gérez vos produits enregistrés et suivez leur garantie
          </Typography>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Inventory />
                <Typography variant="h4" fontWeight={700}>{clientArticles.length}</Typography>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>Articles enregistrés</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircle />
                <Typography variant="h4" fontWeight={700}>{underWarrantyCount}</Typography>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>Sous garantie</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning />
                <Typography variant="h4" fontWeight={700}>{expiredWarrantyCount}</Typography>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>Garantie expirée</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          placeholder="Rechercher par nom, référence, numéro de série..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          fullWidth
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
      </Paper>

      {/* Articles Grid */}
      {filteredArticles.length > 0 ? (
        <Grid container spacing={2}>
          {filteredArticles.map((clientArticle) => {
            const daysRemaining = getDaysRemaining(clientArticle.warrantyEndDate)
            const warrantyProgress = getWarrantyProgress(clientArticle.purchaseDate, clientArticle.warrantyEndDate)
            const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 30

            return (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={clientArticle.id}>
                <Card 
                  sx={{ 
                    height: '100%',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4,
                    },
                  }}
                >
                  <CardContent>
                    {/* Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h6" fontWeight={600}>
                          {clientArticle.article?.name || 'Article inconnu'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {clientArticle.article?.reference}
                        </Typography>
                      </Box>
                      <Chip
                        icon={clientArticle.isUnderWarranty ? <CheckCircle /> : <Warning />}
                        label={clientArticle.isUnderWarranty ? 'Sous garantie' : 'Hors garantie'}
                        color={clientArticle.isUnderWarranty ? 'success' : 'error'}
                        size="small"
                      />
                    </Box>

                    {/* Category */}
                    {clientArticle.article?.category && (
                      <Chip
                        label={getCategoryLabel(clientArticle.article.category)}
                        size="small"
                        variant="outlined"
                        sx={{ mb: 2 }}
                      />
                    )}

                    {/* Serial Number */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <QrCode fontSize="small" color="action" />
                      <Typography variant="body2" fontFamily="monospace">
                        {clientArticle.serialNumber}
                      </Typography>
                    </Box>

                    {/* Purchase Date */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <CalendarMonth fontSize="small" color="action" />
                      <Typography variant="body2">
                        Acheté le {formatDate(clientArticle.purchaseDate)}
                      </Typography>
                    </Box>

                    {/* Warranty Progress */}
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          Garantie
                        </Typography>
                        <Typography variant="caption" color={isExpiringSoon ? 'warning.main' : 'text.secondary'}>
                          {clientArticle.isUnderWarranty 
                            ? `${daysRemaining} jours restants`
                            : 'Expirée'
                          }
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={warrantyProgress}
                        color={clientArticle.isUnderWarranty ? (isExpiringSoon ? 'warning' : 'success') : 'error'}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                        Expire le {formatDate(clientArticle.warrantyEndDate)}
                      </Typography>
                    </Box>

                    {/* Expiring Soon Warning */}
                    {isExpiringSoon && (
                      <Alert severity="warning" sx={{ mb: 2, py: 0 }}>
                        <Typography variant="caption">
                          Garantie expire bientôt !
                        </Typography>
                      </Alert>
                    )}

                    {/* Actions */}
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="Voir détails">
                        <IconButton size="small" onClick={() => handleViewDetails(clientArticle)}>
                          <Info />
                        </IconButton>
                      </Tooltip>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ReportProblem />}
                        onClick={() => handleCreateReclamation(clientArticle)}
                        sx={{ ml: 'auto' }}
                      >
                        Signaler un problème
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      ) : (
        <Paper sx={{ p: 4 }}>
          <EmptyState
            icon={<Inventory sx={{ fontSize: 64 }} />}
            title={searchQuery ? "Aucun résultat" : "Aucun article enregistré"}
            description={searchQuery 
              ? "Essayez de modifier vos critères de recherche" 
              : "Vos articles enregistrés apparaîtront ici. Contactez votre revendeur pour enregistrer vos produits."
            }
          />
        </Paper>
      )}

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Inventory color="primary" />
            Détails de l'article
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedArticle && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="h6" gutterBottom>
                {selectedArticle.article?.name}
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Référence</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {selectedArticle.article?.reference}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Catégorie</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {selectedArticle.article?.category ? getCategoryLabel(selectedArticle.article.category) : '-'}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Numéro de série</Typography>
                  <Typography variant="body2" fontWeight={500} fontFamily="monospace">
                    {selectedArticle.serialNumber}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Prix</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {selectedArticle.article?.price?.toFixed(2)} €
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Date d'achat</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {formatDate(selectedArticle.purchaseDate)}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Fin de garantie</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {formatDate(selectedArticle.warrantyEndDate)}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">Statut garantie</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      icon={selectedArticle.isUnderWarranty ? <CheckCircle /> : <Warning />}
                      label={selectedArticle.isUnderWarranty 
                        ? `Sous garantie (${getDaysRemaining(selectedArticle.warrantyEndDate)} jours restants)`
                        : 'Garantie expirée'
                      }
                      color={selectedArticle.isUnderWarranty ? 'success' : 'error'}
                    />
                  </Box>
                </Grid>
                {selectedArticle.notes && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">Notes</Typography>
                    <Typography variant="body2">
                      {selectedArticle.notes}
                    </Typography>
                  </Grid>
                )}
                {selectedArticle.article?.description && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">Description du produit</Typography>
                    <Typography variant="body2">
                      {selectedArticle.article.description}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Fermer</Button>
          <Button
            variant="contained"
            color="warning"
            startIcon={<ReportProblem />}
            onClick={() => {
              setDetailOpen(false)
              if (selectedArticle) handleCreateReclamation(selectedArticle)
            }}
          >
            Signaler un problème
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default MyArticlesPage
