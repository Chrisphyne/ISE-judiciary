import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import AdminLayout from './AdminLayout'
import CitizenLayout from './CitizenLayout'

const RoleBasedLayout = ({ children }) => {
  const { user } = useAuth()

  // Admin and Chief Justice use the original admin layout
  if (user?.role === 'admin' || user?.role === 'chief_justice') {
    return <AdminLayout>{children}</AdminLayout>
  }

  // All other users use the citizen-style layout
  return <CitizenLayout>{children}</CitizenLayout>
}

export default RoleBasedLayout