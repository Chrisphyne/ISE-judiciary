import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/auth/Login'
import SignupAuthentication from './pages/auth/SignupAuthentication'
import OTPVerification from './pages/auth/OTPVerification'
import OTPSubmission from './pages/auth/OTPSubmission'
import CreatePassword from './pages/auth/CreatePassword'
import CreateProfile from './pages/auth/CreateProfile'
import ViewProfile from './pages/auth/ViewProfile'
import RoleBasedLayout from './components/RoleBasedLayout'
import Dashboard from './pages/Dashboard'
import Cases from './pages/Cases'
import CaseDetail from './pages/CaseDetail'
import Divisions from './pages/Divisions'
import Reports from './pages/Reports'
import Sessions from './pages/Sessions'
import Settings from './pages/Settings'

// Role-specific dashboards
import CitizenDashboard from './pages/citizen/CitizenDashboard'
import JudgeDashboard from './pages/judge/JudgeDashboard'
import ClerkDashboard from './pages/clerk/ClerkDashboard'

// Specialized pages
import CaseReview from './pages/clerk/CaseReview'
import ClerkCaseHistory from './pages/clerk/CaseHistory'
import ClerkHearings from './pages/clerk/ClerkHearings'
import JudgeHearings from './pages/judge/JudgeHearings'
import CaseDetails from './pages/judge/CaseDetails'
import JudgeCaseHistory from './pages/judge/CaseHistory'
import CaseSubmission from './pages/citizen/CaseSubmission'
import CitizenHearings from './pages/citizen/CitizenHearings'
import ElderHearings from './pages/elder/ElderHearings'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  if (!user.profileCompleted) {
    return <Navigate to="/create-profile" replace />
  }
  
  return children
}

// Auth Route Component (redirects if already authenticated)
const AuthRoute = ({ children }) => {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    )
  }
  
  if (user && user.profileCompleted) {
    return <Navigate to="/dashboard" replace />
  }
  
  return children
}

// Dashboard Route Component - renders different dashboards based on role
const DashboardRoute = () => {
  const { user } = useAuth()
  
  if (user?.role === 'admin' || user?.role === 'chief_justice') {
    return <Dashboard />
  } else if (user?.role === 'judge') {
    return <JudgeDashboard />
  } else if (user?.role === 'clerk') {
    return <ClerkDashboard />
  } else {
    return <CitizenDashboard />
  }
}

// Hearings Route Component - renders different hearing pages based on role
const HearingsRoute = () => {
  const { user } = useAuth()
  
  if (user?.role === 'elder') {
    return <ElderHearings />
  } else if (user?.role === 'clerk') {
    return <ClerkHearings />
  } else {
    return <CitizenHearings />
  }
}

// Case History Route Component - renders different case history pages based on role  
const CaseHistoryRoute = () => {
  const { user } = useAuth()
  
  if (user?.role === 'clerk') {
    return <ClerkCaseHistory />
  } else if (user?.role === 'judge') {
    return <JudgeCaseHistory />
  } else {
    // Default to judge case history for other roles
    return <JudgeCaseHistory />
  }
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Auth Routes */}
          <Route path="/login" element={
            <AuthRoute>
              <Login />
            </AuthRoute>
          } />
          <Route path="/signup" element={
            <AuthRoute>
              <SignupAuthentication />
            </AuthRoute>
          } />
          <Route path="/signup/otp-verification" element={
            <AuthRoute>
              <OTPVerification />
            </AuthRoute>
          } />
          <Route path="/signup/otp-submission" element={
            <AuthRoute>
              <OTPSubmission />
            </AuthRoute>
          } />
          <Route path="/signup/create-password" element={
            <AuthRoute>
              <CreatePassword />
            </AuthRoute>
          } />
          <Route path="/create-profile" element={<CreateProfile />} />
          <Route path="/view-profile" element={<ViewProfile />} />
          
          {/* Protected Routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <Navigate to="/dashboard" replace />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <DashboardRoute />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          
          {/* Case Submission Flow */}
          <Route path="/cases/create" element={
            <ProtectedRoute>
              <CaseSubmission />
            </ProtectedRoute>
          } />
          
          {/* Case Management Routes */}
          <Route path="/case-management/review" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <CaseReview />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/case-management/hearings" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <JudgeHearings />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/case-management/case-history" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <CaseHistoryRoute />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/case-management/case-details/:caseNumber" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <CaseDetails />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          
          {/* Hearings Routes - Role-based */}
          <Route path="/hearings" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <HearingsRoute />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          
          {/* Admin/Chief Justice Routes */}
          <Route path="/cases" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <Cases />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/cases/:id" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <CaseDetail />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/divisions" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <Divisions />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <Reports />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/sessions" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <Sessions />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <Settings />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <RoleBasedLayout>
                <ViewProfile />
              </RoleBasedLayout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App