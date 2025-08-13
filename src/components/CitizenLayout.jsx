import React from 'react'
import CitizenSidebar from './CitizenSidebar'
import CitizenHeader from './CitizenHeader'

const CitizenLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="fixed left-0 top-0 h-full z-40">
        <CitizenSidebar />
      </div>
      
      <div className="flex-1 flex flex-col transition-all duration-300" style={{ marginLeft: 'var(--sidebar-width, 256px)' }}>
        <CitizenHeader />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

export default CitizenLayout