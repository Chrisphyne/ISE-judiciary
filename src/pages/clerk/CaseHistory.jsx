import React, { useState, useEffect } from 'react'
import { 
  Search, 
  Filter,
  Calendar, 
  FileText,
  Gavel,
  Eye,
  Download,
  ChevronLeft,
  ChevronRight,
  User,
  MapPin,
  Clock
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import CaseService from '../../services/caseService'

const CaseHistory = () => {
  const { user } = useAuth()
  const [cases, setCases] = useState([])
  const [filteredCases, setFilteredCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const casesPerPage = 10
  // Get all unique case statuses and types for filtering
  const caseStatuses = ['all', 'Submitted', 'Under Review', 'Accepted', 'Hearing Scheduled', 'Reverted', 'Deliberation', 'Verdict', 'Dismissed']
  const caseTypes = ['all', 'Land', 'Family', 'Commercial', 'Environmental', 'Anti-Corruption and Economic Crimes', 'Employment']

  useEffect(() => {
    const fetchAllCases = async () => {
      try {
        const response = await CaseService.getCases()
        const allCases = response.data?.cases || []
        console.log('Loaded all cases for case history:', allCases)
        setCases(allCases)
        setFilteredCases(allCases)
      } catch (error) {
        console.error('Error fetching cases:', error)
        setCases([])
        setFilteredCases([])
      } finally {
        setLoading(false)
      }
    }

    fetchAllCases()
  }, [])

  // Filter cases based on search term, status, and type
  useEffect(() => {
    let filtered = cases

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(case_ => 
        case_.case_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        case_.applicant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        case_.respondent_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        case_.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(case_ => case_.case_status === statusFilter)
    }

    // Apply type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(case_ => case_.case_type === typeFilter)
    }

    setFilteredCases(filtered)
    setCurrentPage(1) // Reset to first page when filters change
  }, [cases, searchTerm, statusFilter, typeFilter])

  // Pagination logic
  const totalPages = Math.ceil(filteredCases.length / casesPerPage)
  const startIndex = (currentPage - 1) * casesPerPage
  const endIndex = startIndex + casesPerPage
  const currentCases = filteredCases.slice(startIndex, endIndex)
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800'
      case 'under review':
        return 'bg-yellow-100 text-yellow-800'
      case 'accepted':
        return 'bg-green-100 text-green-800'
      case 'hearing scheduled':
        return 'bg-purple-100 text-purple-800'
      case 'reverted':
        return 'bg-yellow-100 text-yellow-800'
      case 'deliberation':
        return 'bg-orange-100 text-orange-800'
      case 'verdict':
        return 'bg-green-100 text-green-800'
      case 'dismissed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (caseType) => {
    switch (caseType?.toLowerCase()) {
      case 'anti-corruption and economic crimes':
        return 'bg-red-100 text-red-800'
      case 'family':
        return 'bg-purple-100 text-purple-800'
      case 'commercial':
        return 'bg-blue-100 text-blue-800'
      case 'land':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleCaseView = (caseData) => {
    console.log('Viewing case details:', caseData.case_number)
    // In a real app, this would navigate to case details
    alert(`Viewing case details for ${caseData.case_number}`)
  }

  const handleCaseDownload = (caseData) => {
    console.log('Downloading case documents:', caseData.case_number)
    // In a real app, this would download case documents
    alert(`Downloading documents for case ${caseData.case_number}`)
  }

  const goToPage = (page) => {
    setCurrentPage(page)
  }

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Case History</h1>
            <p className="text-gray-600">
              Complete overview of all cases processed through the judiciary system
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">Total Cases: {filteredCases.length}</p>
            <p className="text-xs text-gray-500">Showing {currentCases.length} of {filteredCases.length}</p>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search cases..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 appearance-none"
            >
              {caseStatuses.map(status => (
                <option key={status} value={status}>
                  {status === 'all' ? 'All Statuses' : status}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="relative">
            <Gavel className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 appearance-none"
            >
              {caseTypes.map(type => (
                <option key={type} value={type}>
                  {type === 'all' ? 'All Types' : type}
                </option>
              ))}
            </select>
          </div>

          {/* Clear Filters */}
          <button
            onClick={() => {
              setSearchTerm('')
              setStatusFilter('all')
              setTypeFilter('all')
            }}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Cases Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Case</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parties</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type & Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Court Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentCases.length > 0 ? (
                currentCases.map((case_, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <FileText className="h-4 w-4 text-teal-600" />
                          <span className="text-sm font-medium text-gray-900">
                            {case_.case_number || 'N/A'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1 max-w-xs truncate">
                          {case_.description || 'No description'}
                        </p>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1">
                          <User className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-600">Applicant:</span>
                          <span className="text-xs font-medium text-gray-900">{case_.applicant_name || 'N/A'}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <User className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-600">Respondent:</span>
                          <span className="text-xs font-medium text-gray-900">{case_.respondent_name || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(case_.case_type)}`}>
                          {case_.case_type || 'N/A'}
                        </span>
                        <br />
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(case_.case_status)}`}>
                          {case_.case_status || 'Unknown'}
                        </span>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-900">{case_.court_station || 'N/A'}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-600">{case_.mode_of_hearing || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-900">{case_.date_submitted || 'N/A'}</span>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleCaseView(case_)}
                          className="p-1 text-gray-400 hover:text-teal-600 transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleCaseDownload(case_)}
                          className="p-1 text-gray-400 hover:text-teal-600 transition-colors"
                          title="Download Documents"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="space-y-2">
                      <Gavel className="h-12 w-12 text-gray-400 mx-auto" />
                      <h3 className="text-lg font-medium text-gray-900">No cases found</h3>
                      <p className="text-gray-600">
                        {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                          ? 'Try adjusting your search criteria'
                          : 'No cases have been processed yet'
                        }
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(endIndex, filteredCases.length)}</span> of{' '}
                  <span className="font-medium">{filteredCases.length}</span> results
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => goToPage(page)}
                    className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                      currentPage === page
                        ? 'z-10 bg-teal-50 border-teal-500 text-teal-600'
                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                
                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CaseHistory
