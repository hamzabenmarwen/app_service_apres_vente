import { useQuery } from '@tanstack/react-query'
import { 
  Box, 
  Grid, 
  Typography, 
  Paper, 
  Card, 
  CardContent, 
  Button,
  alpha,
  useTheme,
  LinearProgress,
  Chip,
} from '@mui/material'
import {
  Description as ReclamationIcon,
  Build as InterventionIcon,
  TrendingUp as TrendingUpIcon,
  AccessTime as PendingIcon,
  Euro,
  ArrowForward,
  Support,
  Person,
  ShoppingBag,
  CheckCircle,
  Warning,
} from '@mui/icons-material'
import { Link as RouterLink } from 'react-router-dom'
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { useAuth } from '../auth/AuthContext'
import { getReclamationStats, getReclamations } from '../api/reclamations'
import { getInterventionStats, getMyInterventions } from '../api/interventions'
import { getMyClientProfile } from '../api/clients'
import { getMyClientArticles } from '../api/clientArticles'
import { StatCard } from '../components/StatCard'
import { LoadingSpinner } from '../components/LoadingSpinner'

export function DashboardPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ResponsableSAV'
  const theme = useTheme()

  const { data: reclamationStats, isLoading: loadingReclamations } = useQuery({
    queryKey: ['reclamationStats'],
    queryFn: getReclamationStats,
    enabled: isAdmin,
  })

  const { data: interventionStats, isLoading: loadingInterventions } = useQuery({
    queryKey: ['interventionStats'],
    queryFn: getInterventionStats,
    enabled: isAdmin,
  })

  // Check if client has completed their profile
  const { data: clientProfile, isLoading: loadingProfile, isError: profileError } = useQuery({
    queryKey: ['myProfile'],
    queryFn: getMyClientProfile,
    enabled: !isAdmin,
    retry: false,
  })

  // Client's articles
  const { data: myArticles = [] } = useQuery({
    queryKey: ['my-client-articles'],
    queryFn: getMyClientArticles,
    enabled: !isAdmin,
  })

  // Client's reclamations
  const { data: myReclamations = [] } = useQuery({
    queryKey: ['reclamations', 'my'],
    queryFn: () => getReclamations({ myReclamations: true }),
    enabled: !isAdmin,
  })

  // Client's interventions
  const { data: myInterventions = [] } = useQuery({
    queryKey: ['interventions', 'my'],
    queryFn: () => getMyInterventions(),
    enabled: !isAdmin,
  })

  // Client stats
  const clientStats = {
    totalArticles: myArticles.length,
    articlesUnderWarranty: myArticles.filter(a => a.isUnderWarranty).length,
    expiringWarranties: myArticles.filter(a => {
      if (!a.isUnderWarranty) return false
      const daysRemaining = Math.ceil((new Date(a.warrantyEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
      return daysRemaining > 0 && daysRemaining <= 30
    }).length,
    totalReclamations: myReclamations.length,
    pendingReclamations: myReclamations.filter(r => r.status === 'EnAttente').length,
    totalInterventions: myInterventions.length,
    scheduledInterventions: myInterventions.filter(i => i.status === 'Planifiee').length,
  }

  // Profile is not completed if there's no data OR if there was a 404 error
  const hasCompletedProfile = !!clientProfile && !profileError

  if (isAdmin && (loadingReclamations || loadingInterventions)) {
    return <LoadingSpinner />
  }

  return (
    <Box>
      {/* Profile Completion Banner for Clients */}
      {!isAdmin && !loadingProfile && !hasCompletedProfile && (
        <Paper 
          elevation={0}
          sx={{ 
            mb: 3, 
            p: 2.5,
            borderRadius: 2,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.info.main, 0.1)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.15),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Person sx={{ color: 'primary.main', fontSize: 28 }} />
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Complétez votre profil
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Renseignez votre adresse pour créer des réclamations et bénéficier de nos services.
              </Typography>
            </Box>
          </Box>
          <Button 
            variant="contained"
            component={RouterLink} 
            to="/profile"
            endIcon={<ArrowForward />}
            sx={{ 
              px: 3,
              py: 1,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            Compléter mon profil
          </Button>
        </Paper>
      )}

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
          Bonjour, {user?.firstName} 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {isAdmin
            ? "Voici un aperçu de l'activité du service après-vente"
            : 'Bienvenue dans votre espace client SAV'}
        </Typography>
      </Box>

      {isAdmin && reclamationStats && interventionStats && (
        <>
          {/* Quick Overview Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <StatCard
                title="Total réclamations"
                value={reclamationStats.totalReclamations}
                icon={<ReclamationIcon sx={{ fontSize: 28 }} />}
                color={theme.palette.primary.main}
                subtitle="Toutes les réclamations"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <StatCard
                title="En attente"
                value={reclamationStats.enAttente}
                icon={<PendingIcon sx={{ fontSize: 28 }} />}
                color={theme.palette.warning.main}
                subtitle="À traiter"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <StatCard
                title="Taux de résolution"
                value={`${reclamationStats.tauxResolution}%`}
                icon={<TrendingUpIcon sx={{ fontSize: 28 }} />}
                color={theme.palette.success.main}
                subtitle="Performance"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <StatCard
                title="Revenu total"
                value={`${interventionStats.totalRevenue?.toFixed(0) || '0'} €`}
                icon={<Euro sx={{ fontSize: 28 }} />}
                color={theme.palette.secondary.main}
                subtitle="Ce mois"
              />
            </Grid>
          </Grid>

          {/* Detailed Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Reclamations Section */}
            <Grid size={{ xs: 12, lg: 6 }}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Réclamations
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Aperçu des réclamations clients
                    </Typography>
                  </Box>
                  <Button 
                    component={RouterLink} 
                    to="/reclamations"
                    endIcon={<ArrowForward />}
                    size="small"
                  >
                    Voir tout
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">En attente</Typography>
                      <Typography variant="body2" fontWeight={600}>{reclamationStats.enAttente}</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.min((reclamationStats.enAttente / reclamationStats.totalReclamations) * 100, 100) || 0}
                      sx={{ 
                        height: 8, 
                        borderRadius: 4,
                        bgcolor: alpha(theme.palette.warning.main, 0.1),
                        '& .MuiLinearProgress-bar': { bgcolor: 'warning.main', borderRadius: 4 }
                      }}
                    />
                  </Box>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">En cours</Typography>
                      <Typography variant="body2" fontWeight={600}>{reclamationStats.enCours}</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.min((reclamationStats.enCours / reclamationStats.totalReclamations) * 100, 100) || 0}
                      sx={{ 
                        height: 8, 
                        borderRadius: 4,
                        bgcolor: alpha(theme.palette.info.main, 0.1),
                        '& .MuiLinearProgress-bar': { bgcolor: 'info.main', borderRadius: 4 }
                      }}
                    />
                  </Box>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">Résolues</Typography>
                      <Typography variant="body2" fontWeight={600}>{reclamationStats.resolues}</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.min((reclamationStats.resolues / reclamationStats.totalReclamations) * 100, 100) || 0}
                      sx={{ 
                        height: 8, 
                        borderRadius: 4,
                        bgcolor: alpha(theme.palette.success.main, 0.1),
                        '& .MuiLinearProgress-bar': { bgcolor: 'success.main', borderRadius: 4 }
                      }}
                    />
                  </Box>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">Rejetées</Typography>
                      <Typography variant="body2" fontWeight={600}>{reclamationStats.rejetees}</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.min((reclamationStats.rejetees / reclamationStats.totalReclamations) * 100, 100) || 0}
                      sx={{ 
                        height: 8, 
                        borderRadius: 4,
                        bgcolor: alpha(theme.palette.error.main, 0.1),
                        '& .MuiLinearProgress-bar': { bgcolor: 'error.main', borderRadius: 4 }
                      }}
                    />
                  </Box>
                </Box>
              </Paper>
            </Grid>

            {/* Interventions Section */}
            <Grid size={{ xs: 12, lg: 6 }}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Interventions
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Suivi des interventions techniques
                    </Typography>
                  </Box>
                  <Button 
                    component={RouterLink} 
                    to="/interventions"
                    endIcon={<ArrowForward />}
                    size="small"
                  >
                    Voir tout
                  </Button>
                </Box>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}>
                    <Card variant="outlined" sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        {interventionStats.totalInterventions}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">Total</Typography>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Card variant="outlined" sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'info.main' }}>
                        {interventionStats.programmees}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">Programmées</Typography>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Card variant="outlined" sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
                        {interventionStats.terminees}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">Terminées</Typography>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Card variant="outlined" sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'warning.main' }}>
                        {interventionStats.enCours}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">En cours</Typography>
                    </Card>
                  </Grid>
                </Grid>

                <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                  <Card 
                    variant="outlined" 
                    sx={{ 
                      flex: 1, 
                      p: 2, 
                      bgcolor: alpha(theme.palette.success.main, 0.05),
                      borderColor: alpha(theme.palette.success.main, 0.2),
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">Sous garantie</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: 'success.main' }}>
                      {interventionStats.sousGarantie}
                    </Typography>
                  </Card>
                  <Card 
                    variant="outlined" 
                    sx={{ 
                      flex: 1, 
                      p: 2,
                      bgcolor: alpha(theme.palette.warning.main, 0.05),
                      borderColor: alpha(theme.palette.warning.main, 0.2),
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">Hors garantie</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: 'warning.main' }}>
                      {interventionStats.horsGarantie}
                    </Typography>
                  </Card>
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* Charts Section */}
          <Grid container spacing={3}>
            {/* Reclamations Pie Chart */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Distribution des Réclamations
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'En attente', value: reclamationStats.enAttente, color: theme.palette.warning.main },
                        { name: 'En cours', value: reclamationStats.enCours, color: theme.palette.info.main },
                        { name: 'Résolues', value: reclamationStats.resolues, color: theme.palette.success.main },
                        { name: 'Rejetées', value: reclamationStats.rejetees, color: theme.palette.error.main },
                      ].filter(item => item.value > 0)}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {[
                        { name: 'En attente', value: reclamationStats.enAttente, color: theme.palette.warning.main },
                        { name: 'En cours', value: reclamationStats.enCours, color: theme.palette.info.main },
                        { name: 'Résolues', value: reclamationStats.resolues, color: theme.palette.success.main },
                        { name: 'Rejetées', value: reclamationStats.rejetees, color: theme.palette.error.main },
                      ].filter(item => item.value > 0).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 8,
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>

            {/* Interventions Bar Chart */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Statut des Interventions
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      { name: 'Programmées', value: interventionStats.programmees, fill: theme.palette.info.main },
                      { name: 'En cours', value: interventionStats.enCours, fill: theme.palette.warning.main },
                      { name: 'Terminées', value: interventionStats.terminees, fill: theme.palette.success.main },
                    ]}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <XAxis dataKey="name" tick={{ fill: theme.palette.text.secondary }} />
                    <YAxis tick={{ fill: theme.palette.text.secondary }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 8,
                      }}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {[
                        { name: 'Programmées', value: interventionStats.programmees, fill: theme.palette.info.main },
                        { name: 'En cours', value: interventionStats.enCours, fill: theme.palette.warning.main },
                        { name: 'Terminées', value: interventionStats.terminees, fill: theme.palette.success.main },
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>

            {/* Warranty Comparison Chart */}
            <Grid size={{ xs: 12 }}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Interventions: Garantie vs Hors Garantie
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      { name: 'Sous garantie', value: interventionStats.sousGarantie, fill: theme.palette.success.main },
                      { name: 'Hors garantie', value: interventionStats.horsGarantie, fill: theme.palette.warning.main },
                    ]}
                    layout="vertical"
                    margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
                  >
                    <XAxis type="number" tick={{ fill: theme.palette.text.secondary }} />
                    <YAxis type="category" dataKey="name" tick={{ fill: theme.palette.text.secondary }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 8,
                      }}
                    />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={40}>
                      {[
                        { name: 'Sous garantie', value: interventionStats.sousGarantie, fill: theme.palette.success.main },
                        { name: 'Hors garantie', value: interventionStats.horsGarantie, fill: theme.palette.warning.main },
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          </Grid>
        </>
      )}

      {!isAdmin && (
        <>
          {/* Client Stats Overview */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 2.5, height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ShoppingBag sx={{ color: 'primary.main' }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      {clientStats.totalArticles}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Mes Produits
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 2.5, height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.success.main, 0.1),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CheckCircle sx={{ color: 'success.main' }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
                      {clientStats.articlesUnderWarranty}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Sous Garantie
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 2.5, height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.warning.main, 0.1),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Warning sx={{ color: 'warning.main' }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'warning.main' }}>
                      {clientStats.expiringWarranties}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Garantie &lt; 30j
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 2.5, height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.info.main, 0.1),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <PendingIcon sx={{ color: 'info.main' }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'info.main' }}>
                      {clientStats.pendingReclamations}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      En Attente
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* Expiring Warranties Alert */}
          {clientStats.expiringWarranties > 0 && (
            <Paper
              sx={{
                p: 2.5,
                mb: 3,
                bgcolor: alpha(theme.palette.warning.main, 0.08),
                border: `1px solid ${alpha(theme.palette.warning.main, 0.3)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Warning sx={{ color: 'warning.main', fontSize: 28 }} />
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {clientStats.expiringWarranties} garantie(s) expire(nt) bientôt
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Certains de vos produits ont une garantie qui expire dans moins de 30 jours.
                  </Typography>
                </Box>
              </Box>
              <Button
                variant="outlined"
                color="warning"
                component={RouterLink}
                to="/mes-articles"
                endIcon={<ArrowForward />}
              >
                Voir mes produits
              </Button>
            </Paper>
          )}

          {/* Quick Access Cards */}
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Accès rapide
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                className="card-hover"
                component={RouterLink}
                to="/mes-articles"
                sx={{
                  textDecoration: 'none',
                  display: 'block',
                  height: '100%',
                }}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.light} 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    <ShoppingBag sx={{ fontSize: 28, color: 'white' }} />
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    Mes Produits
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, fontSize: '0.8rem' }}>
                    Gérez vos produits et garanties
                  </Typography>
                  {clientStats.totalArticles > 0 && (
                    <Chip
                      size="small"
                      label={`${clientStats.totalArticles} produit(s)`}
                      color="primary"
                      variant="outlined"
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                className="card-hover"
                component={RouterLink}
                to="/reclamations"
                sx={{
                  textDecoration: 'none',
                  display: 'block',
                  height: '100%',
                }}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.light} 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    <Support sx={{ fontSize: 28, color: 'white' }} />
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    Réclamations
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, fontSize: '0.8rem' }}>
                    Signalez un problème
                  </Typography>
                  {clientStats.pendingReclamations > 0 && (
                    <Chip
                      size="small"
                      label={`${clientStats.pendingReclamations} en attente`}
                      color="warning"
                      variant="filled"
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                className="card-hover"
                component={RouterLink}
                to="/interventions"
                sx={{
                  textDecoration: 'none',
                  display: 'block',
                  height: '100%',
                }}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.light} 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    <InterventionIcon sx={{ fontSize: 28, color: 'white' }} />
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    Interventions
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, fontSize: '0.8rem' }}>
                    Suivez vos interventions
                  </Typography>
                  {clientStats.scheduledInterventions > 0 && (
                    <Chip
                      size="small"
                      label={`${clientStats.scheduledInterventions} planifiée(s)`}
                      color="success"
                      variant="outlined"
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                className="card-hover"
                component={RouterLink}
                to="/profile"
                sx={{
                  textDecoration: 'none',
                  display: 'block',
                  height: '100%',
                }}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.light} 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    <Person sx={{ fontSize: 28, color: 'white' }} />
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    Mon Profil
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, fontSize: '0.8rem' }}>
                    Gérez vos informations
                  </Typography>
                  {!hasCompletedProfile && (
                    <Chip
                      size="small"
                      label="À compléter"
                      color="info"
                      variant="filled"
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  )
}
