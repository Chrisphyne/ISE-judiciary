import React, { useState, useEffect } from 'react'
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
  History,
  FileSearch,
  Gavel
} from 'lucide-react'
import { clsx } from 'clsx'
import { useAuth } from '../contexts/AuthContext'

const CitizenSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [casesExpanded, setCasesExpanded] = useState(false)
  const [caseManagementExpanded, setCaseManagementExpanded] = useState(false)
  const location = useLocation()
  const { logout, user } = useAuth()

  // Update CSS custom property for sidebar width
  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', isCollapsed ? '64px' : '256px')
  }, [isCollapsed])

  const getMenuItems = () => {
    const baseItems = [
      {
        name: 'Dashboard',
        icon: LayoutDashboard,
        path: '/dashboard',
        active: location.pathname === '/dashboard'
      }
    ]

    // Different menu items based on user role
    if (user?.role === 'citizen') {
      baseItems.push({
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
      })
    } else if (user?.role === 'judge' || user?.role === 'clerk' || user?.role === 'elder') {
      baseItems.push({
        name: 'Case Management',
        icon: Gavel,
        path: '/case-management',
        active: location.pathname.startsWith('/case-management'),
        hasSubmenu: true,
        expanded: caseManagementExpanded,
        onToggle: () => setCaseManagementExpanded(!caseManagementExpanded),
        submenu: [
          {
            name: 'Case Review',
            icon: FileSearch,
            path: '/case-management/review',
            active: location.pathname === '/case-management/review'
          },
          {
            name: 'Case History',
            icon: History,
            path: '/case-management/case-history',
            active: location.pathname === '/case-management/case-history'
          }
        ]
      })
    }

    baseItems.push(
      {
        name: 'Hearings',
        icon: Calendar,
        path: user?.role === 'judge' ? '/case-management/hearings' : '/hearings',
        active: location.pathname === '/hearings' || location.pathname === '/case-management/hearings'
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
    )

    return baseItems
  }

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  const menuItems = getMenuItems()

  return (
    <div className={`bg-teal-600 text-white flex flex-col h-screen transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Toggle Button */}
      <div className="border-b border-teal-500">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`hover:bg-teal-700 rounded-lg transition-colors ${isCollapsed ? 'p-3 w-full flex justify-center' : 'p-2'
          }`}
            
        >
          {isCollapsed ? <Menu className="h-6 w-6" /> : <X className="h-5 w-5" />}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className={`flex-1 px-4 py-6 space-y-2 overflow-y-auto${isCollapsed ? 'px-2' : 'px-4'}`}>
        {menuItems.map((item) => {
          const Icon = item.icon

          if (item.hasSubmenu) {
            return (
              <div key={item.name}>
                {isCollapsed ? (
                  // When collapsed, show main icon and submenu items as individual icons
                  <div className='space-y-2'>
                    {/* Main menu item icon */}
                    <div
                      className={clsx(
                        'flex items-center justify-center rounded-lg transition-colors hover:bg-teal-700 cursor-pointer',
                        'h-12 w-full',
                        item.active && 'bg-teal-700'
                      )}
                      title={item.name}
                    >
                      <Icon className="h-6 w-6" />
                    </div>

                    {/* Submenu items as individual icons */}
                    <div className="space-y-2">
                    {item.submenu.map((subItem) => {
                      const SubIcon = subItem.icon
                      return (
                        <Link
                          key={subItem.name}
                          to={subItem.path}
                          className={clsx(
                            'flex items-center justify-center rounded-lg transition-colors hover:bg-teal-700',
                            'h-12 w-full',
                            subItem.active && 'bg-teal-700'
                          )}
                          title={subItem.name}
                        >
                          <SubIcon className="h-6 w-6" />
                        </Link>
                      )
                    })}
                  </div>
                  </div>
                ) : (
                  // When expanded, show normal submenu structure
                  <>
                    <button
                      onClick={item.onToggle}
                      className={clsx(
                        'w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors hover:bg-teal-700',
                        item.active && 'bg-teal-700'
                      )}
                    >
                      <div className="flex items-center">
                        <Icon className="h-5 w-5" />
                        <span className="ml-3">{item.name}</span>
                      </div>
                      {item.expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>

                    {item.expanded && (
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
                  </>
                )}
              </div>
            )
          }

          // Regular menu items (no submenu)
          return (
            <Link
              key={item.name}
              to={item.path}
              className={clsx(
                'flex items-center text-sm font-medium rounded-lg transition-colors hover:bg-teal-700',
                item.active && 'bg-teal-700',
                isCollapsed ? 'justify-center h-12 w-full' : 'px-4 py-3'
              )}
              title={isCollapsed ? item.name : undefined}
            >
              <Icon className={isCollapsed ? 'h-6 w-6' : 'h-5 w-5'} />
              {!isCollapsed && <span className="ml-3">{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className={`border-t border-teal-500 ${isCollapsed ? 'p-2' : 'p-4'}`}>
        <button
          onClick={handleLogout}
          className={clsx(
            'w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors hover:bg-red-700 text-red-200 hover:text-white bg-red-900/20',
            isCollapsed && 'justify-center'
          )}
          title={isCollapsed ? 'Log Out' : undefined}
        >
          <LogOut className="h-5 w-5" />
          {!isCollapsed && <span className="ml-3">Log Out</span>}
        </button>
      </div>
    </div>
  )
}

export default CitizenSidebar
