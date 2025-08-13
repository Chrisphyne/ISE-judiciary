import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const ViewProfile = () => {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isProfilePage = location.pathname === '/profile'

  // Refresh user data when the profile page is loaded (only if needed)
  React.useEffect(() => {
    // Only refresh if we don't have detailed profile data
    if (refreshUser && (!user?.gender || !user?.dateOfBirth)) {
      refreshUser()
    }
  }, []) // Remove refreshUser from dependencies to prevent loops

  // Debug logging to see what user data is available
  React.useEffect(() => {
    console.log('ViewProfile - User data:', user)
    console.log('ViewProfile - User documents:', user?.documents)
    console.log('ViewProfile - User gender:', user?.gender)
    console.log('ViewProfile - User dateOfBirth:', user?.dateOfBirth)
    console.log('ViewProfile - User county:', user?.county)
  }, [user])

  const handleContinue = () => {
    navigate('/dashboard')
  }

  const handleEditProfile = () => {
    navigate('/create-profile')
  }

  if (!user) {
    return null
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* User Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-teal-600 rounded-full flex items-center justify-center">
              {user.documents?.passportPhoto ? (
                <img
                  src={user.documents.passportPhoto.fileUrl || user.documents.passportPhoto.preview}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-white">
                  {user.fullName?.charAt(0) || user.firstName?.charAt(0) || 'U'}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {user.fullName || `${user.firstName} ${user.lastName}`}
              </h2>
              <p className="text-gray-600">
                {user.county && user.location ? `${user.county}, ${user.location}` : 'Location not specified'}
              </p>
            </div>
          </div>
          {isProfilePage && (
            <button
              onClick={handleEditProfile}
              className="bg-teal-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

            {/* Personal Details Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Details</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600">ID Number</label>
                  <p className="mt-1 text-gray-900">{user.idNumber || 'Not provided'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">Full Name</label>
                  <p className="mt-1 text-gray-900">{user.fullName || `${user.firstName} ${user.lastName}`}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">Gender</label>
                  <p className="mt-1 text-gray-900">{user.gender || 'Not provided'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">Date of Birth</label>
                  <p className="mt-1 text-gray-900">{user.dateOfBirth || 'Not provided'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">District of Birth</label>
                  <p className="mt-1 text-gray-900">{user.districtOfBirth || 'Not provided'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">Location of Birth</label>
                  <p className="mt-1 text-gray-900">{user.locationOfBirth || 'Not provided'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">Phone Number</label>
                  <p className="mt-1 text-gray-900">{user.phoneNumber || user.phone}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">Email Address</label>
                  <p className="mt-1 text-gray-900">{user.emailAddress || user.email}</p>
                </div>
              </div>
            </div>

            {/* Residence Information Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Residence Information</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600">County</label>
                  <p className="mt-1 text-gray-900">{user.county || 'Not provided'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">Sub-County</label>
                  <p className="mt-1 text-gray-900">{user.subCounty || 'Not provided'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">Location</label>
                  <p className="mt-1 text-gray-900">{user.location || 'Not provided'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600">Postal Address</label>
                  <p className="mt-1 text-gray-900">{user.postalAddress || 'Not provided'}</p>
                </div>
              </div>
            </div>

            {/* Document Uploads Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Document Uploads</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Passport Photo</label>
                  <div className="border border-gray-300 rounded-lg p-4 text-center">
                    {user.documents?.passportPhoto ? (
                      <img
                        src={user.documents.passportPhoto.fileUrl || user.documents.passportPhoto.preview}
                        alt="Passport"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="h-32 flex items-center justify-center text-gray-400">
                        No photo uploaded
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">ID Front</label>
                  <div className="border border-gray-300 rounded-lg p-4 text-center">
                    {user.documents?.idFront ? (
                      <img
                        src={user.documents.idFront.fileUrl || user.documents.idFront.preview}
                        alt="ID Front"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="h-32 flex items-center justify-center text-gray-400">
                        No image uploaded
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">ID Back</label>
                  <div className="border border-gray-300 rounded-lg p-4 text-center">
                    {user.documents?.idBack ? (
                      <img
                        src={user.documents.idBack.fileUrl || user.documents.idBack.preview}
                        alt="ID Back"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="h-32 flex items-center justify-center text-gray-400">
                        No image uploaded
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Continue Button - only shown on view-profile page */}
            {!isProfilePage && (
              <div className="flex justify-center">
                <button
                  onClick={handleContinue}
                  className="bg-teal-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors"
                >
                  Continue to Dashboard
                </button>
              </div>
            )}
          </div>
        )
      }

      export default ViewProfile
