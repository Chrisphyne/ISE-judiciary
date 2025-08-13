import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  X, 
  Upload, 
  FileText, 
  Check,
  Info,
  Trash2,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import Sidebar from '../../components/CitizenSidebar';

// Get the current host and determine the API URL
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    const base = import.meta.env.VITE_API_URL.trim();
    const isLocalEnvBase = /localhost|127\.0\.0\.1/.test(base);
    const currentHost = window.location.hostname;
    if (isLocalEnvBase && currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
      return `http://${currentHost}:7100/api`;
    }
    return base.endsWith('/api') ? base : `${base.replace(/\/+$/, '')}/api`;
  }
  
  // If we're accessing via network IP, use the same IP for API calls
  const currentHost = window.location.hostname;
  if (currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
    return `http://${currentHost}:7100/api`;
  }
  
  // Default to localhost for local development
  return 'http://localhost:7100/api';
};


const CaseSubmission = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('') // Add missing error state
  // Form data state
  const [caseDetails, setCaseDetails] = useState({
    title: '',
    description: '',
    caseType: '',
    hearingMode: ''
  })
  const [customCaseType, setCustomCaseType] = useState('')
  const [submittedCaseNumber, setSubmittedCaseNumber] = useState('')
  const [pendingCaseNumber, setPendingCaseNumber] = useState('')
  const [respondents, setRespondents] = useState([])
  const [witnesses, setWitnesses] = useState([])
  const [documents, setDocuments] = useState([])

  // Current form states for adding respondents/witnesses
  const [currentRespondent, setCurrentRespondent] = useState({
    fullName: '',
    idNumber: '',
    phone: '',
    email: ''
  })

  const [currentWitness, setCurrentWitness] = useState({
    fullName: '',
    relationship: '',
    phone: '',
    email: ''
  })

  const steps = [
    { id: 1, name: 'Case Details', completed: false },
    { id: 2, name: 'Respondents', completed: false },
    { id: 3, name: 'Witnesses', completed: false },
    { id: 4, name: 'Documents', completed: false },
    { id: 5, name: 'Review', completed: false },
    { id: 6, name: 'Submission', completed: false }
  ]
  const caseTypes = [
    'Land Dispute',
    'Family Matter',
    'Commercial Dispute',
    'Employment Issue',
    'Environmental Concern',
    'Anti-Corruption Case',
    'Others'
  ]

  const hearingModes = [
    'Physical Session',
    'Virtual Session',
    'Hybrid Session'
  ]

  const relationships = [
    'Friend',
    'Family Member',
    'Colleague',
    'Neighbor',
    'Professional Contact',
    'Other'
  ]

  // Step validation
  const isStepValid = (step) => {
    switch (step) {
      case 1:
        const basicRequirements = caseDetails.title && caseDetails.description && caseDetails.caseType && caseDetails.hearingMode
        const customTypeRequirement = caseDetails.caseType === 'Others' ? customCaseType.trim() : true
        return basicRequirements && customTypeRequirement
      case 2:
        return respondents.length > 0
      case 3:
        return true // Witnesses are optional
      case 4:
        return documents.length > 0
      case 5:
        return true
      default:
        return false
    }
  }
  const handleNext = () => {
    if (isStepValid(currentStep)) {
      const nextStep = Math.min(currentStep + 1, 6)

      // Generate case number when reaching step 6 (submission stage)
      if (nextStep === 6 && !pendingCaseNumber) {
        const caseNumber = `JUD-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`
        setPendingCaseNumber(caseNumber)
      }

      setCurrentStep(nextStep)
    }
  }

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  const handleAddRespondent = () => {
    if (currentRespondent.fullName && currentRespondent.idNumber) {
      setRespondents([...respondents, { ...currentRespondent, id: Date.now() }])
      setCurrentRespondent({ fullName: '', idNumber: '', phone: '', email: '' })
    }
  }

  const handleRemoveRespondent = (id) => {
    setRespondents(respondents.filter(r => r.id !== id))
  }
  const handleAddWitness = () => {
    if (currentWitness.fullName?.trim() && currentWitness.relationship?.trim()) {
      setWitnesses([...witnesses, { ...currentWitness, id: Date.now() }])
      setCurrentWitness({ fullName: '', relationship: '', phone: '', email: '' })
    }
  }

  const handleRemoveWitness = (id) => {
    setWitnesses(witnesses.filter(w => w.id !== id))
  }

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files)

    // Create temporary document entries with uploading status
    const tempDocuments = files.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      type: file.type,
      file: file,
      uploading: true
    }))

    // Add temporary documents to state
    setDocuments([...documents, ...tempDocuments])

    // Upload each file to the server
    for (const doc of tempDocuments) {
      try {
        const formData = new FormData()
        formData.append('documents', doc.file)
        formData.append('document_type', 'Supporting Document')

        // If we have a case number, upload to that case
        // Otherwise, we'll upload the files when creating the case
        if (pendingCaseNumber) {
          const apiUrl = getApiBaseUrl();
          const response = await fetch(`${apiUrl}/cases/${pendingCaseNumber}/documents`, {
            method: 'POST',
            credentials: 'include',
            body: formData
          })

          const data = await response.json()

          if (response.ok && data.success) {
            // Get current host for file URL
            const currentHost = window.location.hostname;
            const apiHost = currentHost !== 'localhost' && currentHost !== '127.0.0.1' 
              ? currentHost 
              : 'localhost';
            
            // Update document with uploaded status and file path
            setDocuments(prev => prev.map(d => 
              d.id === doc.id 
                ? { 
                    ...d, 
                    uploading: false, 
                    uploaded: true,
                    filePath: data.data.file_path || 'uploads/documents',
                    fileUrl: data.data.file_url || `http://${apiHost}:7100/uploads/documents/${doc.name}`
                  } 
                : d
            ))
          } else {
            throw new Error(data.message || 'Failed to upload document')
          }
        } else {
          // If no case number yet, just mark as ready for upload when case is created
          setDocuments(prev => prev.map(d => 
            d.id === doc.id 
              ? { 
                  ...d, 
                  uploading: false, 
                  readyForUpload: true
                } 
              : d
          ))
        }
      } catch (error) {
        console.error(`Error uploading document ${doc.name}:`, error)

        // Update document with error status
        setDocuments(prev => prev.map(d => 
          d.id === doc.id 
            ? { ...d, uploading: false, error: error.message } 
            : d
        ))
      }
    }
  }

  const handleRemoveDocument = (id) => {
    setDocuments(documents.filter(d => d.id !== id))
  }
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleSubmitCase = async () => {
    setLoading(true)
    try {
      // Check if any documents are still uploading
      const stillUploading = documents.some(doc => doc.uploading);
      if (stillUploading) {
        setError('Please wait for all documents to finish uploading');
        setLoading(false);
        return;
      }

      // Use the pre-generated case number or generate a new one
      const caseNumber = pendingCaseNumber || `JUD-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;

      // Prepare case data for API
      const apiCaseData = {
        case_type: caseDetails.caseType === 'Others' ? customCaseType : caseDetails.caseType,
        description: caseDetails.description,
        court_station: 'Local Court', // Default value
        county: user?.county || 'Default County',
        region: 'Central', // Default value
        judicial_division: 'General', // Default value
        applicant_name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.fullName,
        applicant_id: user?.idNumber,
        applicant_phone: user?.phone,
        applicant_email: user?.email,
        respondent_name: respondents.length > 0 ? respondents[0].fullName : '',
        respondent_id: respondents.length > 0 ? respondents[0].idNumber : '',
        respondent_phone: respondents.length > 0 ? respondents[0].phone : '',
        respondent_email: respondents.length > 0 ? respondents[0].email : '',
        witness_name: witnesses.length > 0 ? witnesses[0].fullName : '',
        witness_id: '',
        witness_phone: witnesses.length > 0 ? witnesses[0].phone : '',
        witness_email: witnesses.length > 0 ? witnesses[0].email : ''
      };

      // Create FormData for API request
      const formData = new FormData();

      // Add case data to FormData
      Object.keys(apiCaseData).forEach(key => {
        if (apiCaseData[key]) {
          formData.append(key, apiCaseData[key]);
        }
      });

      // Add documents that are ready for upload
      const docsToUpload = documents.filter(doc => doc.readyForUpload && !doc.uploaded);
      docsToUpload.forEach(doc => {
        formData.append('documents', doc.file);
        formData.append('document_type', 'Supporting Document');
      });

      // Submit case to API
      const apiUrl = getApiBaseUrl();
      const response = await fetch(`${apiUrl}/cases`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const apiResponse = await response.json();

      if (!response.ok) {
        throw new Error(apiResponse.message || 'Failed to submit case');
      }

      // Get the case number from the API response or use the pre-generated one
      const finalCaseNumber = apiResponse.data?.case_number || caseNumber;
      setSubmittedCaseNumber(finalCaseNumber);

      // Create a lightweight version of the case data for localStorage
      const caseData = {
        caseNumber: finalCaseNumber,
        ...caseDetails,
        caseType: caseDetails.caseType === 'Others' ? customCaseType : caseDetails.caseType,
        respondents,
        witnesses,
        // Only store document metadata, not the actual files
        documents: documents.map(d => ({ 
          name: d.name, 
          size: d.size, 
          type: d.type,
          filePath: d.filePath,
          fileUrl: d.fileUrl,
          uploaded: d.uploaded || false
        })),
        submittedBy: user,
        submittedAt: new Date().toISOString(),
        status: 'Submitted',
        stage: 'Case Review'
      };

      // Store case data in localStorage for offline access
      try {
        localStorage.setItem(`case_${finalCaseNumber}`, JSON.stringify(caseData));

        // Add to user cases array for dashboard
        const existingCases = JSON.parse(localStorage.getItem('userCases') || '[]');
        existingCases.push(caseData);
        localStorage.setItem('userCases', JSON.stringify(existingCases));
      } catch (storageError) {
        console.error('localStorage error in case submission:', storageError);
        // Continue without localStorage - case data will be passed to dashboard via navigation state
        console.log('Continuing without localStorage - case data will be passed to dashboard via navigation state');
      }

      console.log('Case submitted successfully, navigating to dashboard...');

      // Move to the success step
      setCurrentStep(7);
      setLoading(false);

      // Automatically navigate to dashboard after a short delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);

    } catch (error) {
      console.error('Error submitting case:', error);
      setError(`Failed to submit case: ${error.message}`);
      setLoading(false);
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Case Details</h3>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Case Title *
                  <Info className="inline h-4 w-4 ml-1 text-gray-400" />
                </label>
                <input
                  type="text"
                  value={caseDetails.title}
                  onChange={(e) => setCaseDetails({...caseDetails, title: e.target.value})}
                  placeholder="Enter a title for your case"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Case Description *
                  <Info className="inline h-4 w-4 ml-1 text-gray-400" />
                </label>
                <textarea
                  value={caseDetails.description}
                  onChange={(e) => setCaseDetails({...caseDetails, description: e.target.value})}
                  placeholder="Provide a detailed description of your case"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Case Type *
                    <Info className="inline h-4 w-4 ml-1 text-gray-400" />
                  </label>                  <select
                    value={caseDetails.caseType}
                    onChange={(e) => {
                      setCaseDetails({...caseDetails, caseType: e.target.value})
                      if (e.target.value !== 'Others') {
                        setCustomCaseType('')
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">Select an option</option>
                    {caseTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>

                  {caseDetails.caseType === 'Others' && (
                    <div className="mt-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Please specify case type *
                      </label>
                      <input
                        type="text"
                        value={customCaseType}
                        onChange={(e) => setCustomCaseType(e.target.value)}
                        placeholder="Enter your specific case type"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Hearing Mode *
                    <Info className="inline h-4 w-4 ml-1 text-gray-400" />
                  </label>
                  <select
                    value={caseDetails.hearingMode}
                    onChange={(e) => setCaseDetails({...caseDetails, hearingMode: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">Select an option</option>
                    {hearingModes.map(mode => (
                      <option key={mode} value={mode}>{mode}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Respondent Details</h3>
              <span className="text-sm text-gray-500">{respondents.length} Respondents Added</span>
            </div>

            <div className="space-y-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">Add a Respondent</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={currentRespondent.fullName}
                      onChange={(e) => setCurrentRespondent({...currentRespondent, fullName: e.target.value})}
                      placeholder="Enter respondent's full name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">ID/Passport Number *</label>
                    <input
                      type="text"
                      value={currentRespondent.idNumber}
                      onChange={(e) => setCurrentRespondent({...currentRespondent, idNumber: e.target.value})}
                      placeholder="Enter ID or passport number"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={currentRespondent.phone}
                      onChange={(e) => setCurrentRespondent({...currentRespondent, phone: e.target.value})}
                      placeholder="e.g. 0712345678"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      value={currentRespondent.email}
                      onChange={(e) => setCurrentRespondent({...currentRespondent, email: e.target.value})}
                      placeholder="e.g. name@example.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    onClick={handleAddRespondent}
                    disabled={!currentRespondent.fullName || !currentRespondent.idNumber}
                    className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Respondent</span>
                  </button>
                </div>
              </div>

              {respondents.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Added Respondents</h4>
                  <div className="space-y-3">
                    {respondents.map((respondent) => (
                      <div key={respondent.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div>
                          <h5 className="font-medium text-gray-900">{respondent.fullName}</h5>
                          <p className="text-sm text-gray-600">ID: {respondent.idNumber}</p>
                          {respondent.phone && <p className="text-sm text-gray-600">{respondent.phone}</p>}
                          {respondent.email && <p className="text-sm text-gray-600">{respondent.email}</p>}
                        </div>
                        <button
                          onClick={() => handleRemoveRespondent(respondent.id)}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )

      case 3:
        return (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Witness Details (Optional)</h3>
              <span className="text-sm text-gray-500">{witnesses.length} Witnesses Added</span>
            </div>

            <div className="space-y-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">Add a Witness</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={currentWitness.fullName}
                      onChange={(e) => setCurrentWitness({...currentWitness, fullName: e.target.value})}
                      placeholder="Enter witness's full name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Relationship to You *</label>
                    <select
                      value={currentWitness.relationship}
                      onChange={(e) => setCurrentWitness({...currentWitness, relationship: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="">Select an option</option>
                      {relationships.map(rel => (
                        <option key={rel} value={rel}>{rel}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={currentWitness.phone}
                      onChange={(e) => setCurrentWitness({...currentWitness, phone: e.target.value})}
                      placeholder="e.g. 0712345678"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      value={currentWitness.email}
                      onChange={(e) => setCurrentWitness({...currentWitness, email: e.target.value})}
                      placeholder="e.g. name@example.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddWitness}
                    disabled={!currentWitness.fullName?.trim() || !currentWitness.relationship?.trim()}
                    className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Witness</span>
                  </button>
                </div>
              </div>

              {witnesses.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Added Witnesses</h4>
                  <div className="space-y-3">
                    {witnesses.map((witness) => (
                      <div key={witness.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div>
                          <h5 className="font-medium text-gray-900">{witness.fullName}</h5>
                          <p className="text-sm text-gray-600">{witness.relationship}</p>
                          {witness.phone && <p className="text-sm text-gray-600">{witness.phone}</p>}
                          {witness.email && <p className="text-sm text-gray-600">{witness.email}</p>}
                        </div>
                        <button
                          onClick={() => handleRemoveWitness(witness.id)}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )

      case 4:
        return (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Document Upload</h3>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-2">
                <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900 mb-2">Important Information</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• All documents must be in PDF, DOC, DOCX, JPG, or PNG format</li>
                    <li>• Each file must not exceed 10MB in size</li>
                    <li>• Ensure documents are clear and legible</li>
                    <li>• Required documents may include affidavits, letters, or other supporting evidence</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">Upload Case Documents *</label>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Click to upload or drag and drop</p>
                <p className="text-sm text-gray-500 mb-4">.pdf, .doc, .docx, .jpg, .jpeg, .png (Max: 10MB each)</p>

                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 cursor-pointer inline-block"
                >
                  Select Files
                </label>
              </div>

              <p className="text-sm text-gray-500 mt-2">
                You can upload multiple files. Click or drag and drop to add.
              </p>
            </div>

            {documents.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium text-gray-900 mb-4">Uploaded Documents</h4>
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div key={doc.id} className={`flex items-center justify-between p-3 border rounded-lg ${
                      doc.error ? 'border-red-300 bg-red-50' : 
                      doc.uploading ? 'border-yellow-300 bg-yellow-50' : 
                      doc.uploaded ? 'border-green-300 bg-green-50' : 
                      'border-gray-200'
                    }`}>
                      <div className="flex items-center space-x-3">
                        <FileText className={`h-8 w-8 ${
                          doc.error ? 'text-red-500' : 
                          doc.uploading ? 'text-yellow-500' : 
                          doc.uploaded ? 'text-green-500' : 
                          'text-gray-500'
                        }`} />
                        <div>
                          <p className="font-medium text-gray-900">{doc.name}</p>
                          <p className="text-sm text-gray-500">{formatFileSize(doc.size)}</p>
                          {doc.uploading && (
                            <div className="flex items-center mt-1">
                              <div className="w-24 h-1 bg-yellow-200 rounded-full overflow-hidden mr-2">
                                <div className="h-full bg-yellow-500 animate-pulse"></div>
                              </div>
                              <span className="text-xs text-yellow-600">Uploading...</span>
                            </div>
                          )}
                          {doc.uploaded && (
                            <div className="flex items-center mt-1">
                              <CheckCircle className="h-3 w-3 text-green-500 mr-1" />
                              <span className="text-xs text-green-600">Uploaded successfully</span>
                            </div>
                          )}
                          {doc.error && (
                            <div className="flex items-center mt-1">
                              <AlertCircle className="h-3 w-3 text-red-500 mr-1" />
                              <span className="text-xs text-red-600">{doc.error}</span>
                            </div>
                          )}
                          {doc.readyForUpload && !doc.uploaded && !doc.uploading && !doc.error && (
                            <div className="flex items-center mt-1">
                              <Clock className="h-3 w-3 text-blue-500 mr-1" />
                              <span className="text-xs text-blue-600">Ready for submission</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveDocument(doc.id)}
                        className="text-red-600 hover:text-red-700 p-2"
                        disabled={doc.uploading}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Recommended Documents</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Affidavit or sworn statement</li>
                <li>• Any correspondence related to the case</li>
                <li>• Photographs or visual evidence (if applicable)</li>
                <li>• Contracts or agreements (if applicable)</li>
                <li>• Police reports (if applicable)</li>
              </ul>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Case Ready for Submission</h3>
              <p className="text-gray-600">Please review the information below before final submission</p>
            </div>

            <div className="space-y-6">
              {/* Case Details */}
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <FileText className="h-5 w-5 text-teal-600" />
                  <h4 className="font-medium text-gray-900">Case Details</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div><span className="font-medium">Case Title:</span> {caseDetails.title}</div>
                  <div><span className="font-medium">Case Type:</span> {caseDetails.caseType === 'Others' ? customCaseType : caseDetails.caseType}</div>
                  <div><span className="font-medium">Preferred Hearing Mode:</span> {caseDetails.hearingMode}</div>
                  <div><span className="font-medium">Case Description:</span> {caseDetails.description}</div>
                </div>
              </div>

              {/* Respondent Information */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Respondent Information</h4>
                {respondents.map((respondent, index) => (
                  <div key={respondent.id} className="mb-3 last:mb-0">
                    <div className="text-sm space-y-1">
                      <div><span className="font-medium">Name:</span> {respondent.fullName}</div>
                      <div><span className="font-medium">ID Number:</span> {respondent.idNumber}</div>
                      {respondent.phone && <div><span className="font-medium">Phone:</span> {respondent.phone}</div>}
                      {respondent.email && <div><span className="font-medium">Email:</span> {respondent.email}</div>}
                    </div>
                    {index < respondents.length - 1 && <hr className="my-3" />}
                  </div>
                ))}
              </div>

              {/* Witness Information */}
              {witnesses.length > 0 && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Witness Information</h4>
                  {witnesses.map((witness, index) => (
                    <div key={witness.id} className="mb-3 last:mb-0">
                      <div className="text-sm space-y-1">
                        <div><span className="font-medium">Name:</span> {witness.fullName}</div>
                        <div><span className="font-medium">Relationship:</span> {witness.relationship}</div>
                        {witness.phone && <div><span className="font-medium">Phone:</span> {witness.phone}</div>}
                        {witness.email && <div><span className="font-medium">Email:</span> {witness.email}</div>}
                      </div>
                      {index < witnesses.length - 1 && <hr className="my-3" />}
                    </div>
                  ))}
                </div>
              )}

              {/* Documents */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Documents</h4>
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center space-x-2 text-sm">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <span>{doc.name}</span>
                      <span className="text-gray-500">({formatFileSize(doc.size)})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-900 mb-1">Important Notice</h4>
              <p className="text-sm text-yellow-800">
                By submitting this case, you affirm that all information provided is true and accurate to the best of your knowledge. 
                False statements may result in legal consequences.
              </p>
            </div>
          </div>
        )

      // case 6:
      //   return (
      //     <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      //       <div className="text-center mb-6">
      //         <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
      //           <Check className="h-8 w-8 text-green-600" />
      //         </div>
      //         <h3 className="text-lg font-semibold text-gray-900">Case Ready for Submission</h3>
      //         <p className="text-gray-600">Please review the information below before final submission</p>
      //       </div>
      // case 6:
      //   return (
      //     <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      //       <div className="text-center mb-6">
      //         <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
      //           <Check className="h-8 w-8 text-green-600" />
      //         </div>
      //         <h3 className="text-lg font-semibold text-gray-900">Case Ready for Submission</h3>
      //         <p className="text-gray-600">Please review the information below before final submission</p>
      //       </div>

      //       <div className="space-y-6">
      //         {/* Case Details */}
      //         <div className="border border-gray-200 rounded-lg p-4">
      //           <div className="flex items-center space-x-2 mb-3">
      //             <FileText className="h-5 w-5 text-teal-600" />
      //             <h4 className="font-medium text-gray-900">Case Details</h4>
      //           </div>                <div className="space-y-2 text-sm">
      //             <div><span className="font-medium">Case Title:</span> {caseDetails.title}</div>
      //             <div><span className="font-medium">Case Type:</span> {caseDetails.caseType === 'Others' ? customCaseType : caseDetails.caseType}</div>
      //             <div><span className="font-medium">Preferred Hearing Mode:</span> {caseDetails.hearingMode}</div>
      //             <div><span className="font-medium">Case Description:</span> {caseDetails.description}</div>
      //           </div>
      //         </div>
      //       <div className="space-y-6">
      //         {/* Case Details */}
      //         <div className="border border-gray-200 rounded-lg p-4">
      //           <div className="flex items-center space-x-2 mb-3">
      //             <FileText className="h-5 w-5 text-teal-600" />
      //             <h4 className="font-medium text-gray-900">Case Details</h4>
      //           </div>                <div className="space-y-2 text-sm">
      //             <div><span className="font-medium">Case Title:</span> {caseDetails.title}</div>
      //             <div><span className="font-medium">Case Type:</span> {caseDetails.caseType === 'Others' ? customCaseType : caseDetails.caseType}</div>
      //             <div><span className="font-medium">Preferred Hearing Mode:</span> {caseDetails.hearingMode}</div>
      //             <div><span className="font-medium">Case Description:</span> {caseDetails.description}</div>
      //           </div>
      //         </div>

      //         {/* Respondent Information */}
      //         <div className="border border-gray-200 rounded-lg p-4">
      //           <h4 className="font-medium text-gray-900 mb-3">Respondent Information</h4>
      //           {respondents.map((respondent, index) => (
      //             <div key={respondent.id} className="mb-3 last:mb-0">
      //               <div className="text-sm space-y-1">
      //                 <div><span className="font-medium">Name:</span> {respondent.fullName}</div>
      //                 <div><span className="font-medium">ID Number:</span> {respondent.idNumber}</div>
      //                 {respondent.phone && <div><span className="font-medium">Phone:</span> {respondent.phone}</div>}
      //                 {respondent.email && <div><span className="font-medium">Email:</span> {respondent.email}</div>}
      //               </div>
      //               {index < respondents.length - 1 && <hr className="my-3" />}
      //             </div>
      //           ))}
      //         </div>
      //         {/* Respondent Information */}
      //         <div className="border border-gray-200 rounded-lg p-4">
      //           <h4 className="font-medium text-gray-900 mb-3">Respondent Information</h4>
      //           {respondents.map((respondent, index) => (
      //             <div key={respondent.id} className="mb-3 last:mb-0">
      //               <div className="text-sm space-y-1">
      //                 <div><span className="font-medium">Name:</span> {respondent.fullName}</div>
      //                 <div><span className="font-medium">ID Number:</span> {respondent.idNumber}</div>
      //                 {respondent.phone && <div><span className="font-medium">Phone:</span> {respondent.phone}</div>}
      //                 {respondent.email && <div><span className="font-medium">Email:</span> {respondent.email}</div>}
      //               </div>
      //               {index < respondents.length - 1 && <hr className="my-3" />}
      //             </div>
      //           ))}
      //         </div>

      //         {/* Witness Information */}
      //         {witnesses.length > 0 && (
      //           <div className="border border-gray-200 rounded-lg p-4">
      //             <h4 className="font-medium text-gray-900 mb-3">Witness Information</h4>
      //             {witnesses.map((witness, index) => (
      //               <div key={witness.id} className="mb-3 last:mb-0">
      //                 <div className="text-sm space-y-1">
      //                   <div><span className="font-medium">Name:</span> {witness.fullName}</div>
      //                   <div><span className="font-medium">Relationship:</span> {witness.relationship}</div>
      //                   {witness.phone && <div><span className="font-medium">Phone:</span> {witness.phone}</div>}
      //                   {witness.email && <div><span className="font-medium">Email:</span> {witness.email}</div>}
      //                 </div>
      //                 {index < witnesses.length - 1 && <hr className="my-3" />}
      //               </div>
      //             ))}
      //           </div>
      //         )}
      //         {/* Witness Information */}
      //         {witnesses.length > 0 && (
      //           <div className="border border-gray-200 rounded-lg p-4">
      //             <h4 className="font-medium text-gray-900 mb-3">Witness Information</h4>
      //             {witnesses.map((witness, index) => (
      //               <div key={witness.id} className="mb-3 last:mb-0">
      //                 <div className="text-sm space-y-1">
      //                   <div><span className="font-medium">Name:</span> {witness.fullName}</div>
      //                   <div><span className="font-medium">Relationship:</span> {witness.relationship}</div>
      //                   {witness.phone && <div><span className="font-medium">Phone:</span> {witness.phone}</div>}
      //                   {witness.email && <div><span className="font-medium">Email:</span> {witness.email}</div>}
      //                 </div>
      //                 {index < witnesses.length - 1 && <hr className="my-3" />}
      //               </div>
      //             ))}
      //           </div>
      //         )}

      //         {/* Documents */}
      //         <div className="border border-gray-200 rounded-lg p-4">
      //           <h4 className="font-medium text-gray-900 mb-3">Documents</h4>
      //           <div className="space-y-2">
      //             {documents.map((doc) => (
      //               <div key={doc.id} className="flex items-center space-x-2 text-sm">
      //                 <FileText className="h-4 w-4 text-gray-400" />
      //                 <span>{doc.name}</span>
      //                 <span className="text-gray-500">({formatFileSize(doc.size)})</span>
      //               </div>
      //             ))}
      //           </div>
      //         </div>
      //       </div>
      //         {/* Documents */}
      //         <div className="border border-gray-200 rounded-lg p-4">
      //           <h4 className="font-medium text-gray-900 mb-3">Documents</h4>
      //           <div className="space-y-2">
      //             {documents.map((doc) => (
      //               <div key={doc.id} className="flex items-center space-x-2 text-sm">
      //                 <FileText className="h-4 w-4 text-gray-400" />
      //                 <span>{doc.name}</span>
      //                 <span className="text-gray-500">({formatFileSize(doc.size)})</span>
      //               </div>
      //             ))}
      //           </div>
      //         </div>
      //       </div>

      //       <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      //         <h4 className="font-medium text-yellow-900 mb-1">Important Notice</h4>
      //         <p className="text-sm text-yellow-800">
      //           By submitting this case, you affirm that all information provided is true and accurate to the best of your knowledge. 
      //           False statements may result in legal consequences.
      //         </p>
      //       </div>
      //     </div>
      //   )
      //       <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      //         <h4 className="font-medium text-yellow-900 mb-1">Important Notice</h4>
      //         <p className="text-sm text-yellow-800">
      //           By submitting this case, you affirm that all information provided is true and accurate to the best of your knowledge. 
      //           False statements may result in legal consequences.
      //         </p>
      //       </div>
      //     </div>
      //   )

      case 6:
        return submittedCaseNumber ? (
          // Success page after submission
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Case Submitted Successfully!</h3>
            <p className="text-gray-600 mb-4">
              Your case has been submitted to the judicial system and will be reviewed by the court.
            </p>

            {/* Case Number Display */}
            <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-teal-700 font-medium mb-1">Your Case Number</p>
              <p className="text-2xl font-bold text-teal-900">{submittedCaseNumber}</p>
              <p className="text-xs text-teal-600 mt-1">
                Keep this number for future reference
              </p>
            </div>

            <div className="space-y-4 text-sm text-left bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-gray-900">What happens next?</h4>
              <ul className="space-y-2 text-gray-600">
                <li>• Your case will be reviewed by court officials</li>
                <li>• You will receive updates on case progress via SMS/email</li>
                <li>• A hearing date will be scheduled if the case is accepted</li>
                <li>• You can track your case status on the dashboard</li>
              </ul>
            </div>

            <button
              onClick={() => navigate('/dashboard')}
              className="bg-teal-600 text-white px-8 py-3 rounded-lg hover:bg-teal-700 transition-colors flex items-center space-x-2 mx-auto"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>        ) : (
          // Submit form before submission
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="h-8 w-8 text-green-600" />
            </div>

            {/* Display the case number that will be submitted */}
            {pendingCaseNumber && (
              <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-teal-700 font-medium mb-1">Your Case Number</p>
                <p className="text-2xl font-bold text-teal-900">{pendingCaseNumber}</p>
                <p className="text-xs text-teal-600 mt-1">
                  This number will be assigned to your case upon submission
                </p>
              </div>
            )}

            <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Submit</h3>
            <p className="text-gray-600 mb-6">
              Your case is ready for submission to the judicial system. Click the button below to complete the process.
            </p>

            <button
              onClick={handleSubmitCase}
              disabled={loading}
              className="bg-teal-600 text-white px-8 py-3 rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  <span>Submit Case</span>
                </>
              )}
            </button>
          </div>)

      default:
        return null
    }
  }

  return (
    <div className="flex min-h-screen bg-mint-50">
      <Sidebar />
      <div className='flex-1 flex flex-col'>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-semibold text-teal-700">Submit a New Case</h1>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step.id < currentStep
                      ? 'bg-teal-600 text-white'
                      : step.id === currentStep
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {step.id < currentStep ? <Check className="h-4 w-4" /> : step.id}
                  </div>
                  <span className={`text-xs mt-1 hidden sm:block ${
                    step.id <= currentStep ? 'text-teal-600 font-medium' : 'text-gray-500'
                  }`}>
                    {step.name}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-1 mx-2 ${
                    step.id < currentStep ? 'bg-teal-600' : 'bg-gray-200'
                  }`}></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-6">
        {renderStepContent()}        {/* Navigation Buttons */}
        {currentStep < 6 && (
          <div className="flex justify-between mt-6">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={handleNext}
              disabled={!isStepValid(currentStep)}
              className="flex items-center space-x-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
      </div>
    </div>
  )
}

export default CaseSubmission
