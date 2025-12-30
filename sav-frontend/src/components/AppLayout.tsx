import { 
  AppBar, 
  Box, 
  Button, 
  Container, 
  Toolbar, 
  Typography, 
  Menu, 
  MenuItem, 
  Avatar, 
  Divider,
  Chip,
  alpha,
  useTheme,
  IconButton,
  Tooltip,
} from '@mui/material'
import { Link as RouterLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Logout, Person, Dashboard, Inventory, Support, Build, DarkMode, LightMode, People, ShoppingBag, Assignment } from '@mui/icons-material'
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useThemeMode } from '../app/ThemeContext'

const navItems = [
  { path: '/', label: 'Dashboard', icon: <Dashboard fontSize="small" />, adminOnly: false, clientOnly: false },
  { path: '/mes-articles', label: 'Mes Articles', icon: <ShoppingBag fontSize="small" />, adminOnly: false, clientOnly: true },
  { path: '/articles', label: 'Catalogue', icon: <Inventory fontSize="small" />, adminOnly: true, clientOnly: false },
  { path: '/clients', label: 'Clients', icon: <People fontSize="small" />, adminOnly: true, clientOnly: false },
  { path: '/gestion-produits-clients', label: 'Produits Clients', icon: <Assignment fontSize="small" />, adminOnly: true, clientOnly: false },
  { path: '/reclamations', label: 'Réclamations', icon: <Support fontSize="small" />, adminOnly: false, clientOnly: false },
  { path: '/interventions', label: 'Interventions', icon: <Build fontSize="small" />, adminOnly: false, clientOnly: false },
]

export function AppLayout() {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()
  const { mode, toggleTheme } = useThemeMode()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleLogout = () => {
    handleClose()
    auth.clearSession()
    navigate('/login', { replace: true })
  }

  const handleProfile = () => {
    handleClose()
    navigate('/profile')
  }

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar 
        position="sticky" 
        elevation={0}
        sx={{ 
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ px: { xs: 0 } }}>
            {/* Logo */}
            <Box sx={{ display: 'flex', alignItems: 'center', mr: 4 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mr: 1.5,
                }}
              >
                <Typography variant="h6" sx={{ color: 'white', fontWeight: 700 }}>
                  S
                </Typography>
              </Box>
              <Box>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 700, 
                    color: 'text.primary',
                    lineHeight: 1.2,
                  }}
                >
                  SAV Manager
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Gestion après-vente
                </Typography>
              </Box>
            </Box>

            {/* Navigation */}
            <Box sx={{ display: 'flex', gap: 0.5, flex: 1 }}>
              {navItems
                .filter((item) => {
                  const isAdmin = auth.user?.role === 'ResponsableSAV'
                  // Hide admin-only items from clients
                  if (item.adminOnly && !isAdmin) return false
                  // Hide client-only items from admins
                  if (item.clientOnly && isAdmin) return false
                  return true
                })
                .map((item) => (
                <Button
                  key={item.path}
                  component={RouterLink}
                  to={item.path}
                  startIcon={item.icon}
                  sx={{
                    color: isActive(item.path) ? 'primary.main' : 'text.secondary',
                    bgcolor: isActive(item.path) ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                    fontWeight: isActive(item.path) ? 600 : 500,
                    px: 2,
                    '&:hover': {
                      bgcolor: isActive(item.path) 
                        ? alpha(theme.palette.primary.main, 0.12) 
                        : alpha(theme.palette.text.primary, 0.04),
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>

            {/* User Menu */}
            {auth.user && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Tooltip title={mode === 'light' ? 'Mode sombre' : 'Mode clair'}>
                  <IconButton 
                    onClick={toggleTheme}
                    aria-label={mode === 'light' ? 'Activer le mode sombre' : 'Activer le mode clair'}
                    sx={{ 
                      color: 'text.secondary',
                      '&:hover': {
                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                        color: 'primary.main',
                      },
                    }}
                  >
                    {mode === 'light' ? <DarkMode /> : <LightMode />}
                  </IconButton>
                </Tooltip>
                <Chip
                  size="small"
                  label={auth.user.role === 'ResponsableSAV' ? 'Admin' : 'Client'}
                  color={auth.user.role === 'ResponsableSAV' ? 'primary' : 'default'}
                  variant="outlined"
                  sx={{ display: { xs: 'none', sm: 'flex' } }}
                />
                <Box
                  onClick={handleMenu}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    cursor: 'pointer',
                    p: 0.75,
                    borderRadius: 2,
                    '&:hover': {
                      bgcolor: alpha(theme.palette.text.primary, 0.04),
                    },
                  }}
                >
                  <Box sx={{ textAlign: 'right', display: { xs: 'none', md: 'block' } }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.3 }}>
                      {auth.user.firstName} {auth.user.lastName}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {auth.user.email}
                    </Typography>
                  </Box>
                  <Avatar 
                    sx={{ 
                      width: 40, 
                      height: 40, 
                      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                      fontWeight: 600,
                    }}
                  >
                    {auth.user.firstName?.[0]}{auth.user.lastName?.[0]}
                  </Avatar>
                </Box>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  slotProps={{
                    paper: {
                      sx: { minWidth: 200, mt: 1 }
                    }
                  }}
                >
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {auth.user.firstName} {auth.user.lastName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {auth.user.email}
                    </Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <MenuItem onClick={handleProfile}>
                    <Person fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} />
                    Mon Profil
                  </MenuItem>
                  <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                    <Logout fontSize="small" sx={{ mr: 1.5 }} />
                    Déconnexion
                  </MenuItem>
                </Menu>
              </Box>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box className="fade-in">
          <Outlet />
        </Box>
      </Container>
    </Box>
  )
}
