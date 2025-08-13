import React, { useState, useEffect } from 'react'
import { 
  Calendar, 
  Clock, 
  Gavel, 
  FileText,
  MapPin,
  Video,
  Users,
  Filter
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import CaseService from '../../services/caseService'
import { useNavigate } from 'react-router-dom'

const JudgeHearings = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cases, setCases] = useState([])
  const [filteredCases, setFilteredCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('all')

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const response = await CaseService.getCases();
        setCases(response.data.cases);
        setFilteredCases(response.data.cases);
      } catch (error) {
        console.error('Error fetching cases:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCases();
  }, []);

  useEffect(() => {
    let filtered = cases;
    
    switch (activeFilter) {
      case 'upcoming':
        filtered = cases.filter(c => c.case_status === 'Hearing Scheduled');
        break;
      case 'awaiting':
        filtered = cases.filter(c => c.case_status === 'Deliberation');
        break;
      case 'concluded':
        filtered = cases.filter(c => ['Verdict', 'Dismissed'].includes(c.case_status));
        break;
      default:
        filtered = cases;
    }
    
    setFilteredCases(filtered);
  }, [activeFilter, cases]);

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

  const getModeIcon = (mode) => {
    switch (mode?.toLowerCase()) {
      case 'virtual':
        return <Video className="h-4 w-4 text-blue-600" />;
      case 'physical':
        return <MapPin className="h-4 w-4 text-green-600" />;
      default:
        return <Users className="h-4 w-4 text-purple-600" />;
    }
  };

  const handleCaseClick = (caseData) => {
    navigate(`/case-management/case-details/${caseData.case_number}`, { 
      state: { caseData } 
    });
  };

  const filterOptions = [
    { id: 'all', label: 'All Cases', count: cases.length },
    { id: 'upcoming', label: 'Upcoming Hearings', count: cases.filter(c => c.case_status === 'Hearing Scheduled').length },
    { id: 'awaiting', label: 'Awaiting Judgement', count: cases.filter(c => c.case_status === 'Deliberation').length },
    { id: 'concluded', label: 'Concluded', count: cases.filter(c => ['Verdict', 'Dismissed'].includes(c.case_status)).length }
  ];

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
        <h1 className="text-2xl font-bold text-gray-900 mb-2">My Hearings Dashboard</h1>
        <p className="text-gray-600">
          Overview of your assigned cases and hearing schedule
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-gray-400" />
          <div className="flex space-x-2">
            {filterOptions.map(option => (
              <button
                key={option.id}
                onClick={() => setActiveFilter(option.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeFilter === option.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label} ({option.count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCases.map((caseData, index) => (
          <div
            key={index}
            onClick={() => handleCaseClick(caseData)}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md hover:border-teal-300 transition-all cursor-pointer"
          >
            {/* Case Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {caseData.case_number}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {caseData.description}
                </p>
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(caseData.case_status)}`}>
                {caseData.case_status}
              </span>
            </div>

            {/* Case Type */}
            <div className="flex items-center space-x-2 mb-3">
              {getCaseTypeIcon(caseData.case_type)}
              <span className="text-sm font-medium text-gray-700">
                {caseData.case_type} Dispute
              </span>
            </div>

            {/* Hearing Info */}
            {caseData.case_status === 'Hearing Scheduled' && (
              <div className="flex items-center space-x-2 mb-3">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  Scheduled for: {caseData.date_submitted}
                </span>
              </div>
            )}

            {/* Mode and Court */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                {getModeIcon(caseData.mode_of_hearing)}
                <span className="text-sm text-gray-600">
                  {caseData.mode_of_hearing} Session
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  {caseData.court_station}
                </span>
              </div>
            </div>

            {/* Parties */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500 space-y-1">
                <div>
                  <span className="font-medium">Applicant:</span> {caseData.applicant_name}
                </div>
                <div>
                  <span className="font-medium">Respondent:</span> {caseData.respondent_name}
                </div>
              </div>
            </div>

            {/* Action Indicator */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                Click to review case details
              </span>
              <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
            </div>
          </div>
        ))}
      </div>

      {filteredCases.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Gavel className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No cases found
          </h3>
          <p className="text-gray-600">
            {activeFilter === 'all' 
              ? "You don't have any assigned cases at the moment."
              : `No cases match the "${filterOptions.find(f => f.id === activeFilter)?.label}" filter.`
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default JudgeHearings;