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
  Gavel
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import CaseService from '../../services/caseService'

const ElderHearings = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('upcoming')

  useEffect(() => {
    const fetchElderCases = async () => {
      try {
        const response = await CaseService.getCases();
        const allCases = response.data.cases;
        
        // Filter cases where this elder is presiding
        const elderCases = allCases.filter(c => 
          c.presiding_elder && c.presiding_elder.includes(user?.lastName)
        );
        
        setCases(elderCases);
      } catch (error) {
        console.error('Error fetching elder cases:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchElderCases();
  }, [user?.lastName]);

  const upcomingHearings = cases.filter(c => 
    ['Hearing Scheduled', 'Under Review', 'Accepted'].includes(c.case_status)
  );

  const pastHearings = cases.filter(c => 
    ['Verdict', 'Dismissed', 'Deliberation'].includes(c.case_status)
  );

  const currentCases = activeTab === 'upcoming' ? upcomingHearings : pastHearings;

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

  const getModeColor = (mode) => {
    switch (mode?.toLowerCase()) {
      case 'virtual':
        return 'text-blue-600 bg-blue-100';
      case 'physical':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-purple-600 bg-purple-100';
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'hearing scheduled':
        return 'text-blue-600 bg-blue-100';
      case 'deliberation':
        return 'text-orange-600 bg-orange-100';
      case 'verdict':
        return 'text-green-600 bg-green-100';
      case 'dismissed':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const handleViewDetails = (caseData) => {
    navigate(`/case-management/case-details/${caseData.case_number}`, { 
      state: { caseData } 
    });
  };

  const handleJoinVirtualHearing = (caseData) => {
    // In a real app, this would open the virtual meeting link
    console.log('Joining virtual hearing for case:', caseData.case_number);
    alert(`Joining virtual hearing for case ${caseData.case_number}`);
  };

  const handleGetDirections = (caseData) => {
    // In a real app, this would open maps with directions
    console.log('Getting directions to:', caseData.court_station);
    alert(`Getting directions to ${caseData.court_station}`);
  };

  const handleViewJudgment = (caseData) => {
    // In a real app, this would open the judgment document
    console.log('Viewing judgment for case:', caseData.case_number);
    alert(`Viewing judgment for case ${caseData.case_number}`);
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
        <h1 className="text-2xl font-bold text-gray-900 mb-2">My Hearings</h1>
        <p className="text-gray-600">
          Overview of hearings where you serve as presiding elder
        </p>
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
                  <span>View All</span>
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
                              Case #{hearing.case_number}: {hearing.case_type} - {hearing.applicant_name} vs {hearing.respondent_name}
                            </h3>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getModeColor(hearing.mode_of_hearing)}`}>
                              {hearing.mode_of_hearing}
                            </span>
                          </div>
                          
                          <div className="text-sm text-gray-600 space-y-1">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-4 w-4" />
                                <span>Scheduled: {hearing.date_submitted} - 10:00 AM</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4" />
                              <span>Panel: Magistrate P. Mwangi, Elder K. Otieno, Clerk A. Wanjiru</span>
                            </div>

                            {hearing.mode_of_hearing?.toLowerCase() === 'physical' && (
                              <div className="flex items-center space-x-1">
                                <MapPin className="h-4 w-4" />
                                <span>Venue: {hearing.court_station}, Court Room 5</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        {hearing.mode_of_hearing?.toLowerCase() === 'virtual' ? (
                          <button
                            onClick={() => handleJoinVirtualHearing(hearing)}
                            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center space-x-2"
                          >
                            <Video className="h-4 w-4" />
                            <span>Join Virtual Hearing</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleGetDirections(hearing)}
                            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center space-x-2"
                          >
                            <MapPin className="h-4 w-4" />
                            <span>Get Directions</span>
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
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming hearings</h3>
                  <p className="text-gray-600">You don't have any scheduled hearings at the moment.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'past' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Past Hearings</h2>
                <button className="text-teal-600 hover:text-teal-700 font-medium text-sm flex items-center space-x-1">
                  <span>View All</span>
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
                              Case #{hearing.case_number}: {hearing.case_type} - {hearing.applicant_name} vs {hearing.respondent_name}
                            </h3>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(hearing.case_status)}`}>
                              {hearing.case_status}
                            </span>
                          </div>
                          
                          <div className="text-sm text-gray-600 space-y-1">
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>Heard: {hearing.date_submitted} - 09:00 AM</span>
                            </div>
                            
                            {hearing.case_status === 'Verdict' && (
                              <div className="flex items-center space-x-1">
                                <Gavel className="h-4 w-4" />
                                <span>Outcome: Judgment Delivered</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        {hearing.case_status === 'Verdict' && (
                          <button
                            onClick={() => handleViewJudgment(hearing)}
                            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center space-x-2"
                          >
                            <FileText className="h-4 w-4" />
                            <span>View Judgment</span>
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
                  <p className="text-gray-600">You haven't presided over any completed hearings yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ElderHearings;