import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Upload, X, AlertCircle, CheckCircle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import PortalHeader from '../../components/auth/PortalHeader'
import PortalSidebar from '../../components/auth/PortalSidebar'
import iprsService from '../../services/iprsService'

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

const CreateProfile = () => {
  const [formData, setFormData] = useState({
    idNumber: '',
    fullName: '',
    gender: '',
    dateOfBirth: '',
    districtOfBirth: '',
    locationOfBirth: '',
    phoneNumber: '',
    emailAddress: '',
    county: '',
    subCounty: '',
    location: '',
    postalAddress: ''
  })
  const [documents, setDocuments] = useState({
    passportPhoto: null,
    idFront: null,
    idBack: null
  })
  const [loading, setLoading] = useState(false)
  const [searchingIPRS, setSearchingIPRS] = useState(false)
  const [error, setError] = useState('')
  const [iprsSuccess, setIprsSuccess] = useState(false)
  const [iprsData, setIprsData] = useState(null)

  const { signupData, completeSignup } = useAuth()
  const navigate = useNavigate()

  // Pre-populate phone and email from signup data
  React.useEffect(() => {
    console.log('CreateProfile mounted with signupData:', signupData)

    if (signupData.phone && signupData.email) {
      setFormData(prev => ({
        ...prev,
        phoneNumber: signupData.phone,
        emailAddress: signupData.email
      }))
    } else {
      console.warn('Missing signup data:', signupData)
      // Set a more specific error if signup data is missing
      if (Object.keys(signupData).length === 0) {
        setError('Missing registration data. Please restart the registration process from the beginning.')
      }
    }
  }, [signupData])

  const handleInputChange = (e) => {
    const { name, value } = e.target

    // If ID number changes, reset IPRS data
    if (name === 'idNumber') {
      setIprsSuccess(false)
      setIprsData(null)
      setError('')

      // Clear IPRS-populated fields when ID changes
      setFormData(prev => ({
        ...prev,
        [name]: value,
        fullName: '',
        gender: '',
        dateOfBirth: ''
        // Keep districtOfBirth and locationOfBirth as user-entered fields
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))
    }
  }

  const handleFileUpload = async (type, file) => {
    if (file) {
      try {
        setLoading(true)

        // Create a preview for immediate display
        const reader = new FileReader()
        reader.onload = (e) => {
          setDocuments(prev => ({
            ...prev,
            [type]: {
              file,
              preview: e.target.result,
              uploading: true
            }
          }))
        }
        reader.readAsDataURL(file)

        // Upload file to server using the registration endpoint (no auth required)
        const formData = new FormData()
        formData.append('document', file)
        formData.append('documentType', type)

        const apiUrl = getApiBaseUrl();
        const response = await fetch(`${apiUrl}/auth/register-documents`, {
          method: 'POST',
          body: formData
        })

        const data = await response.json()

        if (response.ok && data.success) {
          // Update documents state with file path from server
          setDocuments(prev => ({
            ...prev,
            [type]: {
              file,
              preview: prev[type]?.preview, // Keep the preview
              filePath: data.data.filePath,
              fileUrl: `/${data.data.filePath}`,
              uploaded: true,
              uploading: false
            }
          }))
        } else {
          throw new Error(data.message || 'Failed to upload document')
        }
      } catch (error) {
        console.error(`Error uploading ${type}:`, error)
        setError(`Failed to upload ${type}: ${error.message}`)

        // Reset the document state for this type
        setDocuments(prev => ({
          ...prev,
          [type]: null
        }))
      } finally {
        setLoading(false)
      }
    }
  }

  const removeDocument = (type) => {
    setDocuments(prev => ({
      ...prev,
      [type]: null
    }))
  }

  const searchIPRS = async () => {
    if (!formData.idNumber) {
      setError('Please enter an ID number')
      return
    }

    // Basic ID format validation
    if (!iprsService.isValidIDFormat(formData.idNumber)) {
      setError('Please enter a valid ID number (1-10 digits)')
      return
    }

    setSearchingIPRS(true)
    setError('')
    setIprsSuccess(false)
    setIprsData(null)

    try {
      console.log('Starting IPRS search for ID:', formData.idNumber)

      // Call the actual IPRS service
      const personData = await iprsService.searchPersonByID(formData.idNumber)

      console.log('IPRS data received:', personData)

      // Extract the actual person data from the response
      const actualPersonData = personData.data || personData;

      // Update form with IPRS data
      setFormData(prev => ({
        ...prev,
        fullName: actualPersonData.fullName,
        gender: actualPersonData.gender,
        dateOfBirth: actualPersonData.dateOfBirth,
        // Exclude districtOfBirth and locationOfBirth - let user fill these manually
        // Store additional data for reference
        firstName: actualPersonData.firstName,
        middleName: actualPersonData.middleName,
        lastName: actualPersonData.lastName
      }))

      setIprsData(actualPersonData)
      setIprsSuccess(true)
      setError('')

    } catch (error) {
      console.error('IPRS search error:', error)
      setError(error.message || 'Failed to fetch IPRS data. Please try again.')
      setIprsSuccess(false)
      setIprsData(null)

      // Clear IPRS-populated fields on error
      setFormData(prev => ({
        ...prev,
        fullName: '',
        gender: '',
        dateOfBirth: ''
        // Keep districtOfBirth and locationOfBirth as user-entered fields
      }))
    } finally {
      setSearchingIPRS(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Validate required fields - only essential ones
      const requiredFields = ['idNumber', 'fullName']
      const missingFields = requiredFields.filter(field => !formData[field])

      if (missingFields.length > 0) {
        setError(`Please fill in all required fields: ${missingFields.join(', ')}`)
        setLoading(false)
        return
      }

      // Ensure IPRS verification was successful
      if (!iprsSuccess || !iprsData) {
        setError('Please verify your ID number using IPRS before proceeding')
        setLoading(false)
        return
      }

      // Check if signupData exists
      if (!signupData || !signupData.phone || !signupData.email) {
        setError('Missing signup data. Please restart the registration process.')
        setLoading(false)
        return
      }

      // Check if any documents are still uploading
      const stillUploading = Object.values(documents).some(doc => doc && doc.uploading);
      if (stillUploading) {
        setError('Please wait for all documents to finish uploading')
        setLoading(false)
        return
      }

      // Create a lightweight version of the documents object with file paths and previews
      const documentPaths = {};
      Object.keys(documents).forEach(docType => {
        if (documents[docType] && documents[docType].filePath) {
          documentPaths[docType] = {
            filePath: documents[docType].filePath,
            fileUrl: documents[docType].fileUrl,
            preview: documents[docType].preview, // Include preview URL
            fileName: documents[docType].file?.name,
            fileType: documents[docType].file?.type,
            fileSize: documents[docType].file?.size,
            uploaded: true
          };
        }
      });

      console.log('Attempting to complete signup with data:', {
        formData,
        signupData,
        iprsData,
        documentPaths
      })

      // Complete signup with profile data
      const result = await completeSignup({
        ...formData,
        documents: documentPaths, // Send only file paths, not the actual files
        iprsData, // Include IPRS verification data
        role: 'citizen',
        userType: 'citizen',
        iprsVerified: true
      })

      console.log('Signup completed successfully:', result)
      navigate('/view-profile')
    } catch (error) {
      console.error('Profile creation error:', error)
      setError(`Failed to create profile: ${error.message || 'Unknown error'}. Please try again.`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <PortalSidebar />

      <div className="flex-1 flex flex-col">
        <PortalHeader title="Create Profile" />

        <div className="flex-1 p-6 overflow-y-auto">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
            {/* Personal Information Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Personal Information</h3>

              {/* ID Number Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-teal-700 mb-2">
                  ID Number *
                </label>
                <div className="flex space-x-2">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      name="idNumber"
                      value={formData.idNumber}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                        iprsSuccess ? 'border-green-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter your ID number (e.g. 12345678)"
                      maxLength="10"
                    />
                    {iprsSuccess && (
                      <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-green-500" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={searchIPRS}
                    disabled={searchingIPRS || !formData.idNumber}
                    className="bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 min-w-[120px] justify-center"
                  >
                    <Search className="h-4 w-4" />
                    <span>{searchingIPRS ? 'Searching...' : 'Search'}</span>
                  </button>
                </div>

                {error && error.includes('IPRS') && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="h-5 w-5 text-red-500" />
                      <span className="text-sm text-red-700 font-medium">
                        IPRS Verification Failed
                      </span>
                    </div>
                    <p className="text-sm text-red-600 mt-1">
                      {error}
                    </p>
                  </div>
                )}

                <p className="text-sm text-gray-600 mt-2">
                  Enter your national ID number to automatically fetch your personal details from IPRS.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                      iprsSuccess ? 'bg-green-50 border-green-300' : 'border-gray-300'
                    }`}
                    readOnly={iprsSuccess}
                    placeholder="Full name will be populated from IPRS"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                      iprsSuccess ? 'bg-green-50 border-green-300' : 'border-gray-300'
                    }`}
                    readOnly={iprsSuccess}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Gender
                  </label>
                  <input
                    type="text"
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                      iprsSuccess ? 'bg-green-50 border-green-300' : 'border-gray-300'
                    }`}
                    readOnly={iprsSuccess}
                    placeholder="Gender will be populated from IPRS"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    District of Birth
                  </label>
                  <input
                    type="text"
                    name="districtOfBirth"
                    value={formData.districtOfBirth}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Enter your district of birth"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Location of Birth
                  </label>
                  <input
                    type="text"
                    name="locationOfBirth"
                    value={formData.locationOfBirth}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Enter your location of birth"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    readOnly
                    placeholder="From registration"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="emailAddress"
                    value={formData.emailAddress}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    readOnly
                    placeholder="From registration"
                  />
                </div>
              </div>
            </div>

            {/* Residence Information Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Residence Information <span className="text-sm text-gray-500 font-normal">(Optional)</span></h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    County
                  </label>
                  <input
                    type="text"
                    name="county"
                    value={formData.county}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Enter your county"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Sub-County
                  </label>
                  <input
                    type="text"
                    name="subCounty"
                    value={formData.subCounty}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Enter your sub-county"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Enter your location"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Postal Address
                  </label>
                  <input
                    type="text"
                    name="postalAddress"
                    value={formData.postalAddress}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Enter your postal address"
                  />
                </div>
              </div>
            </div>

            {/* Document Uploads Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Document Uploads</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Passport Photo */}
                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    Passport Photo
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    {documents.passportPhoto ? (
                      <div className="relative">
                        <img
                          src={documents.passportPhoto.preview}
                          alt="Passport"
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeDocument('passportPhoto')}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Upload passport photo</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload('passportPhoto', e.target.files[0])}
                          className="hidden"
                          id="passportPhoto"
                        />
                        <label
                          htmlFor="passportPhoto"
                          className="mt-2 inline-block bg-teal-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-teal-700"
                        >
                          Choose File
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* ID Front */}
                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    ID Front
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    {documents.idFront ? (
                      <div className="relative">
                        <img
                          src={documents.idFront.preview}
                          alt="ID Front"
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeDocument('idFront')}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Upload ID front</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload('idFront', e.target.files[0])}
                          className="hidden"
                          id="idFront"
                        />
                        <label
                          htmlFor="idFront"
                          className="mt-2 inline-block bg-teal-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-teal-700"
                        >
                          Choose File
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* ID Back */}
                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">
                    ID Back
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    {documents.idBack ? (
                      <div className="relative">
                        <img
                          src={documents.idBack.preview}
                          alt="ID Back"
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeDocument('idBack')}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Upload ID back</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload('idBack', e.target.files[0])}
                          className="hidden"
                          id="idBack"
                        />
                        <label
                          htmlFor="idBack"
                          className="mt-2 inline-block bg-teal-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-teal-700"
                        >
                          Choose File
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {error && !error.includes('IPRS') && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <span>{error}</span>
                </div>
              </div>
            )}



            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-teal-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Profile...' : 'Create Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateProfile
