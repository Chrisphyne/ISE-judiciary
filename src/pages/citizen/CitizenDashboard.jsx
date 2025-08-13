import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Clock, 
  Calendar,
  CheckCircle,
  Plus,
  Loader
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import CaseProgressTracker from '../../components/CaseProgressTracker';
import caseService from '../../services/caseService';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [allCases, setAllCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Calculate stats directly from allCases
  const stats = {
    total_cases: allCases.length,
    submitted_cases: allCases.filter(c => c.case_status === 'Submitted').length,
    under_review_cases: allCases.filter(c => c.case_status === 'Under Review').length,
    scheduled_cases: allCases.filter(c => c.case_status === 'Hearing Scheduled').length,
    resolved_cases: allCases.filter(c => c.case_status === 'Resolved').length
  };

  // Get recent cases (last 10, newest first)
  // With this properly sorted version:
  const recentCases = [...allCases]
  .sort((a, b) => {
  // Convert date strings to Date objects for proper comparison
    const dateA = new Date(a.date_submitted);
    const dateB = new Date(b.date_submitted);
  
  // Sort in descending order (newest first)
    return dateB - dateA;
  })
  .slice(0, 10); // Take the first 10 (which are now the most recent)


  // Get upcoming hearings
  const upcomingHearings = allCases.filter(c => c.case_status === 'Hearing Scheduled');

  // Fetch cases from the API
  const fetchCases = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError('');

      const data = await caseService.getCases({ citizen_id: user.id });
      console.log('Dashboard API response:', data);

      if (data.success) {
        setAllCases(data.data.cases);
      } else {
        throw new Error(data.message || 'Failed to fetch cases');
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      setError(error.message || 'Failed to load your cases. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch cases when component mounts
  useEffect(() => {
    if (user) {
      fetchCases();
    }
    
    // Check for success message from case submission
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear the message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
    }
  }, [user?.id]); // Only re-run when user ID changes, not on every user object change

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase();
    switch (statusLower) {
      case 'submitted':
        return 'bg-blue-500';
      case 'under review':
        return 'bg-yellow-500';
      case 'accepted':
        return 'bg-green-500';
      case 'hearing scheduled':
        return 'bg-purple-500';
      case 'deliberation':
        return 'bg-orange-500';
      case 'verdict':
        return 'bg-gray-500';
      default:
        return 'bg-gray-400';
    }
  };

  // Transform API case to dashboard format
  const transformCase = (dbCase) => {
    return {
      caseNumber: dbCase.case_number,
      title: dbCase.description || `${dbCase.case_type} Case`,
      description: dbCase.description,
      status: dbCase.case_status,
      stage: dbCase.case_stage || 'Submitted', // Default stage
      caseType: dbCase.case_type,
      filingFee: dbCase.filing_fee || 0,
      submittedAt: dbCase.date_submitted,
      hearingMode: dbCase.hearing_mode || 'In-person'
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-12 text-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center justify-center mb-4">
          <span className="font-medium">{error}</span>
        </div>
        <button 
          onClick={fetchCases}
          className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg flex items-center space-x-2 animate-pulse">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome back, {user?.fullName || `${user?.firstName} ${user?.lastName}`}
            </h1>
            <p className="text-gray-600">
              Here's an overview of your cases and upcoming activities.
            </p>
          </div>
          <Link
            to="/cases/create"
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Case</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-teal-100 rounded-lg">
              <Briefcase className="h-6 w-6 text-teal-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Cases</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_cases}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Clock className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Cases</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.submitted_cases + stats.under_review_cases + stats.scheduled_cases}
              </p>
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
              <p className="text-2xl font-bold text-gray-900">{stats.resolved_cases}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Cases with Progress Tracking */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Case Details</h3>
        
        {recentCases.length > 0 ? (
          <div className="space-y-6">
            {recentCases.slice(0, 3).map((dbCase, index) => {
              const case_ = transformCase(dbCase);
              return (
                <div key={index} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-medium text-gray-900">{case_.caseNumber}</h4>
                      <p className="text-sm text-gray-600">{case_.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{case_.description}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full text-white ${getStatusColor(case_.status)}`}>
                        {case_.status}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">{case_.stage}</p>
                    </div>
                  </div>
                  
                  {/* Progress Tracker for each case */}
                  <CaseProgressTracker 
                    caseStatus={case_.status} 
                    caseNumber={case_.caseNumber}
                  />

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-4">
                    <div>
                      <span className="text-gray-600">Type:</span>
                      <p className="font-medium">
                        {case_.caseType}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Filing Fee:</span>
                      <p className="font-medium">KES {case_.filingFee?.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Date Filed:</span>
                      <p className="font-medium">
                        {case_.submittedAt ? new Date(case_.submittedAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Hearing Mode:</span>
                      <p className="font-medium">{case_.hearingMode}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No cases found</h3>
            <p className="text-gray-600 mb-4">You haven't filed any cases yet.</p>
            <Link
              to="/cases/create"
              className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors inline-flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Create Your First Case</span>
            </Link>
          </div>
        )}
      </div>

      {/* Upcoming Hearings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Hearing Information</h3>
        
        {upcomingHearings.length > 0 ? (
          <div className="space-y-4">
            {upcomingHearings.map((dbCase, index) => {
              const case_ = transformCase(dbCase);
              return (
                <div key={index} className="flex items-center space-x-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <Calendar className="h-8 w-8 text-blue-600" />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{case_.caseNumber}</h4>
                    <p className="text-sm text-gray-600">
                      {case_.caseType} - {case_.title}
                    </p>
                    <p className="text-sm text-blue-600 font-medium">Mode: {case_.hearingMode}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">Scheduled</p>
                    <p className="text-xs text-gray-500">Check with court for date</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming hearings</h3>
            <p className="text-gray-600">You don't have any scheduled hearings at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CitizenDashboard;