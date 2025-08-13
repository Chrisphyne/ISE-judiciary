import React, { useState, useEffect } from 'react'
import { 
  FileText, 
  Clock, 
  Calendar,
  CheckCircle,
  AlertCircle,
  Users,
  Gavel
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import CaseService from '../../services/caseService'

const ClerkDashboard = () => {
  const { user } = useAuth()
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCasesData = async () => {
      try {
        // Fetch all cases from the database for clerk to process
        const response = await CaseService.getCases()
        const allCases = response.data?.cases || []
        console.log('Loaded cases from database for clerk:', allCases)
        setCases(allCases)
      } catch (error) {
        console.error('Error fetching cases from database:', error)
        setCases([])
      } finally {
        setLoading(false)
      }
    }

    if (user?.role) {
      fetchCasesData()
    }
  }, [user?.role])

  const getStatusColor = (status) => {
    if (!status) return 'bg-gray-400'
    
    switch (status.toLowerCase()) {
      case 'submitted':
        return 'bg-blue-500'
      case 'under review':
        return 'bg-yellow-500'
      case 'accepted':
        return 'bg-green-500'
      case 'hearing scheduled':
        return 'bg-purple-500'
      case 'deliberation':
        return 'bg-orange-500'
      case 'verdict':
        return 'bg-gray-500'
      case 'dismissed':
        return 'bg-red-500'
      default:
        return 'bg-gray-400'
    }
  }

  const newCases = cases.filter(c => c.case_status === 'Submitted').length
  const underReview = cases.filter(c => c.case_status === 'Under Review').length
  const scheduled = cases.filter(c => c.case_status === 'Hearing Scheduled').length
  const totalProcessed = cases.length

  const recentCases = cases.slice(0, 5)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome, {user?.fullName || `${user?.firstName} ${user?.lastName}`}
        </h1>
        <p className="text-gray-600">
          Here's an overview of case processing activities and administrative tasks.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">New Cases</p>
              <p className="text-2xl font-bold text-gray-900">{newCases}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Under Review</p>
              <p className="text-2xl font-bold text-gray-900">{underReview}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Scheduled</p>
              <p className="text-2xl font-bold text-gray-900">{scheduled}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Processed</p>
              <p className="text-2xl font-bold text-gray-900">{totalProcessed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Cases for Processing */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Cases for Processing</h3>
        
        {recentCases.length > 0 ? (
          <div className="space-y-4">
            {recentCases.map((case_, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-teal-300 transition-colors cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{case_.case_number || 'N/A'}</h4>
                    <p className="text-sm text-gray-600">{case_.description || 'No description available'}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full text-white ${getStatusColor(case_.case_status)}`}>
                    {case_.case_status || 'Unknown'}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Type:</span>
                    <p className="font-medium">{case_.case_type || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Court:</span>
                    <p className="font-medium">{case_.court_station || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Date Filed:</span>
                    <p className="font-medium">{case_.date_submitted || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Hearing Mode:</span>
                    <p className="font-medium">{case_.mode_of_hearing || 'N/A'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No cases to process</h3>
            <p className="text-gray-600">All cases are up to date.</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:border-teal-300 transition-colors text-left">
            <FileText className="h-8 w-8 text-teal-600 mb-2" />
            <h4 className="font-medium text-gray-900">Review New Cases</h4>
            <p className="text-sm text-gray-600">Process newly submitted cases</p>
          </button>
          
          <button className="p-4 border border-gray-200 rounded-lg hover:border-teal-300 transition-colors text-left">
            <Users className="h-8 w-8 text-teal-600 mb-2" />
            <h4 className="font-medium text-gray-900">Assign Judges</h4>
            <p className="text-sm text-gray-600">Assign cases to available judges</p>
          </button>
          
          <button className="p-4 border border-gray-200 rounded-lg hover:border-teal-300 transition-colors text-left">
            <Calendar className="h-8 w-8 text-teal-600 mb-2" />
            <h4 className="font-medium text-gray-900">Schedule Hearings</h4>
            <p className="text-sm text-gray-600">Set hearing dates and venues</p>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ClerkDashboard