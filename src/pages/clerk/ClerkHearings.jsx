import React, { useState, useEffect } from 'react'
import { 
  Calendar, 
  Clock, 
  MapPin,
  Video,
  Users,
  Eye,
  ExternalLink,
  FileText,
  Gavel,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
  Search
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import CaseService from '../../services/caseService'

const ClerkHearings = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('upcoming')
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  useEffect(() => {
    const fetchAllCases = async () => {
      try {
        const response = await CaseService.getCases();
        const allCases = response.data?.cases || [];
        
        console.log('Loaded all cases for clerk hearings:', allCases);
        setCases(allCases);
      } catch (error) {
        console.error('Error fetching cases:', error);
        setCases([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAllCases();
  }, []);

  // Filter cases based on search and type
  const filteredCases = cases.filter(case_ => {
    const matchesSearch = !searchTerm || 
      case_.case_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      case_.applicant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      case_.respondent_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'all' || case_.case_type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const upcomingHearings = filteredCases.filter(c => 
    ['Hearing Scheduled', 'Accepted'].includes(c.case_status)
  );

  const pastHearings = filteredCases.filter(c => 
    ['Verdict', 'Dismissed', 'Deliberation'].includes(c.case_status)
  );

  const currentCases = activeTab === 'upcoming' ? upcomingHearings : pastHearings;

  const getModeIcon = (mode) => {
    switch (mode?.toLowerCase()) {
      case 'virtual':
        return <Video className="h-4 w-4 text-blue-600" />;
      case 'physical':
        return <MapPin className="h-4 w-4 text-green-600" />;
      case 'hybrid':
        return <Users className="h-4 w-4 text-purple-600" />;
      default:
        return <Users className="h-4 w-4 text-purple-600" />;
    }
  };

  const getModeColor = (mode) => {
    switch (mode?.toLowerCase()) {
      case 'virtual':
        return 'text-blue-600 bg-blue-100';
      case 'physical':
        return 'text-green-600 bg-green-100';
      case 'hybrid':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-purple-600 bg-purple-100';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'hearing scheduled':
        return 'text-blue-600 bg-blue-100';
      case 'accepted':
        return 'text-green-600 bg-green-100';
      case 'verdict':
        return 'text-green-600 bg-green-100';
      case 'dismissed':
        return 'text-red-600 bg-red-100';
      case 'deliberation':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'verdict':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'dismissed':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'hearing scheduled':
        return <Calendar className="h-4 w-4 text-blue-600" />;
      case 'deliberation':
        return <AlertCircle className="h-4 w-4 text-orange-600" />;
      default:
        return <Calendar className="h-4 w-4 text-gray-600" />;
    }
  };

  const getHearingDate = (caseData) => {
    // For upcoming hearings, show estimated date based on status
    if (caseData.case_status === 'Hearing Scheduled') {
      return 'June 25, 2025 - 10:00 AM';
    } else if (caseData.case_status === 'Accepted') {
      return 'July 15, 2025 - 2:00 PM';
    }
    
    // For past hearings, use the date_submitted as a proxy for hearing date
    const submittedDate = new Date(caseData.date_submitted);
    submittedDate.setMonth(submittedDate.getMonth() + 2); // Add 2 months for hearing
    return `${submittedDate.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })} - 9:00 AM`;
  };

  const handleViewDetails = (caseData) => {
    console.log('Viewing case details:', caseData.case_number);
    // Navigate to case review page for detailed view
    navigate('/case-management/review', { state: { selectedCase: caseData } });
  };

  const handleManageHearing = (caseData) => {
    console.log('Managing hearing for case:', caseData.case_number);
    alert(`Managing hearing setup for case ${caseData.case_number}`);
  };

  const handleReschedule = (caseData) => {
    console.log('Rescheduling hearing for case:', caseData.case_number);
    alert(`Rescheduling hearing for case ${caseData.case_number}`);
  };

  const handleViewRecord = (caseData) => {
    console.log('Viewing hearing record for case:', caseData.case_number);
    alert(`Viewing hearing record for case ${caseData.case_number}`);
  };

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
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Hearings Management</h1>
        <p className="text-gray-600">
          Overview and management of all court hearings - both upcoming and completed
        </p>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search hearings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 appearance-none"
            >
              <option value="all">All Case Types</option>
              <option value="Land">Land Disputes</option>
              <option value="Family">Family Matters</option>
              <option value="Commercial">Commercial</option>
              <option value="Environmental">Environmental</option>
              <option value="Anti-Corruption and Economic Crimes">Anti-Corruption</option>
            </select>
          </div>
          
          <button
            onClick={() => {
              setSearchTerm('');
              setTypeFilter('all');
            }}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'upcoming'
                  ? 'border-teal-500 text-teal-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Upcoming Hearings ({upcomingHearings.length})
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'past'
                  ? 'border-teal-500 text-teal-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Past Hearings ({pastHearings.length})
            </button>
          </nav>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {activeTab === 'upcoming' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Upcoming Hearings</h2>
                <button className="text-teal-600 hover:text-teal-700 font-medium text-sm flex items-center space-x-1">
                  <span>Hearing Schedule</span>
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>

              {upcomingHearings.length > 0 ? (
                <div className="space-y-4">
                  {upcomingHearings.map((hearing, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-6 hover:border-teal-300 transition-colors">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              Case #{hearing.case_number}: {hearing.case_type}
                            </h3>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(hearing.case_status)}`}>
                              {hearing.case_status}
                            </span>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getModeColor(hearing.mode_of_hearing)}`}>
                              {hearing.mode_of_hearing}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">{hearing.description}</p>
                          
                          <div className="text-sm text-gray-600 space-y-1">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-4 w-4" />
                                <span>Scheduled: {getHearingDate(hearing)}</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4" />
                              <span>Parties: {hearing.applicant_name} vs {hearing.respondent_name}</span>
                            </div>

                            <div className="flex items-center space-x-1">
                              <MapPin className="h-4 w-4" />
                              <span>Venue: {hearing.court_station}, {hearing.county}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleManageHearing(hearing)}
                          className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center space-x-2"
                        >
                          <Gavel className="h-4 w-4" />
                          <span>Manage Hearing</span>
                        </button>
                        
                        <button
                          onClick={() => handleReschedule(hearing)}
                          className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-2"
                        >
                          <Clock className="h-4 w-4" />
                          <span>Reschedule</span>
                        </button>
                        
                        <button
                          onClick={() => handleViewDetails(hearing)}
                          className="border border-teal-600 text-teal-600 px-4 py-2 rounded-lg hover:bg-teal-50 transition-colors flex items-center space-x-2"
                        >
                          <Eye className="h-4 w-4" />
                          <span>View Details</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming hearings</h3>
                  <p className="text-gray-600">All cases are either concluded or awaiting scheduling.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'past' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Past Hearings</h2>
                <button className="text-teal-600 hover:text-teal-700 font-medium text-sm flex items-center space-x-1">
                  <span>Generate Report</span>
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>

              {pastHearings.length > 0 ? (
                <div className="space-y-4">
                  {pastHearings.map((hearing, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-6 hover:border-teal-300 transition-colors">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              Case #{hearing.case_number}: {hearing.case_type}
                            </h3>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(hearing.case_status)}`}>
                              {hearing.case_status}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">{hearing.description}</p>
                          
                          <div className="text-sm text-gray-600 space-y-1">
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>Heard: {getHearingDate(hearing)}</span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4" />
                              <span>Parties: {hearing.applicant_name} vs {hearing.respondent_name}</span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(hearing.case_status)}
                              <span>
                                Outcome: {hearing.case_status === 'Verdict' ? 'Judgment delivered' : 
                                         hearing.case_status === 'Dismissed' ? 'Case dismissed' : 
                                         'Under deliberation'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        {hearing.case_status === 'Verdict' && (
                          <button
                            onClick={() => handleViewRecord(hearing)}
                            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center space-x-2"
                          >
                            <FileText className="h-4 w-4" />
                            <span>View Record</span>
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleViewDetails(hearing)}
                          className="border border-teal-600 text-teal-600 px-4 py-2 rounded-lg hover:bg-teal-50 transition-colors flex items-center space-x-2"
                        >
                          <Eye className="h-4 w-4" />
                          <span>View Details</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Gavel className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No past hearings</h3>
                  <p className="text-gray-600">No hearings have been completed yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClerkHearings;
