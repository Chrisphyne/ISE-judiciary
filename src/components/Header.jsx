import React from 'react'
import { Search, Bell, ChevronDown } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Header = () => {
  const { user } = useAuth()

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Search Bar */}
        <div className="flex-1 max-w-lg">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by Case Number, Applicant, Respondent..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-judiciary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors border border-gray-300 rounded-full">
            <Bell className="h-5 w-5" />
            <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Profile */}
          <div className="flex items-center space-x-3 relative group">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.fullName || `${user?.firstName} ${user?.lastName}` || 'User'}
              </p>
              <p className="text-xs text-gray-500">{user?.role || 'Member'}</p>
            </div>
            <div className="h-8 w-8 bg-judiciary-600 rounded-full flex items-center justify-center border border-gray-300">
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

            {/* User Menu - Visible on Hover */}
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 invisible group-hover:visible transition-all duration-200 z-10">
              <div className="py-1">
                <a href="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Your Profile</a>
                <a href="/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Settings</a>
                <a href="/logout" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Sign out</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
