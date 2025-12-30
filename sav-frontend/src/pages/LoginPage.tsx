import { useEffect, useMemo } from 'react'
import { useNavigate, Link as RouterLink } from 'react-router-dom'
import { Button, Container, Stack, TextField, Typography, Paper, Box, Link, alpha, useTheme } from '@mui/material'
import { Login as LoginIcon, Email, Lock } from '@mui/icons-material'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { login, me } from '../api/auth'
import { useAuth } from '../auth/AuthContext'

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const auth = useAuth()
  const theme = useTheme()

  useEffect(() => {
    if (auth.isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [auth.isAuthenticated, navigate])

  const defaultValues = useMemo<FormValues>(() => ({ email: '', password: '' }), [])

  const {
    register: formRegister,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await login(values)
      auth.setSession({
        token: res.token,
        user: {
          id: res.userId,
          email: res.email,
          firstName: res.firstName,
          lastName: res.lastName,
          phoneNumber: '',
          role: res.role,
        },
      })

      const user = await me()
      auth.setSession({ token: res.token, user })

      toast.success('Connecté avec succès')
      navigate('/', { replace: true })
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? e?.message ?? 'Connexion échouée')
    }
  })

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
      }}
    >
      {/* Left Panel - Branding */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '45%',
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          p: 6,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative circles */}
        <Box
          sx={{
            position: 'absolute',
            width: 400,
            height: 400,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.1)',
            top: -100,
            right: -100,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 300,
            height: 300,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.1)',
            bottom: -50,
            left: -50,
          }}
        />
        
        <Box sx={{ textAlign: 'center', color: 'white', position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: 3,
              backgroundColor: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3,
            }}
          >
            <Typography variant="h3" sx={{ fontWeight: 700 }}>S</Typography>
          </Box>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
            SAV Manager
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 400 }}>
            Plateforme de gestion du service après-vente
          </Typography>
          <Box sx={{ mt: 6, display: 'flex', gap: 4, justifyContent: 'center' }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>100%</Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>Sécurisé</Typography>
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>24/7</Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>Disponible</Typography>
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>Pro</Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>Support</Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Right Panel - Form */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 4,
        }}
      >
        <Container maxWidth="sm">
          <Paper 
            elevation={0}
            sx={{ 
              p: { xs: 3, sm: 5 }, 
              width: '100%',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: 3,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <LoginIcon sx={{ fontSize: 32, color: 'white' }} />
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
                Bienvenue
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Connectez-vous pour accéder à votre espace
              </Typography>
            </Box>

            <form onSubmit={onSubmit}>
              <Stack spacing={3}>
                <TextField 
                  label="Adresse email" 
                  {...formRegister('email')} 
                  fullWidth
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  slotProps={{
                    input: {
                      startAdornment: <Email sx={{ mr: 1, color: 'text.secondary' }} />,
                    },
                  }}
                />
                <TextField 
                  label="Mot de passe" 
                  type="password" 
                  {...formRegister('password')} 
                  fullWidth
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  slotProps={{
                    input: {
                      startAdornment: <Lock sx={{ mr: 1, color: 'text.secondary' }} />,
                    },
                  }}
                />
                <Button 
                  type="submit"
                  variant="contained" 
                  disabled={isSubmitting} 
                  size="large" 
                  fullWidth
                  sx={{ 
                    py: 1.5,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`,
                    },
                  }}
                >
                  {isSubmitting ? 'Connexion...' : 'Se connecter'}
                </Button>
              </Stack>
            </form>

            <Box sx={{ mt: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Pas encore de compte ?{' '}
                <Link 
                  component={RouterLink} 
                  to="/register"
                  sx={{ fontWeight: 600 }}
                >
                  Créer un compte
                </Link>
              </Typography>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Box>
  )
}
