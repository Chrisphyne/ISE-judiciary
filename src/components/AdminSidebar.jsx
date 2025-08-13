import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Briefcase, 
  Building, 
  BarChart3, 
  Calendar,
  Settings,
  HelpCircle,
  LogOut
} from 'lucide-react'
import { clsx } from 'clsx'
import { useAuth } from '../contexts/AuthContext'

const AdminSidebar = () => {
  const location = useLocation()
  const { logout } = useAuth()

  const menuItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
      active: location.pathname === '/' || location.pathname === '/dashboard'
    },
    {
      name: 'Case Files',
      icon: Briefcase,
      path: '/cases',
      active: location.pathname.startsWith('/cases')
    },
    {
      name: 'Divisions',
      icon: Building,
      path: '/divisions',
      active: location.pathname === '/divisions'
    },
    {
      name: 'Reports',
      icon: BarChart3,
      path: '/reports',
      active: location.pathname === '/reports'
    },
    {
      name: 'Sessions',
      icon: Calendar,
      path: '/sessions',
      active: location.pathname === '/sessions'
    }
  ]

  const adminItems = [
    {
      name: 'Settings',
      icon: Settings,
      path: '/settings'
    },
    {
      name: 'Help',
      icon: HelpCircle,
      path: '/help'
    }
  ]

  const handleLogout = () => {
    logout()
  }

  return (
    <div className="bg-white w-64 shadow-lg flex flex-col">
      {/* Logo Area */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <img 
            src="/logo.svg" 
            alt="ISE Judiciary" 
            className="h-10 w-10"
          />
          <div>
            <h1 className="text-lg font-bold text-judiciary-800">ISE Judiciary</h1>
            <p className="text-xs text-gray-500">Management System</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              to={item.path}
              className={clsx(
                'sidebar-item',
                item.active && 'active'
              )}
            >
              <Icon className="h-5 w-5 mr-3" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Administration Section */}
      <div className="px-4 py-4 border-t border-gray-200">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Administration
        </h3>
        <div className="space-y-2">
          {adminItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                to={item.path}
                className="sidebar-item"
              >
                <Icon className="h-5 w-5 mr-3" />
                {item.name}
              </Link>
            )
          })}
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full sidebar-item text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-5 w-5 mr-3" />
            Log Out
          </button>
        </div>
      </div>
    </div>
  )
}

export default AdminSidebar