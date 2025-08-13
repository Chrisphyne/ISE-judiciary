import React, { useState, useEffect } from 'react'
import { 
  Calendar, 
  Clock, 
  Gavel, 
  FileText,
  MapPin,
  Users,
  Filter,
  Search,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Eye,
  BarChart3
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import CaseService from '../../services/caseService'

const CaseHistory = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cases, setCases] = useState([])
  const [filteredCases, setFilteredCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [casesPerPage] = useState(10)
  const [stats, setStats] = useState({
    totalCases: 0,
    resolvedCases: 0,
    averageResolutionTime: 0,
    casesByType: {},
    casesByStatus: {},
    monthlyTrends: []
  })

  useEffect(() => {
    const fetchCaseHistory = async () => {
      try {
        const response = await CaseService.getCases();
        const allCases = response.data.cases;
        
        // Filter cases for this judge
        const judgeCases = allCases.filter(c => 
          c.overseeing_judge && c.overseeing_judge.includes(user?.lastName)
        );
        
        setCases(judgeCases);
        setFilteredCases(judgeCases);
        calculateStats(judgeCases);
      } catch (error) {
        console.error('Error fetching case history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCaseHistory();
  }, [user?.lastName]);

  useEffect(() => {
    let filtered = cases;
    
    if (searchTerm) {
      filtered = filtered.filter(c => 
        c.case_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.applicant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.respondent_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.case_status === statusFilter);
    }
    
    if (typeFilter !== 'all') {
      filtered = filtered.filter(c => c.case_type === typeFilter);
    }
    
    setFilteredCases(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchTerm, statusFilter, typeFilter, cases]);

  const calculateStats = (caseData) => {
    const totalCases = caseData.length;
    const resolvedCases = caseData.filter(c => 
      ['Verdict', 'Dismissed'].includes(c.case_status)
    ).length;

    // Calculate case distribution by type
    const casesByType = caseData.reduce((acc, c) => {
      acc[c.case_type] = (acc[c.case_type] || 0) + 1;
      return acc;
    }, {});

    // Calculate case distribution by status
    const casesByStatus = caseData.reduce((acc, c) => {
      acc[c.case_status] = (acc[c.case_status] || 0) + 1;
      return acc;
    }, {});

    // Calculate monthly trends (simplified)
    const monthlyTrends = generateMonthlyTrends(caseData);

    setStats({
      totalCases,
      resolvedCases,
      averageResolutionTime: calculateAverageResolutionTime(caseData),
      casesByType,
      casesByStatus,
      monthlyTrends
    });
  };

  const calculateAverageResolutionTime = (caseData) => {
    const resolvedCases = caseData.filter(c => 
      ['Verdict', 'Dismissed'].includes(c.case_status)
    );
    
    if (resolvedCases.length === 0) return 0;
    
    // Simplified calculation - in real app, would use actual resolution dates
    return Math.floor(Math.random() * 60) + 30; // 30-90 days average
  };

  const generateMonthlyTrends = (caseData) => {
    // Simplified monthly trend data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(month => ({
      month,
      cases: Math.floor(Math.random() * 10) + 5,
      resolved: Math.floor(Math.random() * 8) + 2
    }));
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'hearing scheduled':
        return 'bg-blue-500 text-white';
      case 'deliberation':
        return 'bg-orange-500 text-white';
      case 'verdict':
        return 'bg-green-500 text-white';
      case 'dismissed':
        return 'bg-gray-500 text-white';
      default:
        return 'bg-gray-400 text-white';
    }
  };

  const getCaseTypeIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'land':
        return <MapPin className="h-4 w-4" />;
      case 'family':
        return <Users className="h-4 w-4" />;
      case 'commercial':
        return <FileText className="h-4 w-4" />;
      default:
        return <Gavel className="h-4 w-4" />;
    }
  };

  const handleCaseClick = (caseData) => {
    navigate(`/case-management/case-details/${caseData.case_number}`, { 
      state: { caseData } 
    });
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredCases.length / casesPerPage);
  const startIndex = (currentPage - 1) * casesPerPage;
  const endIndex = startIndex + casesPerPage;
  const currentCases = filteredCases.slice(startIndex, endIndex);

  const uniqueStatuses = [...new Set(cases.map(c => c.case_status))];
  const uniqueTypes = [...new Set(cases.map(c => c.case_type))];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Case History</h1>
        <p className="text-gray-600">
          Complete overview of cases you have overseen as presiding judge
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-teal-100 rounded-lg">
              <Gavel className="h-6 w-6 text-teal-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Cases</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalCases}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Resolved Cases</p>
              <p className="text-2xl font-bold text-gray-900">{stats.resolvedCases}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Clock className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg. Resolution</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageResolutionTime} days</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalCases > 0 ? Math.round((stats.resolvedCases / stats.totalCases) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Case Type Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cases by Type</h3>
          <div className="space-y-3">
            {Object.entries(stats.casesByType).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getCaseTypeIcon(type)}
                  <span className="text-sm font-medium text-gray-700">{type}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-teal-600 h-2 rounded-full" 
                      style={{ width: `${(count / stats.totalCases) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Case Status Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cases by Status</h3>
          <div className="space-y-3">
            {Object.entries(stats.casesByStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{status}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${(count / stats.totalCases) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="all">All Statuses</option>
            {uniqueStatuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="all">All Types</option>
            {uniqueTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <div className="text-sm text-gray-600 flex items-center">
            Showing {filteredCases.length} of {cases.length} cases
          </div>
        </div>
      </div>

      {/* Cases List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Case History</h3>
        </div>

        <div className="divide-y divide-gray-200">
          {currentCases.map((caseData, index) => (
            <div
              key={index}
              onClick={() => handleCaseClick(caseData)}
              className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    {getCaseTypeIcon(caseData.case_type)}
                    <span className="text-sm font-medium text-teal-600">
                      {caseData.case_number}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(caseData.case_status)}`}>
                      {caseData.case_status}
                    </span>
                  </div>

                  <h4 className="text-lg font-medium text-gray-900 mb-2">
                    {caseData.description}
                  </h4>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Type:</span>
                      <p>{caseData.case_type}</p>
                    </div>
                    <div>
                      <span className="font-medium">Applicant:</span>
                      <p>{caseData.applicant_name}</p>
                    </div>
                    <div>
                      <span className="font-medium">Respondent:</span>
                      <p>{caseData.respondent_name}</p>
                    </div>
                    <div>
                      <span className="font-medium">Date Filed:</span>
                      <p>{caseData.date_submitted}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <Eye className="h-4 w-4" />
                  </button>
                  <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredCases.length === 0 && (
          <div className="p-12 text-center">
            <Gavel className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No cases found</h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                ? 'Try adjusting your search criteria or filters.'
                : 'You haven\'t overseen any cases yet.'
              }
            </p>
          </div>
        )}

        {/* Pagination */}
        {filteredCases.length > 0 && totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredCases.length)} of {filteredCases.length} cases
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1 text-sm rounded-md ${
                      currentPage === page
                        ? 'bg-teal-600 text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseHistory;