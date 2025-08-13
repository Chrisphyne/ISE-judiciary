import React, { useState, useRef, useEffect } from 'react'
import { Bell, ChevronDown, HelpCircle, LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

const CitizenHeader = () => {
  const { user, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const getPageTitle = () => {
    const path = window.location.pathname
    if (path === '/dashboard') return 'Dashboard'
    if (path.startsWith('/cases')) return 'Cases'
    if (path.startsWith('/case-management')) return 'Case Management'
    if (path === '/hearings') return 'Hearings'
    if (path === '/profile') return 'Profile'
    if (path === '/settings') return 'Settings'
    return 'Dashboard'
  }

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
          <h1 className="text-xl font-semibold text-teal-700">{getPageTitle()}</h1>
        </div>

        {/* Right Section - Notifications and User */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors border border-gray-300 rounded-md">
            <Bell className="h-5 w-5" />
            <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Profile */}
          <div 
            ref={dropdownRef}
            className="relative flex items-center space-x-3"
            onMouseEnter={() => setIsMenuOpen(true)}
          >
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.fullName || `${user?.firstName} ${user?.lastName}` || 'User'}
              </p>
              <p className="text-xs text-gray-500">{user?.role || 'Member'}</p>
            </div>
            <div className="h-8 w-8 bg-teal-600 rounded-full flex items-center justify-center border border-gray-300">
              {user?.documents?.passportPhoto ? (
                <img
                  src={user.documents.passportPhoto.fileUrl || user.documents.passportPhoto.preview}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                  onError={(e) => {
                    // Fallback to initials if image fails to load
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <span
                className="text-sm font-bold text-white"
                style={{ display: user?.documents?.passportPhoto ? 'none' : 'flex' }}
              >
                {user?.fullName?.charAt(0) || user?.firstName?.charAt(0) || 'U'}
              </span>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-400" />

            {/* Dropdown Menu */}
            {isMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg z-10 border border-gray-300">
                <div className="py-1">
                  <a 
                    href="#" 
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <HelpCircle className="h-4 w-4 mr-2" />
                    Support
                  </a>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default CitizenHeader
