import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Briefcase, 
  Calendar,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Plus,
  History
} from 'lucide-react'
import { clsx } from 'clsx'
import { useAuth } from '../../contexts/AuthContext'

const PortalSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [casesExpanded, setCasesExpanded] = useState(false)
  const location = useLocation()
  const { logout } = useAuth()

  const menuItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
      active: location.pathname === '/dashboard'
    },
    {
      name: 'Cases',
      icon: Briefcase,
      path: '/cases',
      active: location.pathname.startsWith('/cases'),
      hasSubmenu: true,
      expanded: casesExpanded,
      onToggle: () => setCasesExpanded(!casesExpanded),
      submenu: [
        {
          name: 'Create Case',
          icon: Plus,
          path: '/cases/create',
          active: location.pathname === '/cases/create'
        },
        {
          name: 'Case History',
          icon: History,
          path: '/cases',
          active: location.pathname === '/cases'
        }
      ]
    },
    {
      name: 'Hearings',
      icon: Calendar,
      path: '/hearings',
      active: location.pathname === '/hearings'
    },
    {
      name: 'Profile',
      icon: User,
      path: '/profile',
      active: location.pathname === '/profile'
    },
    {
      name: 'Settings',
      icon: Settings,
      path: '/settings',
      active: location.pathname === '/settings'
    }
  ]

  const handleLogout = () => {
    logout()
  }

  return (
    <div className={`bg-teal-600 text-white flex flex-col transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Toggle Button */}
      <div className="p-4 border-b border-teal-500">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 hover:bg-teal-700 rounded-lg transition-colors"
        >
          {isCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          
          if (item.hasSubmenu) {
            return (
              <div key={item.name}>
                <button
                  onClick={item.onToggle}
                  className={clsx(
                    'w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors hover:bg-teal-700',
                    item.active && 'bg-teal-700'
                  )}
                >
                  <div className="flex items-center">
                    <Icon className="h-5 w-5" />
                    {!isCollapsed && <span className="ml-3">{item.name}</span>}
                  </div>
                  {!isCollapsed && (
                    item.expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
                  )}
                </button>
                
                {item.expanded && !isCollapsed && (
                  <div className="ml-4 mt-2 space-y-1">
                    {item.submenu.map((subItem) => {
                      const SubIcon = subItem.icon
                      return (
                        <Link
                          key={subItem.name}
                          to={subItem.path}
                          className={clsx(
                            'flex items-center px-4 py-2 text-sm rounded-lg transition-colors hover:bg-teal-700',
                            subItem.active && 'bg-teal-700'
                          )}
                        >
                          <SubIcon className="h-4 w-4" />
                          <span className="ml-3">{subItem.name}</span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          }

          return (
            <Link
              key={item.name}
              to={item.path}
              className={clsx(
                'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors hover:bg-teal-700',
                item.active && 'bg-teal-700'
              )}
            >
              <Icon className="h-5 w-5" />
              {!isCollapsed && <span className="ml-3">{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-teal-500">
        <button
          onClick={handleLogout}
          className="w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors hover:bg-teal-700 text-red-200 hover:text-white"
        >
          <LogOut className="h-5 w-5" />
          {!isCollapsed && <span className="ml-3">Log Out</span>}
        </button>
      </div>
    </div>
  )
}

export default PortalSidebar