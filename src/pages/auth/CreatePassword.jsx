import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Check } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import SignupHeader from '../../components/auth/SignupHeader'
import ProgressBar from '../../components/auth/ProgressBar'

const CreatePassword = () => {
  const [formData, setFormData] = useState({
    pin: '',
    confirmPin: ''
  })
  const [showPin, setShowPin] = useState(false)
  const [showConfirmPin, setShowConfirmPin] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { updateSignupData } = useAuth()
  const navigate = useNavigate()

  const pinRequirements = [
    { id: 'length', text: 'Exactly 4 digits', test: (pin) => pin.length === 4 },
    { id: 'numeric', text: 'Only numbers (0-9)', test: (pin) => /^\d+$/.test(pin) }
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    
    // Only allow numeric input and limit to 4 digits
    if (value.length <= 4 && /^\d*$/.test(value)) {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))
    }
    
    if (error) {
      setError('')
    }
  }

  const isRequirementMet = (requirement) => {
    return requirement.test(formData.pin)
  }

  const allRequirementsMet = () => {
    return pinRequirements.every(req => isRequirementMet(req))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!allRequirementsMet()) {
      setError('Please create a valid 4-digit PIN')
      return
    }

    if (formData.pin !== formData.confirmPin) {
      setError('PINs do not match')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Update signup data with PIN as password
      updateSignupData({
        password: formData.pin
      })

      // Navigate to create profile
      navigate('/create-profile')
    } catch (error) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    navigate('/signup/otp-submission')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SignupHeader />
      <ProgressBar currentStep={4} />
      
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Create PIN</h2>
          <p className="mt-2 text-gray-600">
            Create a 4-digit PIN to secure your account. This PIN will be used to log in to your account.
          </p>
        </div>

        {/* PIN Requirements */}
        <div className="space-y-2">
          {pinRequirements.map((requirement) => (
            <div key={requirement.id} className="flex items-center space-x-2">
              <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                isRequirementMet(requirement) ? 'bg-green-500' : 'bg-gray-300'
              }`}>
                {isRequirementMet(requirement) && (
                  <Check className="w-3 h-3 text-white" />
                )}
              </div>
              <span className={`text-sm ${
                isRequirementMet(requirement) ? 'text-green-600' : 'text-gray-600'
              }`}>
                {requirement.text}
              </span>
            </div>
          ))}
        </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {/* PIN Field */}
            <div>
              <label htmlFor="pin" className="block text-sm font-medium text-teal-700 mb-2">
                4-Digit PIN
              </label>
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  id="pin"
                  name="pin"
                  value={formData.pin}
                  onChange={handleInputChange}
                  placeholder="Enter 4 digits"
                  maxLength="4"
                  className="w-full pr-12 py-3 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-lg text-center tracking-widest"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPin ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Confirm PIN Field */}
            <div>
              <label htmlFor="confirmPin" className="block text-sm font-medium text-teal-700 mb-2">
                Confirm PIN
              </label>
              <div className="relative">
                <input
                  type={showConfirmPin ? 'text' : 'password'}
                  id="confirmPin"
                  name="confirmPin"
                  value={formData.confirmPin}
                  onChange={handleInputChange}
                  placeholder="Confirm 4 digits"
                  maxLength="4"
                  className="w-full pr-12 py-3 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-lg text-center tracking-widest"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPin(!showConfirmPin)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPin ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-center">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading || !allRequirementsMet() || formData.pin !== formData.confirmPin}
                className="flex-1 bg-teal-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : 'Complete'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreatePassword