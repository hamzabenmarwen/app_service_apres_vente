import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  Grid,
  Card,
  CardContent,
  Divider,
  Avatar,
  Chip,
} from '@mui/material'
import { 
  LocationOn, 
  Save, 
  Edit, 
  Email, 
  Badge,
  ReportProblem,
  CheckCircle 
} from '@mui/icons-material'
import { useAuth } from '../auth/AuthContext'
import { getMyClientProfile, updateClient, createClientProfile } from '../api/clients'
import { LoadingSpinner } from '../components/LoadingSpinner'

export function ProfilePage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    address: '',
    city: '',
    postalCode: '',
  })

  const { data: profile, isLoading, error: profileError } = useQuery({
    queryKey: ['myProfile'],
    queryFn: getMyClientProfile,
    retry: false,
  })

  const createMutation = useMutation({
    mutationFn: () => createClientProfile({ userId: user!.id, ...formData }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProfile'] })
      setSuccess('Profil créé avec succès')
      setError(null)
    },
    onError: (err: Error) => setError(err.message),
  })

  const updateMutation = useMutation({
    mutationFn: () => updateClient(profile!.id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProfile'] })
      setIsEditing(false)
      setSuccess('Profil mis à jour avec succès')
      setError(null)
    },
    onError: (err: Error) => setError(err.message),
  })

  const handleStartEdit = () => {
    if (profile) {
      setFormData({
        address: profile.address,
        city: profile.city,
        postalCode: profile.postalCode,
      })
    }
    setIsEditing(true)
    setError(null)
    setSuccess(null)
  }

  const handleSave = () => {
    if (!formData.address.trim() || !formData.city.trim() || !formData.postalCode.trim()) {
      setError('Tous les champs sont requis')
      return
    }
    if (profile) {
      updateMutation.mutate()
    } else {
      createMutation.mutate()
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setError(null)
    if (profile) {
      setFormData({
        address: profile.address,
        city: profile.city,
        postalCode: profile.postalCode,
      })
    }
  }

  if (isLoading) return <LoadingSpinner />

  const hasProfile = profile && !profileError
  const showCreateForm = !hasProfile

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Mon Profil
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Gérez vos informations personnelles et de contact
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* User Info Card */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ overflow: 'visible', position: 'relative' }}>
            {/* Gradient top bar */}
            <Box
              sx={{
                height: 100,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '12px 12px 0 0',
              }}
            />
            <CardContent sx={{ textAlign: 'center', pt: 0, mt: -6, position: 'relative' }}>
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  mx: 'auto',
                  mb: 2,
                  fontSize: '2.5rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: '4px solid white',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                }}
              >
                {user?.firstName?.[0]}
                {user?.lastName?.[0]}
              </Avatar>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {user?.firstName} {user?.lastName}
              </Typography>
              
              <Chip
                icon={<Badge sx={{ fontSize: 16 }} />}
                label={user?.role === 'ResponsableSAV' ? 'Responsable SAV' : 'Client'}
                color={user?.role === 'ResponsableSAV' ? 'primary' : 'secondary'}
                sx={{ mt: 1, fontWeight: 600 }}
              />
              
              <Divider sx={{ my: 3 }} />
              
              <Box sx={{ textAlign: 'left' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      bgcolor: 'primary.50',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Email sx={{ color: 'primary.main', fontSize: 20 }} />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Email</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {user?.email}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
          
          {/* Stats Card for Clients */}
          {hasProfile && user?.role === 'Client' && (
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                  Vos statistiques
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ReportProblem sx={{ color: 'white' }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1 }}>
                      {profile?.totalReclamations || 0}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Réclamations soumises
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Profile Details Card */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <LocationOn sx={{ color: 'white' }} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {showCreateForm ? 'Créer mon profil client' : 'Informations de contact'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {showCreateForm ? 'Complétez vos informations pour continuer' : 'Votre adresse de livraison et facturation'}
                  </Typography>
                </Box>
              </Box>
              {hasProfile && !isEditing && (
                <Button 
                  startIcon={<Edit />} 
                  onClick={handleStartEdit}
                  variant="outlined"
                >
                  Modifier
                </Button>
              )}
            </Box>

            <Divider sx={{ mb: 3 }} />

            {(showCreateForm || isEditing) ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField
                  label="Adresse"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  fullWidth
                  required
                  placeholder="123 Rue de la Paix"
                />
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Ville"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      fullWidth
                      required
                      placeholder="Paris"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Code postal"
                      value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      fullWidth
                      required
                      placeholder="75001"
                    />
                  </Grid>
                </Grid>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                  {isEditing && (
                    <Button onClick={handleCancel} variant="outlined">
                      Annuler
                    </Button>
                  )}
                  <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={handleSave}
                    disabled={createMutation.isPending || updateMutation.isPending}
                    sx={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                      },
                    }}
                  >
                    {showCreateForm ? 'Créer le profil' : 'Enregistrer'}
                  </Button>
                </Box>
              </Box>
            ) : (
              <Box>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12 }}>
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: 2,
                        bgcolor: 'grey.50',
                        border: '1px solid',
                        borderColor: 'grey.200',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        ADRESSE
                      </Typography>
                      <Typography variant="body1" sx={{ mt: 0.5, fontWeight: 500 }}>
                        {profile?.address}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: 2,
                        bgcolor: 'grey.50',
                        border: '1px solid',
                        borderColor: 'grey.200',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        VILLE
                      </Typography>
                      <Typography variant="body1" sx={{ mt: 0.5, fontWeight: 500 }}>
                        {profile?.city}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: 2,
                        bgcolor: 'grey.50',
                        border: '1px solid',
                        borderColor: 'grey.200',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        CODE POSTAL
                      </Typography>
                      <Typography variant="body1" sx={{ mt: 0.5, fontWeight: 500 }}>
                        {profile?.postalCode}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: 'success.50',
                    border: '1px solid',
                    borderColor: 'success.200',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  <CheckCircle sx={{ color: 'success.main' }} />
                  <Typography variant="body2" color="success.dark">
                    Votre profil est complet et à jour
                  </Typography>
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}
