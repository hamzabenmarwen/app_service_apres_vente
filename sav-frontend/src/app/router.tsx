import { createBrowserRouter } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { AppLayout } from '../components/AppLayout'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { Box, CircularProgress } from '@mui/material'

// Lazy load pages for code splitting
const DashboardPage = lazy(() => import('../pages/DashboardPage').then(m => ({ default: m.DashboardPage })))
const ArticlesPage = lazy(() => import('../pages/ArticlesPage').then(m => ({ default: m.ArticlesPage })))
const MyArticlesPage = lazy(() => import('../pages/MyArticlesPage'))
const ReclamationsPage = lazy(() => import('../pages/ReclamationsPage').then(m => ({ default: m.ReclamationsPage })))
const InterventionsPage = lazy(() => import('../pages/InterventionsPage').then(m => ({ default: m.InterventionsPage })))
const ProfilePage = lazy(() => import('../pages/ProfilePage').then(m => ({ default: m.ProfilePage })))
const ClientsPage = lazy(() => import('../pages/ClientsPage').then(m => ({ default: m.ClientsPage })))
const ClientArticlesManagePage = lazy(() => import('../pages/ClientArticlesManagePage').then(m => ({ default: m.ClientArticlesManagePage })))

// Suspense fallback component
const PageLoader = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
    <CircularProgress size={48} />
  </Box>
)

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <Suspense fallback={<PageLoader />}><DashboardPage /></Suspense> },
          { path: '/articles', element: <Suspense fallback={<PageLoader />}><ArticlesPage /></Suspense> },
          { path: '/mes-articles', element: <Suspense fallback={<PageLoader />}><MyArticlesPage /></Suspense> },
          { path: '/reclamations', element: <Suspense fallback={<PageLoader />}><ReclamationsPage /></Suspense> },
          { path: '/interventions', element: <Suspense fallback={<PageLoader />}><InterventionsPage /></Suspense> },
          { path: '/clients', element: <Suspense fallback={<PageLoader />}><ClientsPage /></Suspense> },
          { path: '/gestion-produits-clients', element: <Suspense fallback={<PageLoader />}><ClientArticlesManagePage /></Suspense> },
          { path: '/profile', element: <Suspense fallback={<PageLoader />}><ProfilePage /></Suspense> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
