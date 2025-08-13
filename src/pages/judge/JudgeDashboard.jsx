import React, { useState, useEffect } from 'react'
import { 
  Gavel, 
  Clock, 
  Calendar,
  CheckCircle,
  AlertCircle,
  FileText,
  Users
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import CaseService from '../../services/caseService'

const JudgeDashboard = () => {
  const { user } = useAuth()
  const [cases, setCases] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [casesResponse, statsResponse] = await Promise.all([
          CaseService.getCases({ limit: 10 }),
          CaseService.getCaseStats()
        ]);
        
        setCases(casesResponse.data.cases);
        setStats(statsResponse.data.summary);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'hearing scheduled':
        return 'bg-blue-500';
      case 'deliberation':
        return 'bg-orange-500';
      case 'verdict':
        return 'bg-green-500';
      case 'submitted':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-400';
    }
  };

  const hearingScheduled = stats?.scheduled_cases || 0;
  const awaitingJudgement = stats?.deliberation_cases || 0;
  const concluded = stats?.concluded_cases || 0;
  const totalAssigned = stats?.total_cases || 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome, {user?.role === 'judge' ? 'Hon. Justice' : ''} {user?.fullName || `${user?.firstName} ${user?.lastName}`}
        </h1>
        <p className="text-gray-600">
          Here's an overview of your assigned cases and judicial activities.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-teal-100 rounded-lg">
              <Gavel className="h-6 w-6 text-teal-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Assigned Cases</p>
              <p className="text-2xl font-bold text-gray-900">{totalAssigned}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Upcoming Hearings</p>
              <p className="text-2xl font-bold text-gray-900">{hearingScheduled}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Awaiting Judgement</p>
              <p className="text-2xl font-bold text-gray-900">{awaitingJudgement}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Concluded</p>
              <p className="text-2xl font-bold text-gray-900">{concluded}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Cases */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Case Assignments</h3>
        
        {cases.length > 0 ? (
          <div className="space-y-4">
            {cases.slice(0, 5).map((case_, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-teal-300 transition-colors cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{case_.case_number}</h4>
                    <p className="text-sm text-gray-600">{case_.description}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full text-white ${getStatusColor(case_.case_status)}`}>
                    {case_.case_status}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Type:</span>
                    <p className="font-medium">{case_.case_type}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Court:</span>
                    <p className="font-medium">{case_.court_station}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Date Filed:</span>
                    <p className="font-medium">{case_.date_submitted}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Hearing Mode:</span>
                    <p className="font-medium">{case_.mode_of_hearing}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Gavel className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assigned cases</h3>
            <p className="text-gray-600">You don't have any cases assigned at the moment.</p>
          </div>
        )}
      </div>

      {/* Statistics and Upcoming Hearings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Case Statistics</h3>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Cases Assigned:</span>
              <span className="font-medium">{totalAssigned}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Resolution Rate:</span>
              <span className="font-medium">
                {totalAssigned > 0 ? Math.round((concluded / totalAssigned) * 100) : 0}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Pending Decisions:</span>
              <span className="font-medium">{awaitingJudgement}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Hearings</h3>
          
          {cases.filter(c => c.case_status === 'Hearing Scheduled').length > 0 ? (
            <div className="space-y-3">
              {cases.filter(c => c.case_status === 'Hearing Scheduled').slice(0, 3).map((case_, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{case_.case_number}</p>
                    <p className="text-sm text-gray-600">{case_.case_type}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <Calendar className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600">No upcoming hearings</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JudgeDashboard;