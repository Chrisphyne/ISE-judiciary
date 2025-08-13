import React, { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  FileText, 
  Calendar, 
  Users, 
  MapPin,
  Clock,
  Download,
  Eye,
  CheckCircle,
  Bell,
  Maximize,
  X
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import CaseService from '../../services/caseService'

const CaseReview = () => {
  const { user } = useAuth()
  const [cases, setCases] = useState([])
  const [selectedCase, setSelectedCase] = useState(null)
  const [activeTab, setActiveTab] = useState('summary')
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  
  // Assignment form state
  const [assignedJudge, setAssignedJudge] = useState('')
  const [panelMembers, setPanelMembers] = useState([])
  const [hearingDate, setHearingDate] = useState('')
  const [hearingType, setHearingType] = useState('physical')
  const [courtStation, setCourtStation] = useState('')
  const [courtRoom, setCourtRoom] = useState('')
  const [isPopoutOpen, setIsPopoutOpen] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [showRevertModal, setShowRevertModal] = useState(false)
  const [scheduledHearingData, setScheduledHearingData] = useState(null)

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const response = await CaseService.getReviewQueue(filterType);
        setCases(response.data);
        if (response.data.length > 0) {
          setSelectedCase(response.data[0]);
        }
      } catch (error) {
        console.error('Error fetching cases:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCases();
  }, [filterType]);

  const filteredCases = cases.filter(case_ => {
    const matchesSearch = case_.case_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         case_.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const judges = [
    'Hon. Justice Omollo',
    'Hon. Justice Wanjiku', 
    'Hon. Justice Mwangi',
    'Hon. Justice Kiprotich'
  ];

  const courtStations = [
    'Nairobi High Court',
    'Milimani Law Courts',
    'Nakuru Law Courts',
    'Kisumu Law Courts',
    'Mombasa Law Courts'
  ];

  const courtRooms = {
    'Nairobi High Court': ['Courtroom 1A', 'Courtroom 1B', 'Courtroom 2A'],
    'Milimani Law Courts': ['Courtroom 3A', 'Courtroom 3B', 'Courtroom 4A'],
    'Nakuru Law Courts': ['Courtroom 5A', 'Courtroom 5B'],
    'Kisumu Law Courts': ['Courtroom 6A', 'Courtroom 6B'],
    'Mombasa Law Courts': ['Courtroom 7A', 'Courtroom 7B']
  };

  const handleCaseSelect = (case_) => {
    setSelectedCase(case_);
    // Reset form
    setAssignedJudge('');
    setPanelMembers([]);
    setHearingDate('');
    setHearingType('physical');
    setCourtStation('');
    setCourtRoom('');
  };

  const handleConfirmScheduling = async () => {
    if (!assignedJudge || !hearingDate) {
      alert('Please assign a judge and select a hearing date');
      return;
    }

    if ((hearingType === 'physical' || hearingType === 'hybrid') && (!courtStation || !courtRoom)) {
      alert('Please select court station and room for physical/hybrid hearing');
      return;
    }

    try {
      const hearingData = {
        assigned_judge: assignedJudge,
        hearing_date: hearingDate,
        hearing_type: hearingType,
        court_station: courtStation,
        court_room: courtRoom,
        case_status: 'Hearing Scheduled'
      };

      await CaseService.assignCase(selectedCase.case_number, hearingData);

      // Store hearing data for navigation
      setScheduledHearingData({
        ...hearingData,
        case_number: selectedCase.case_number,
        case_type: selectedCase.case_type,
        applicant_name: selectedCase.applicant_name
      });

      // Show success modal
      setShowSuccessModal(true);

      // Auto-hide modal after 5 seconds
      setTimeout(() => {
        setShowSuccessModal(false);
      }, 5000);
      
      // Remove case from queue
      setCases(prev => prev.filter(c => c.case_number !== selectedCase.case_number));
      setSelectedCase(cases.length > 1 ? cases[1] : null);
    } catch (error) {
      console.error('Error assigning case:', error);
      alert('Failed to assign case. Please try again.');
    }
  };

  const handleRequestMoreInfo = async () => {
    try {
      const response = await CaseService.revertCase(selectedCase.case_number, {
        case_status: 'Reverted',
        revert_reason: 'Insufficient information provided'
      });
      
      console.log('Revert response:', response);

      // Show revert modal
      setShowRevertModal(true);

      // Auto-hide modal after 5 seconds
      setTimeout(() => {
        setShowRevertModal(false);
      }, 5000);
      
      // Remove case from queue
      setCases(prev => prev.filter(c => c.case_number !== selectedCase.case_number));
      setSelectedCase(cases.length > 1 ? cases[1] : null);
    } catch (error) {
      console.error('Error reverting case:', error);
      alert(`Failed to revert case: ${error.message}. Please try again.`);
    }
  };

  const navigateToHearing = () => {
    // Close modal
    setShowSuccessModal(false);
    // Navigate to hearings page - you can implement this with React Router
    window.location.href = '/clerk/hearings';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-gray-50">
      {/* Left Panel - Cases Queue */}
      <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">New Case Submissions</h2>
          
          {/* Search and Filter */}
          <div className="space-y-3">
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
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="all">All Case Types</option>
              <option value="Land">Land</option>
              <option value="Family">Family</option>
              <option value="Commercial">Commercial</option>
              <option value="Environmental">Environmental</option>
              <option value="Anti-Corruption and Economic Crimes">Anti-Corruption</option>
            </select>
          </div>
        </div>

        {/* Cases List */}
        <div className="flex-1 overflow-y-auto">
          {filteredCases.map((case_, index) => (
            <div
              key={index}
              onClick={() => handleCaseSelect(case_)}
              className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                selectedCase && selectedCase.case_number === case_.case_number 
                  ? 'bg-teal-50 border-l-4 border-l-teal-500' 
                  : ''
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-medium text-gray-900">{case_.case_number}</h3>
                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                  {case_.case_status}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-2">{case_.case_type}</p>
              <p className="text-xs text-gray-500">
                Submitted: {case_.date_submitted}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel - Case Details and Actions */}
      <div className="flex-1 flex flex-col">
        {selectedCase ? (
          <>
            {/* Header */}
            <div className="bg-white border-b border-gray-200 p-4">
              <h1 className="text-xl font-semibold text-gray-900">
                Case Review: {selectedCase.case_number}
              </h1>
            </div>

            {/* Tabs */}
            <div className="bg-white border-b border-gray-200">
              <nav className="flex space-x-8 px-4">
                <button
                  onClick={() => setActiveTab('summary')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'summary'
                      ? 'border-teal-500 text-teal-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Case Summary Report
                </button>
                <button
                  onClick={() => setActiveTab('documents')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'documents'
                      ? 'border-teal-500 text-teal-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Uploaded Documents
                </button>
                
                {/* Pop-out Button */}
                <div className="ml-auto flex items-center">
                  <button
                    onClick={() => setIsPopoutOpen(true)}
                    className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    title="Open in full screen"
                  >
                    <Maximize className="h-4 w-4" />
                    <span>Full Screen</span>
                  </button>
                </div>
              </nav>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto bg-gray-50">
              <div className="p-6">
                {activeTab === 'summary' && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="space-y-6">
                      {/* Case Details */}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">CASE DETAILS</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-600">Case Number</label>
                            <p className="text-gray-900">{selectedCase.case_number}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Case Type</label>
                            <p className="text-gray-900">{selectedCase.case_type}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Date Submitted</label>
                            <p className="text-gray-900">{selectedCase.date_submitted}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Status</label>
                            <p className="text-gray-900">{selectedCase.case_status}</p>
                          </div>
                          <div className="col-span-2">
                            <label className="text-sm font-medium text-gray-600">Description</label>
                            <p className="text-gray-900">{selectedCase.description}</p>
                          </div>
                        </div>
                      </div>

                      {/* Applicant Details */}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">APPLICANT DETAILS</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-600">Name</label>
                            <p className="text-gray-900">{selectedCase.applicant_name}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">ID Number</label>
                            <p className="text-gray-900">{selectedCase.applicant_id}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Phone</label>
                            <p className="text-gray-900">{selectedCase.applicant_phone}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Email</label>
                            <p className="text-gray-900">{selectedCase.applicant_email}</p>
                          </div>
                        </div>
                      </div>

                      {/* Respondent Details */}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">RESPONDENT DETAILS</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-600">Name</label>
                            <p className="text-gray-900">{selectedCase.respondent_name}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">ID Number</label>
                            <p className="text-gray-900">{selectedCase.respondent_id}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Phone</label>
                            <p className="text-gray-900">{selectedCase.respondent_phone}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Email</label>
                            <p className="text-gray-900">{selectedCase.respondent_email}</p>
                          </div>
                        </div>
                      </div>

                      {/* Applicant Residence Information */}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">APPLICANT RESIDENCE INFORMATION</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-600">County</label>
                            <p className="text-gray-900">{selectedCase.applicant_county || 'Not provided'}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Sub-County</label>
                            <p className="text-gray-900">{selectedCase.applicant_sub_county || 'Not provided'}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Location</label>
                            <p className="text-gray-900">{selectedCase.applicant_location || 'Not provided'}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Postal Address</label>
                            <p className="text-gray-900">{selectedCase.applicant_postal_address || 'Not provided'}</p>
                          </div>
                        </div>
                      </div>

                      {/* Payment Information */}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">PAYMENT INFORMATION</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-600">Amount Paid</label>
                            <p className="text-gray-900">{selectedCase.amount_paid ? `KES ${selectedCase.amount_paid}` : 'Not provided'}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Payment Method</label>
                            <p className="text-gray-900">{selectedCase.payment_method || 'Not provided'}</p>
                          </div>
                          <div className="col-span-2">
                            <label className="text-sm font-medium text-gray-600">Transaction Code/Reference</label>
                            <p className="text-gray-900">{selectedCase.transaction_reference || 'Not provided'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'documents' && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Supporting Documents</h3>
                    
                    <div className="space-y-3">
                      {[
                        { name: 'Statement of Claim.pdf', size: '2.4 MB', type: 'Legal Document' },
                        { name: 'Supporting Evidence.pdf', size: '1.8 MB', type: 'Evidence' },
                        { name: 'ID Copy - Applicant.pdf', size: '856 KB', type: 'Identity Document' },
                        { name: 'ID Copy - Respondent.pdf', size: '742 KB', type: 'Identity Document' }
                      ].map((doc, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <FileText className="h-8 w-8 text-red-500" />
                            <div>
                              <p className="font-medium text-gray-900">{doc.name}</p>
                              <p className="text-sm text-gray-500">{doc.type} • {doc.size}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button className="p-2 text-gray-400 hover:text-gray-600">
                              <Eye className="h-4 w-4" />
                            </button>
                            <button className="p-2 text-gray-400 hover:text-gray-600">
                              <Download className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Persistent Action Panel */}
            <div className="bg-white border-t border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Scheduling & Assignment</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Judicial Assignment */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Judicial Assignment</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">Judicial Division</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      >
                        <option value="">Select judicial division...</option>
                        <option value="commercial">Commercial Division</option>
                        <option value="family">Family Division</option>
                        <option value="land">Land and Environment Division</option>
                        <option value="constitutional">Constitutional and Human Rights Division</option>
                        <option value="criminal">Criminal Division</option>
                        <option value="civil">Civil Division</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">Assign Judge</label>
                      <select
                        value={assignedJudge}
                        onChange={(e) => setAssignedJudge(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      >
                        <option value="">Select a judge...</option>
                        {judges.map(judge => (
                          <option key={judge} value={judge}>{judge}</option>
                        ))}
                      </select>
                    </div>
                    
                    {(hearingType === 'physical' || hearingType === 'hybrid') && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">Court Station</label>
                          <select
                            value={courtStation}
                            onChange={(e) => {
                              setCourtStation(e.target.value);
                              setCourtRoom('');
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                          >
                            <option value="">Select court station...</option>
                            {courtStations.map(station => (
                              <option key={station} value={station}>{station}</option>
                            ))}
                          </select>
                        </div>
                        
                        {courtStation && (
                          <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Court Room</label>
                            <select
                              value={courtRoom}
                              onChange={(e) => setCourtRoom(e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                            >
                              <option value="">Select court room...</option>
                              {courtRooms[courtStation]?.map(room => (
                                <option key={room} value={room}>{room}</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Hearing Schedule */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Hearing Schedule</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">Select Hearing Date</label>
                      <input
                        type="date"
                        value={hearingDate}
                        onChange={(e) => setHearingDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">Hearing Type</label>
                      <div className="flex flex-col space-y-2">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            value="physical"
                            checked={hearingType === 'physical'}
                            onChange={(e) => setHearingType(e.target.value)}
                            className="mr-2"
                          />
                          Physical Session
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            value="virtual"
                            checked={hearingType === 'virtual'}
                            onChange={(e) => setHearingType(e.target.value)}
                            className="mr-2"
                          />
                          Virtual-Only Session
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            value="hybrid"
                            checked={hearingType === 'hybrid'}
                            onChange={(e) => setHearingType(e.target.value)}
                            className="mr-2"
                          />
                          Hybrid Session
                        </label>
                      </div>
                    </div>


                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={handleRequestMoreInfo}
                  className="bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600 transition-colors flex items-center space-x-2"
                >
                  <Bell className="h-4 w-4" />
                  <span>Request More Info</span>
                </button>
                <button
                  onClick={handleConfirmScheduling}
                  className="bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700 transition-colors flex items-center space-x-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Confirm and Schedule Hearing</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Case Selected</h3>
              <p className="text-gray-600">Select a case from the queue to review and assign</p>
            </div>
          </div>
        )}
      </div>

      {/* Full Screen Pop-out Modal */}
      {isPopoutOpen && selectedCase && (
        <div className="fixed inset-0 z-50 bg-white">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">
              Case Review: {selectedCase.case_number} (Full Screen)
            </h1>
            <button
              onClick={() => setIsPopoutOpen(false)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Close full screen"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="bg-white border-b border-gray-200">
            <nav className="flex space-x-8 px-4">
              <button
                onClick={() => setActiveTab('summary')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'summary'
                    ? 'border-teal-500 text-teal-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Case Summary Report
              </button>
              <button
                onClick={() => setActiveTab('documents')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'documents'
                    ? 'border-teal-500 text-teal-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Uploaded Documents
              </button>
            </nav>
          </div>

          {/* Full Screen Content */}
          <div className="flex-1 overflow-y-auto bg-gray-50 h-screen">
            <div className="p-8">
              {activeTab === 'summary' && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                  <div className="space-y-8">
                    {/* Case Details */}
                    <div>
                      <h3 className="text-2xl font-semibold text-gray-900 mb-6">CASE DETAILS</h3>
                      <div className="grid grid-cols-3 gap-6">
                        <div>
                          <label className="text-sm font-medium text-gray-600">Case Number</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.case_number}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Case Type</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.case_type}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Date Submitted</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.date_submitted}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Status</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.case_status}</p>
                        </div>
                        <div className="col-span-3">
                          <label className="text-sm font-medium text-gray-600">Description</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.description}</p>
                        </div>
                      </div>
                    </div>

                    {/* Applicant Details */}
                    <div>
                      <h3 className="text-2xl font-semibold text-gray-900 mb-6">APPLICANT DETAILS</h3>
                      <div className="grid grid-cols-3 gap-6">
                        <div>
                          <label className="text-sm font-medium text-gray-600">Name</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.applicant_name}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">ID Number</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.applicant_id}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Phone</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.applicant_phone}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Email</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.applicant_email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Respondent Details */}
                    <div>
                      <h3 className="text-2xl font-semibold text-gray-900 mb-6">RESPONDENT DETAILS</h3>
                      <div className="grid grid-cols-3 gap-6">
                        <div>
                          <label className="text-sm font-medium text-gray-600">Name</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.respondent_name}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">ID Number</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.respondent_id}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Phone</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.respondent_phone}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Email</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.respondent_email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Applicant Residence Information */}
                    <div>
                      <h3 className="text-2xl font-semibold text-gray-900 mb-6">APPLICANT RESIDENCE INFORMATION</h3>
                      <div className="grid grid-cols-3 gap-6">
                        <div>
                          <label className="text-sm font-medium text-gray-600">County</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.applicant_county || 'Not provided'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Sub-County</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.applicant_sub_county || 'Not provided'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Location</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.applicant_location || 'Not provided'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Postal Address</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.applicant_postal_address || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Payment Information */}
                    <div>
                      <h3 className="text-2xl font-semibold text-gray-900 mb-6">PAYMENT INFORMATION</h3>
                      <div className="grid grid-cols-3 gap-6">
                        <div>
                          <label className="text-sm font-medium text-gray-600">Amount Paid</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.amount_paid ? `KES ${selectedCase.amount_paid}` : 'Not provided'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Payment Method</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.payment_method || 'Not provided'}</p>
                        </div>
                        <div className="col-span-3">
                          <label className="text-sm font-medium text-gray-600">Transaction Code/Reference</label>
                          <p className="text-lg text-gray-900 mt-1">{selectedCase.transaction_reference || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'documents' && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                  <h3 className="text-2xl font-semibold text-gray-900 mb-6">Supporting Documents</h3>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {[
                      { name: 'Statement of Claim.pdf', size: '2.4 MB', type: 'Legal Document' },
                      { name: 'Supporting Evidence.pdf', size: '1.8 MB', type: 'Evidence' },
                      { name: 'ID Copy - Applicant.pdf', size: '856 KB', type: 'Identity Document' },
                      { name: 'ID Copy - Respondent.pdf', size: '742 KB', type: 'Identity Document' }
                    ].map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow">
                        <div className="flex items-center space-x-4">
                          <FileText className="h-10 w-10 text-red-500" />
                          <div>
                            <p className="font-medium text-gray-900 text-lg">{doc.name}</p>
                            <p className="text-sm text-gray-500">{doc.type} • {doc.size}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <button className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="Preview">
                            <Eye className="h-5 w-5" />
                          </button>
                          <button className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="Download">
                            <Download className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && scheduledHearingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Hearing Successfully Scheduled!
              </h3>
              <div className="text-sm text-gray-600 mb-6 space-y-2">
                <p>Case <span className="font-medium">{scheduledHearingData.case_number}</span> has been approved and scheduled for hearing.</p>
                <p>Judge <span className="font-medium">{scheduledHearingData.assigned_judge}</span> has been assigned.</p>
                <p>Hearing Date: <span className="font-medium">{scheduledHearingData.hearing_date}</span></p>
                <p className="text-green-600 font-medium">✓ Applicant notified</p>
                <p className="text-green-600 font-medium">✓ Judge notified</p>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={navigateToHearing}
                  className="flex-1 px-4 py-2 text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
                >
                  View Hearing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Revert Modal */}
      {showRevertModal && selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-yellow-100 rounded-full flex items-center justify-center">
                <Bell className="h-8 w-8 text-yellow-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Case Reverted for More Information
              </h3>
              <div className="text-sm text-gray-600 mb-6 space-y-2">
                <p>Case <span className="font-medium">{selectedCase.case_number}</span> has been reverted back to the applicant.</p>
                <p>The applicant will be requested to provide additional information or documentation.</p>
                <p className="text-yellow-600 font-medium">⚠ Applicant will be notified to resubmit</p>
              </div>
              <button
                onClick={() => setShowRevertModal(false)}
                className="w-full px-4 py-2 text-white bg-yellow-500 hover:bg-yellow-600 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseReview;