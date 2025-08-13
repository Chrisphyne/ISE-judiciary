import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import SignupHeader from '../../components/auth/SignupHeader'
import ProgressBar from '../../components/auth/ProgressBar'

const OTPVerification = () => {
  const [selectedMethod, setSelectedMethod] = useState('')
  const [loading, setLoading] = useState(false)

  const { signupData, updateSignupData } = useAuth()
  const navigate = useNavigate()

  const handleMethodSelect = (method) => {
    setSelectedMethod(method)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!selectedMethod) {
      return
    }

    setLoading(true)

    try {
      // Update signup data with selected OTP method
      updateSignupData({
        otpMethod: selectedMethod
      })

      // Simulate OTP sending
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Navigate to OTP submission
      navigate('/signup/otp-submission')
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    navigate('/signup')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SignupHeader />
      <ProgressBar currentStep={2} />
      
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">OTP Verification</h2>
            <p className="mt-2 text-gray-600">
              Choose how you'd like to receive your verification code
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {/* Email Option */}
            <div
              onClick={() => handleMethodSelect('email')}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedMethod === 'email'
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${
                  selectedMethod === 'email' ? 'bg-teal-600' : 'bg-gray-400'
                }`}>
                  <Mail className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">Email</h3>
                  <p className="text-sm text-gray-600">
                    Send OTP to {signupData.email}
                  </p>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 ${
                  selectedMethod === 'email'
                    ? 'border-teal-500 bg-teal-500'
                    : 'border-gray-300'
                }`}>
                  {selectedMethod === 'email' && (
                    <div className="w-full h-full rounded-full bg-white scale-50"></div>
                  )}
                </div>
              </div>
            </div>

            {/* SMS Option */}
            <div
              onClick={() => handleMethodSelect('sms')}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedMethod === 'sms'
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${
                  selectedMethod === 'sms' ? 'bg-teal-600' : 'bg-gray-400'
                }`}>
                  <Phone className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">SMS</h3>
                  <p className="text-sm text-gray-600">
                    Send OTP to {signupData.phone}
                  </p>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 ${
                  selectedMethod === 'sms'
                    ? 'border-teal-500 bg-teal-500'
                    : 'border-gray-300'
                }`}>
                  {selectedMethod === 'sms' && (
                    <div className="w-full h-full rounded-full bg-white scale-50"></div>
                  )}
                </div>
              </div>
            </div>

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
                disabled={!selectedMethod || loading}
                className="flex-1 bg-teal-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default OTPVerification