import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { RegistrationProvider, useRegistration } from './context/RegistrationContext'
import { AdminRoute, ProtectedRoute } from './routes/ProtectedRoute'
import Toast from './components/common/Toast'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import AboutYouPage from './pages/onboarding/AboutYouPage'
import BusinessDetailsPage from './pages/BusinessDetailsPage'
import BusinessOwnershipPage from './pages/onboarding/BusinessOwnershipPage'
import BusinessRepresentativePage from './pages/onboarding/BusinessRepresentativePage'
import AdditionalVerificationPage from './pages/onboarding/AdditionalVerificationPage'
import ListingDetailsPage from './pages/onboarding/ListingDetailsPage'
import AccountDetailsPage from './pages/onboarding/AccountDetailsPage'
import StandOutPage from './pages/onboarding/StandOutPage'
import FinishPublishPage from './pages/onboarding/FinishPublishPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'

function HomeRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/about-you'} replace />
}

function AppShell() {
  const { toast, dismissToast } = useRegistration()

  return (
    <>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/about-you"
          element={
            <ProtectedRoute allowAdmin={false}>
              <AboutYouPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/business-details"
          element={
            <ProtectedRoute allowAdmin={false}>
              <BusinessDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/business-ownership"
          element={
            <ProtectedRoute allowAdmin={false}>
              <BusinessOwnershipPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/business-representative"
          element={
            <ProtectedRoute allowAdmin={false}>
              <BusinessRepresentativePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/additional-verification"
          element={
            <ProtectedRoute allowAdmin={false}>
              <AdditionalVerificationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/listing-details"
          element={
            <ProtectedRoute allowAdmin={false}>
              <ListingDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account-details"
          element={
            <ProtectedRoute allowAdmin={false}>
              <AccountDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stand-out"
          element={
            <ProtectedRoute allowAdmin={false}>
              <StandOutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/finish"
          element={
            <ProtectedRoute allowAdmin={false}>
              <FinishPublishPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />

        <Route path="*" element={<HomeRedirect />} />
      </Routes>
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RegistrationProvider>
          <AppShell />
        </RegistrationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
