import React from 'react'
import { Info, Eye } from 'lucide-react'

const SignupHeader = () => {
  return (
    <header className="bg-mint-50 border-b border-mint-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left Section - Logo and Title */}
        <div className="flex items-center space-x-4">
          <img 
            src="/logo.svg" 
            alt="ISE Judiciary" 
            className="h-8 w-auto"
          />
          <div className="h-6 w-px bg-teal-300"></div>
          <h1 className="text-xl font-semibold text-teal-700">Sign Up</h1>
        </div>

        {/* Right Section - Action Icons */}
        <div className="flex items-center space-x-3">
          <button className="p-2 text-teal-600 hover:text-teal-700 hover:bg-teal-100 rounded-lg transition-colors">
            <Info className="h-5 w-5" />
          </button>
          <button className="p-2 text-teal-600 hover:text-teal-700 hover:bg-teal-100 rounded-lg transition-colors">
            <Eye className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  )
}

export default SignupHeader