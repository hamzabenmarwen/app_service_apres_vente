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
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Tooltip,
  Alert,
  InputAdornment,
} from '@mui/material'
import { Add, Edit, Delete, Visibility, VisibilityOff, Search, Inventory } from '@mui/icons-material'
import {
  getArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  ARTICLE_CATEGORIES,
  ArticleCategory,
  getCategoryLabel,
  getCategoryFromString,
  type Article,
  type UpdateArticleDto,
} from '../api/articles'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { PaginatedTable, usePagination } from '../components/PaginatedTable'
import { ExportMenu } from '../components/ExportMenu'
import { formatCurrencyForExport } from '../utils/exportUtils'
import { useAuth } from '../auth/AuthContext'

interface ArticleFormData {
  name: string
  reference: string
  description: string
  category: ArticleCategory
  price: number
  warrantyMonths: number
  isActive: boolean
}

const initialFormData: ArticleFormData = {
  name: '',
  reference: '',
  description: '',
  category: ArticleCategory.Accessoires,
  price: 0,
  warrantyMonths: 12,
  isActive: true,
}

export function ArticlesPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ResponsableSAV'
  const queryClient = useQueryClient()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingArticle, setEditingArticle] = useState<Article | null>(null)
  const [formData, setFormData] = useState<ArticleFormData>(initialFormData)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [articleToDelete, setArticleToDelete] = useState<Article | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<ArticleCategory | ''>('')

  const { data: articles, isLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: () => getArticles(),
  })

  // Filter articles based on search and category
  const filteredArticles = useMemo(() => {
    if (!articles) return []
    return articles.filter((article) => {
      const matchesSearch = 
        article.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = categoryFilter === '' || article.category === categoryFilter
      return matchesSearch && matchesCategory
    })
  }, [articles, searchQuery, categoryFilter])

  // Pagination
  const {
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    paginatedItems,
    totalPages,
  } = usePagination<Article>({
    items: filteredArticles,
    initialRowsPerPage: 10,
  })

  const createMutation = useMutation({
    mutationFn: createArticle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] })
      handleCloseDialog()
    },
    onError: (err: Error) => setError(err.message),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateArticleDto }) =>
      updateArticle(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] })
      handleCloseDialog()
    },
    onError: (err: Error) => setError(err.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteArticle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] })
      setDeleteDialogOpen(false)
      setArticleToDelete(null)
    },
    onError: (err: Error) => setError(err.message),
  })

  const handleOpenCreate = () => {
    setEditingArticle(null)
    setFormData(initialFormData)
    setError(null)
    setDialogOpen(true)
  }

  const handleOpenEdit = (article: Article) => {
    setEditingArticle(article)
    setFormData({
      name: article.name,
      reference: article.reference,
      description: article.description,
      category: getCategoryFromString(article.category),
      price: article.price,
      warrantyMonths: article.warrantyMonths,
      isActive: article.isActive,
    })
    setError(null)
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditingArticle(null)
    setFormData(initialFormData)
    setError(null)
  }

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      setError('Le nom est requis')
      return
    }
    if (!formData.reference.trim() && !editingArticle) {
      setError('La référence est requise')
      return
    }

    if (editingArticle) {
      updateMutation.mutate({ id: editingArticle.id, data: {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        price: formData.price,
        warrantyMonths: formData.warrantyMonths,
        isActive: formData.isActive,
      }})
    } else {
      createMutation.mutate({
        name: formData.name,
        reference: formData.reference,
        description: formData.description,
        category: formData.category,
        price: formData.price,
        warrantyMonths: formData.warrantyMonths,
      })
    }
  }

  const handleOpenDelete = (article: Article) => {
    setArticleToDelete(article)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = () => {
    if (articleToDelete) {
      deleteMutation.mutate(articleToDelete.id)
    }
  }

  if (isLoading) return <LoadingSpinner />

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>Articles</Typography>
          <Typography variant="body2" color="text.secondary">
            Gérez le catalogue des articles SAV
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <ExportMenu
            options={{
              baseFilename: 'articles',
              title: 'Catalogue des Articles',
              columns: [
                { header: 'Référence', key: 'reference', width: 15 },
                { header: 'Nom', key: 'name', width: 25 },
                { header: 'Catégorie', key: 'categoryLabel', width: 15 },
                { header: 'Prix', key: 'price', width: 12 },
                { header: 'Garantie', key: 'warranty', width: 12 },
                { header: 'Statut', key: 'status', width: 10 },
              ],
              data: filteredArticles.map(article => ({
                reference: article.reference,
                name: article.name,
                categoryLabel: getCategoryLabel(article.category),
                price: formatCurrencyForExport(article.price),
                warranty: `${article.warrantyMonths} mois`,
                status: article.isActive ? 'Actif' : 'Inactif',
              })),
            }}
            disabled={isLoading}
          />
          {isAdmin && (
            <Button variant="contained" startIcon={<Add />} onClick={handleOpenCreate}>
              Nouvel Article
            </Button>
          )}
        </Box>
      </Box>

      {/* Search and Filter */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Rechercher par nom, référence..."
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
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Catégorie</InputLabel>
            <Select
              value={categoryFilter}
              label="Catégorie"
              onChange={(e) => setCategoryFilter(e.target.value as ArticleCategory | '')}
            >
              <MenuItem value="">Toutes les catégories</MenuItem>
              {ARTICLE_CATEGORIES.map((cat) => (
                <MenuItem key={cat.value} value={cat.value}>{cat.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Référence</TableCell>
              <TableCell>Nom</TableCell>
              <TableCell>Catégorie</TableCell>
              <TableCell>Prix</TableCell>
              <TableCell>Garantie</TableCell>
              <TableCell>Statut</TableCell>
              {isAdmin && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedItems.length > 0 ? (
              paginatedItems.map((article) => (
                <TableRow key={article.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace">
                      {article.reference}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body1" fontWeight="medium">
                      {article.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 300 }}>
                      {article.description}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={getCategoryLabel(article.category)} 
                      size="small" 
                      color="primary"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{article.price.toFixed(2)} €</TableCell>
                  <TableCell>{article.warrantyMonths} mois</TableCell>
                  <TableCell>
                    <Chip
                      icon={article.isActive ? <Visibility /> : <VisibilityOff />}
                      label={article.isActive ? 'Actif' : 'Inactif'}
                      color={article.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  {isAdmin && (
                    <TableCell align="right">
                      <Tooltip title="Modifier">
                        <IconButton size="small" onClick={() => handleOpenEdit(article)}>
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleOpenDelete(article)}
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={isAdmin ? 7 : 6}>
                  <EmptyState
                    icon={<Inventory sx={{ fontSize: 48 }} />}
                    title={searchQuery || categoryFilter ? "Aucun résultat" : "Aucun article"}
                    description={searchQuery || categoryFilter 
                      ? "Essayez de modifier vos critères de recherche" 
                      : "Commencez par ajouter des articles au catalogue"
                    }
                    action={isAdmin && !searchQuery && !categoryFilter ? (
                      <Button variant="contained" startIcon={<Add />} onClick={handleOpenCreate}>
                        Ajouter un article
                      </Button>
                    ) : undefined}
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {filteredArticles.length > 0 && (
          <PaginatedTable
            page={page}
            totalPages={totalPages}
            totalItems={filteredArticles.length}
            rowsPerPage={rowsPerPage}
            onPageChange={setPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        )}
      </TableContainer>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingArticle ? 'Modifier l\'article' : 'Nouvel article'}</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Nom"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Référence"
              value={formData.reference}
              onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
              fullWidth
              required
              disabled={!!editingArticle}
              helperText={editingArticle ? "La référence ne peut pas être modifiée" : ""}
            />
            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={3}
            />
            <FormControl fullWidth>
              <InputLabel>Catégorie</InputLabel>
              <Select
                value={formData.category}
                label="Catégorie"
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value as ArticleCategory })
                }
              >
                {ARTICLE_CATEGORIES.map((cat) => (
                  <MenuItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Prix (€)"
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
            />
            <TextField
              label="Durée de garantie (mois)"
              type="number"
              value={formData.warrantyMonths}
              onChange={(e) =>
                setFormData({ ...formData, warrantyMonths: parseInt(e.target.value) || 0 })
              }
              fullWidth
              slotProps={{ htmlInput: { min: 0, max: 120 } }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                />
              }
              label="Article actif"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annuler</Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {editingArticle ? 'Modifier' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Supprimer l'article"
        message={`Êtes-vous sûr de vouloir supprimer l'article "${articleToDelete?.name}" ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false)
          setArticleToDelete(null)
        }}
        loading={deleteMutation.isPending}
      />
    </Box>
  )
}
