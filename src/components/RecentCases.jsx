import React from 'react'
import { Link } from 'react-router-dom'
import { Calendar, User, FileText } from 'lucide-react'
import { format } from 'date-fns'

const RecentCases = () => {
  const recentCases = [
    {
      id: 'CIVIL-2025-00123',
      title: 'Commercial Dispute - ABC Ltd vs XYZ Corp',
      applicant: 'ABC Limited',
      type: 'Commercial',
      dateSubmitted: new Date('2025-01-15'),
      status: 'Filed'
    },
    {
      id: 'FAMILY-2025-00089',
      title: 'Custody Dispute - Doe vs Smith',
      applicant: 'John Doe',
      type: 'Family',
      dateSubmitted: new Date('2025-01-14'),
      status: 'Under Review'
    },
    {
      id: 'LAND-2025-00067',
      title: 'Property Boundary Dispute',
      applicant: 'Mary Johnson',
      type: 'Land',
      dateSubmitted: new Date('2025-01-13'),
      status: 'Assigned'
    },
    {
      id: 'EMPLOYMENT-2025-00045',
      title: 'Wrongful Termination Case',
      applicant: 'Peter Wilson',
      type: 'Employment',
      dateSubmitted: new Date('2025-01-12'),
      status: 'Hearing'
    },
    {
      id: 'COMMERCIAL-2025-00034',
      title: 'Contract Breach - Tech Solutions',
      applicant: 'Tech Solutions Ltd',
      type: 'Commercial',
      dateSubmitted: new Date('2025-01-11'),
      status: 'Filed'
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'Filed':
        return 'badge badge-info'
      case 'Under Review':
        return 'badge badge-warning'
      case 'Assigned':
        return 'badge badge-info'
      case 'Hearing':
        return 'badge badge-warning'
      case 'Resolved':
        return 'badge badge-success'
      default:
        return 'badge'
    }
  }

  return (
    <div className="chart-card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Recently Filed Cases</h3>
        <Link 
          to="/cases" 
          className="text-sm text-judiciary-600 hover:text-judiciary-700 font-medium"
        >
          View All Cases
        </Link>
      </div>

      <div className="space-y-4">
        {recentCases.map((case_) => (
          <Link
            key={case_.id}
            to={`/cases/${case_.id}`}
            className="block p-4 border border-gray-200 rounded-lg hover:border-judiciary-300 hover:shadow-sm transition-all duration-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <FileText className="h-4 w-4 text-judiciary-600" />
                  <span className="text-sm font-medium text-judiciary-600">
                    {case_.id}
                  </span>
                  <span className={getStatusColor(case_.status)}>
                    {case_.status}
                  </span>
                </div>
                
                <h4 className="font-medium text-gray-900 mb-1">
                  {case_.title}
                </h4>
                
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <User className="h-3 w-3" />
                    <span>{case_.applicant}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-3 w-3" />
                    <span>{format(case_.dateSubmitted, 'MMM dd, yyyy')}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">
                  {case_.type}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default RecentCases