import React from 'react'

const ProgressBar = ({ currentStep }) => {
  const steps = [
    { id: 1, name: 'Authentication' },
    { id: 2, name: 'OTP Verification' },
    { id: 3, name: 'OTP Submission' },
    { id: 4, name: 'Create Password' }
  ]

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step.id <= currentStep
                    ? 'bg-teal-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step.id}
                </div>
                <span className="text-xs text-gray-600 mt-1 hidden sm:block">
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
  )
}

export default ProgressBar