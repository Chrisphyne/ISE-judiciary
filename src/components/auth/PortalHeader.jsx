import React from 'react'
import { Bell, ChevronDown } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const PortalHeader = ({ title }) => {
  const { user } = useAuth()

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left Section - Logo and Title */}
        <div className="flex items-center space-x-4">
          <img 
            src="/logo.svg" 
            alt="ISE Judiciary" 
            className="h-8 w-auto"
          />
          <div className="h-6 w-px bg-teal-300"></div>
          <h1 className="text-xl font-semibold text-teal-700">{title}</h1>
        </div>

        {/* Right Section - Notifications and User */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Profile */}
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.fullName || `${user?.firstName} ${user?.lastName}` || 'User'}
              </p>
              <p className="text-xs text-gray-500">{user?.role || 'Member'}</p>
            </div>
            <div className="h-8 w-8 bg-teal-600 rounded-full flex items-center justify-center">
              {user?.documents?.passportPhoto ? (
                <img
                  src={user.documents.passportPhoto.preview}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-sm font-bold text-white">
                  {user?.fullName?.charAt(0) || user?.firstName?.charAt(0) || 'U'}
                </span>
              )}
            </div>
            <ChevronDown className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>
    </header>
  )
}

export default PortalHeader