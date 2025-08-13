import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Search, 
  Filter, 
  Plus, 
  FileText, 
  Calendar, 
  User,
  ChevronRight,
  Download,
  Loader,
  AlertCircle
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import caseService from '../services/caseService'

const Cases = () => {
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  })

  // Fetch cases from the API
  const fetchCases = async (page = 1) => {
    if (!user) return;

    try {
      setLoading(true)
      setError('')

      const params = {
        page: page.toString(),
        limit: pagination.limit.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(typeFilter !== 'all' && { case_type: typeFilter })
      };

      console.log('Fetching cases with params:', params);

      const data = await caseService.getCases(params)
      console.log('API response:', data);

      if (data.success) {
        setCases(data.data.cases)
        setPagination(data.data.pagination)
      } else {
        throw new Error(data.message || 'Failed to fetch cases');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setError(error.message || 'Failed to load cases. Please try again.');
    
    } finally {
      setLoading(false)
    }
  };

  // Fetch cases when component mounts or filters change
  useEffect(() => {
    if (user) {
      fetchCases(1);
    }
  }, [user?.id, statusFilter, typeFilter]); // Only re-run when user ID changes, not on every user object change

  // Debounced search effect
  useEffect(() => {
    if (!user) return;
    
    const timeoutId = setTimeout(() => {
      fetchCases(1);
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [searchTerm, user]);

  // Handle page change
  const handlePageChange = (newPage) => {
    fetchCases(newPage)
  }

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase()
    switch (statusLower) {
      case 'filed':
      case 'open':
        return 'badge badge-info'
      case 'under review':
      case 'pending':
      case 'review':
        return 'badge badge-warning'
      case 'assigned':
      case 'in progress':
        return 'badge badge-info'
      case 'hearing':
      case 'scheduled':
        return 'badge badge-warning'
      case 'resolved':
      case 'closed':
      case 'completed':
        return 'badge badge-success'
      case 'dismissed':
      case 'rejected':
        return 'badge badge-error'
      default:
        return 'badge'
    }
  }

  const getPriorityColor = (priority) => {
    const priorityLower = priority?.toLowerCase()
    switch (priorityLower) {
      case 'high':
      case 'urgent':
        return 'text-red-600 bg-red-100'
      case 'normal':
      case 'medium':
        return 'text-blue-600 bg-blue-100'
      case 'low':
        return 'text-green-600 bg-green-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  // Transform database case to display format
  const transformCase = (dbCase) => {
    return {
      id: dbCase.case_number,
      title: dbCase.description || `${dbCase.case_type} Case`,
      applicant: dbCase.applicant_name || 'Unknown',
      respondent: dbCase.respondent_name || 'Unknown',
      type: dbCase.case_type,
      status: dbCase.case_status,
      priority: 'Normal', // Default priority since it's not in DB
      dateSubmitted: dbCase.date_submitted ? new Date(dbCase.date_submitted).toLocaleDateString() : 'Unknown',
      nextHearing: null, // Would need to fetch from hearings table
      assignedJudge: dbCase.overseeing_judge || 'Not assigned',
      court: dbCase.court_station || 'Not specified',
      county: dbCase.county,
      region: dbCase.region,
      legalFee: dbCase.total_legal_fee || 0,
      witness: dbCase.witness_name,
      elder: dbCase.presiding_elder
    }
  }

  const filteredCases = cases.map(transformCase)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Case History</h1>
          <p className="text-gray-600 mt-1">
            {user?.role === 'citizen' 
              ? 'Your submitted cases and their current status'
              : 'Comprehensive case management and tracking'
            }
          </p>
        </div>
        
        <div className="mt-4 lg:mt-0 flex space-x-3">
          <button 
            className="btn-secondary flex items-center space-x-2"
            onClick={() => window.print()}
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          {user?.role !== 'citizen' && (
            <button className="btn-primary flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>New Case</span>
            </button>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
            <p className="text-red-800">{error}</p>
            <button 
              onClick={() => fetchCases(pagination.page)}
              className="ml-auto text-red-600 hover:text-red-800 underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by case number, description, or applicant name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
                disabled={loading}
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
              disabled={loading}
            >
              <option value="all">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Assigned">Assigned</option>
              <option value="Hearing">Hearing</option>
              <option value="Review">Under Review</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
              <option value="Dismissed">Dismissed</option>
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field"
              disabled={loading}
            >
              <option value="all">All Types</option>
              <option value="Commercial">Commercial</option>
              <option value="Family">Family</option>
              <option value="Land">Land</option>
              <option value="Employment">Employment</option>
              <option value="Criminal">Criminal</option>
              <option value="Civil">Civil</option>
              <option value="Constitutional">Constitutional</option>
              <option value="Administrative">Administrative</option>
            </select>
          </div>
        </div>
      </div>

      {/* Cases List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              Cases ({loading ? '...' : pagination.total})
            </h3>
            {loading && (
              <div className="flex items-center text-gray-500">
                <Loader className="h-4 w-4 animate-spin mr-2" />
                <span className="text-sm">Loading cases...</span>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <Loader className="h-8 w-8 text-gray-400 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">Loading your cases...</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredCases.map((case_) => (
              <Link
                key={case_.id}
                to={`/cases/${case_.id}`}
                className="block p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Case Header */}
                    <div className="flex items-center space-x-3 mb-3">
                      <FileText className="h-5 w-5 text-judiciary-600" />
                      <span className="text-sm font-medium text-judiciary-600">
                        {case_.id}
                      </span>
                      <span className={getStatusColor(case_.status)}>
                        {case_.status}
                      </span>
                      <span className={`badge ${getPriorityColor(case_.priority)}`}>
                        {case_.priority}
                      </span>
                    </div>

                    {/* Case Title */}
                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                      {case_.title}
                    </h4>

                    {/* Case Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Applicant:</span>
                        <br />
                        {case_.applicant}
                      </div>
                      <div>
                        <span className="font-medium">Respondent:</span>
                        <br />
                        {case_.respondent}
                      </div>
                      <div>
                        <span className="font-medium">Court:</span>
                        <br />
                        {case_.court}
                        {case_.county && (
                          <div className="text-xs text-gray-500 mt-1">
                            {case_.county} County
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="font-medium">Judge:</span>
                        <br />
                        {case_.assignedJudge}
                        {case_.elder && (
                          <div className="text-xs text-gray-500 mt-1">
                            Elder: {case_.elder}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional Details */}
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>Filed: {case_.dateSubmitted}</span>
                        </div>
                        {case_.nextHearing && (
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>Next Hearing: {case_.nextHearing}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">
                      {case_.type}
                    </span>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total} results
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm text-gray-700">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {!loading && filteredCases.length === 0 && (
          <div className="p-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {error ? 'Unable to load cases' : 'No cases found'}
            </h3>
            <p className="text-gray-600">
              {error 
                ? 'There was an error loading your cases. Please try again.'
                : user?.role === 'citizen'
                  ? 'You haven\'t submitted any cases yet.'
                  : 'No cases match your current filters.'
              }
            </p>
            {error && (
              <button 
                onClick={() => fetchCases(1)}
                className="mt-4 btn-primary"
              >
                Try Again
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Cases