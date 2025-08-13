import React from 'react'
import { Check, Clock, Calendar, Gavel, FileText } from 'lucide-react'

const CaseProgressTracker = ({ caseStatus, caseNumber }) => {
  const progressSteps = [
    { 
      id: 1, 
      name: 'Submitted', 
      icon: FileText,
      description: 'Case filed and received',
      completed: true 
    },
    { 
      id: 2, 
      name: 'Under Review', 
      icon: Clock,
      description: 'Being reviewed by Court Clerk',
      completed: ['Under Review', 'Accepted', 'Hearing Scheduled', 'Deliberation', 'Verdict'].includes(caseStatus)
    },
    { 
      id: 3, 
      name: 'Accepted', 
      icon: Check,
      description: 'Case accepted and judge assigned',
      completed: ['Accepted', 'Hearing Scheduled', 'Deliberation', 'Verdict'].includes(caseStatus)
    },
    { 
      id: 4, 
      name: 'Hearing Scheduled', 
      icon: Calendar,
      description: 'Hearing date and time set',
      completed: ['Hearing Scheduled', 'Deliberation', 'Verdict'].includes(caseStatus)
    },
    { 
      id: 5, 
      name: 'Deliberation', 
      icon: Gavel,
      description: 'Judge reviewing case for decision',
      completed: ['Deliberation', 'Verdict'].includes(caseStatus)
    },
    { 
      id: 6, 
      name: 'Verdict', 
      icon: Gavel,
      description: 'Final decision rendered',
      completed: caseStatus === 'Verdict'
    }
  ]

  const currentStepIndex = progressSteps.findIndex(step => 
    step.name.toLowerCase() === caseStatus.toLowerCase()
  )

  const getStepColor = (step, index) => {
    if (step.completed) {
      return 'bg-teal-600 text-white border-teal-600'
    } else if (index === currentStepIndex + 1) {
      return 'bg-yellow-100 text-yellow-800 border-yellow-300'
    } else {
      return 'bg-gray-100 text-gray-400 border-gray-300'
    }
  }

  const getConnectorColor = (index) => {
    return progressSteps[index].completed ? 'bg-teal-600' : 'bg-gray-300'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Case Progress</h3>
        {caseNumber && (
          <span className="text-sm font-medium text-teal-600">{caseNumber}</span>
        )}
      </div>

      <div className="relative">
        {/* Progress Line */}
        <div className="absolute top-6 left-6 right-6 h-0.5 bg-gray-300">
          <div 
            className="h-full bg-teal-600 transition-all duration-500"
            style={{ 
              width: `${(progressSteps.filter(s => s.completed).length - 1) / (progressSteps.length - 1) * 100}%` 
            }}
          />
        </div>

        {/* Steps */}
        <div className="relative flex justify-between">
          {progressSteps.map((step, index) => {
            const Icon = step.icon
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${getStepColor(step, index)}`}>
                  {step.completed ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                <div className="mt-3 text-center max-w-24">
                  <p className={`text-xs font-medium ${
                    step.completed ? 'text-teal-600' : 'text-gray-500'
                  }`}>
                    {step.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1 hidden sm:block">
                    {step.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Current Status */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium text-gray-900">
            Current Status: {caseStatus}
          </span>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          {progressSteps.find(s => s.name.toLowerCase() === caseStatus.toLowerCase())?.description || 
           'Your case is being processed'}
        </p>
      </div>
    </div>
  )
}

export default CaseProgressTracker