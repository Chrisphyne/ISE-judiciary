import React, { useState } from 'react'
import { 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  Users, 
  Plus,
  Filter,
  Search,
  Eye,
  Edit,
  MoreHorizontal
} from 'lucide-react'
import { format, addDays, startOfWeek } from 'date-fns'

const Sessions = () => {
  const [viewMode, setViewMode] = useState('calendar') // 'calendar' or 'list'
  const [selectedDate, setSelectedDate] = useState(new Date())

  const sessions = [
    {
      id: 1,
      caseId: 'CIVIL-2025-00123',
      caseTitle: 'Commercial Dispute - ABC Ltd vs XYZ Corp',
      type: 'Main Hearing',
      mode: 'In Person',
      date: '2025-01-25',
      time: '09:00',
      duration: 120,
      venue: 'Courtroom 3A, Milimani Law Courts',
      virtualLink: null,
      panel: 'Commercial Panel A',
      presidingJudge: 'Hon. Justice Omollo',
      status: 'Scheduled',
      attendees: [
        { name: 'ABC Limited', type: 'Applicant', status: 'Confirmed' },
        { name: 'XYZ Corporation', type: 'Respondent', status: 'Confirmed' },
        { name: 'Kamau & Associates', type: 'Lawyer', status: 'Confirmed' }
      ]
    },
    {
      id: 2,
      caseId: 'FAMILY-2025-00089',
      caseTitle: 'Custody Dispute - Doe vs Smith',
      type: 'Preliminary Hearing',
      mode: 'Virtual',
      date: '2025-01-25',
      time: '14:00',
      duration: 60,
      venue: null,
      virtualLink: 'https://meet.judiciary.go.ke/room/family-089',
      panel: 'Family Panel B',
      presidingJudge: 'Hon. Justice Wanjiku',
      status: 'Scheduled',
      attendees: [
        { name: 'John Doe', type: 'Applicant', status: 'Pending' },
        { name: 'Jane Smith', type: 'Respondent', status: 'Confirmed' }
      ]
    },
    {
      id: 3,
      caseId: 'LAND-2025-00067',
      caseTitle: 'Property Boundary Dispute',
      type: 'Site Visit',
      mode: 'In Person',
      date: '2025-01-26',
      time: '10:00',
      duration: 180,
      venue: 'Property Site - Kiambu County',
      virtualLink: null,
      panel: 'Land Panel A',
      presidingJudge: 'Hon. Justice Mwangi',
      status: 'Scheduled',
      attendees: [
        { name: 'Mary Johnson', type: 'Applicant', status: 'Confirmed' },
        { name: 'Peter Kamau', type: 'Respondent', status: 'Confirmed' }
      ]
    },
    {
      id: 4,
      caseId: 'EMPLOYMENT-2025-00045',
      caseTitle: 'Wrongful Termination Case',
      type: 'Verdict Reading',
      mode: 'Hybrid',
      date: '2025-01-27',
      time: '11:00',
      duration: 30,
      venue: 'Courtroom 2B, Milimani Law Courts',
      virtualLink: 'https://meet.judiciary.go.ke/room/employment-045',
      panel: 'Employment Panel A',
      presidingJudge: 'Hon. Justice Kiprotich',
      status: 'Scheduled',
      attendees: [
        { name: 'Peter Wilson', type: 'Applicant', status: 'Confirmed' },
        { name: 'Tech Solutions Ltd', type: 'Respondent', status: 'Confirmed' }
      ]
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'Scheduled':
        return 'badge badge-info'
      case 'In Progress':
        return 'badge badge-warning'
      case 'Completed':
        return 'badge badge-success'
      case 'Postponed':
        return 'badge badge-warning'
      case 'Cancelled':
        return 'badge badge-error'
      default:
        return 'badge'
    }
  }

  const getModeIcon = (mode) => {
    switch (mode) {
      case 'Virtual':
        return <Video className="h-4 w-4" />
      case 'In Person':
        return <MapPin className="h-4 w-4" />
      case 'Hybrid':
        return <Users className="h-4 w-4" />
      default:
        return <Calendar className="h-4 w-4" />
    }
  }

  const getModeColor = (mode) => {
    switch (mode) {
      case 'Virtual':
        return 'text-blue-600 bg-blue-100'
      case 'In Person':
        return 'text-green-600 bg-green-100'
      case 'Hybrid':
        return 'text-purple-600 bg-purple-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getAttendeeStatusColor = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'text-green-600'
      case 'Pending':
        return 'text-yellow-600'
      case 'Declined':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  // Generate calendar days for the current week
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getSessionsForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return sessions.filter(session => session.date === dateStr)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ADR Sessions</h1>
          <p className="text-gray-600 mt-1">
            Schedule and manage alternative dispute resolution sessions
          </p>
        </div>
        
        <div className="mt-4 lg:mt-0 flex space-x-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Calendar
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              List
            </button>
          </div>
          <button className="btn-primary flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Schedule Session</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search sessions..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-judiciary-500 focus:border-transparent"
              />
            </div>
            <select className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-judiciary-500">
              <option value="">All Types</option>
              <option value="preliminary">Preliminary Hearing</option>
              <option value="main">Main Hearing</option>
              <option value="verdict">Verdict Reading</option>
              <option value="site">Site Visit</option>
            </select>
            <select className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-judiciary-500">
              <option value="">All Modes</option>
              <option value="virtual">Virtual</option>
              <option value="in-person">In Person</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <button className="btn-secondary flex items-center space-x-2">
            <Filter className="h-4 w-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Calendar Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Week of {format(weekStart, 'MMMM dd, yyyy')}
              </h3>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  ←
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  →
                </button>
              </div>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-px bg-gray-200">
            {/* Day Headers */}
            {weekDays.map((day) => (
              <div key={day.toISOString()} className="bg-gray-50 p-4 text-center">
                <div className="text-sm font-medium text-gray-900">
                  {format(day, 'EEE')}
                </div>
                <div className="text-lg font-semibold text-gray-900 mt-1">
                  {format(day, 'dd')}
                </div>
              </div>
            ))}

            {/* Day Cells */}
            {weekDays.map((day) => {
              const daySessions = getSessionsForDate(day)
              return (
                <div key={day.toISOString()} className="bg-white p-2 min-h-[200px]">
                  <div className="space-y-1">
                    {daySessions.map((session) => (
                      <div
                        key={session.id}
                        className="p-2 bg-judiciary-50 border border-judiciary-200 rounded text-xs cursor-pointer hover:bg-judiciary-100 transition-colors"
                      >
                        <div className="font-medium text-judiciary-800 truncate">
                          {session.time} - {session.type}
                        </div>
                        <div className="text-judiciary-600 truncate">
                          {session.caseId}
                        </div>
                        <div className="flex items-center space-x-1 mt-1">
                          {getModeIcon(session.mode)}
                          <span className="text-judiciary-600">{session.mode}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Upcoming Sessions ({sessions.length})
            </h3>
          </div>

          <div className="divide-y divide-gray-200">
            {sessions.map((session) => (
              <div key={session.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Session Header */}
                    <div className="flex items-center space-x-3 mb-3">
                      <Calendar className="h-5 w-5 text-judiciary-600" />
                      <span className="text-sm font-medium text-judiciary-600">
                        {session.caseId}
                      </span>
                      <span className={getStatusColor(session.status)}>
                        {session.status}
                      </span>
                      <span className={`badge ${getModeColor(session.mode)}`}>
                        {getModeIcon(session.mode)}
                        <span className="ml-1">{session.mode}</span>
                      </span>
                    </div>

                    {/* Session Title */}
                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                      {session.type} - {session.caseTitle}
                    </h4>

                    {/* Session Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4" />
                        <span>{session.date}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4" />
                        <span>{session.time} ({session.duration} min)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {session.venue ? (
                          <>
                            <MapPin className="h-4 w-4" />
                            <span className="truncate">{session.venue}</span>
                          </>
                        ) : (
                          <>
                            <Video className="h-4 w-4" />
                            <span>Virtual Session</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4" />
                        <span>{session.presidingJudge}</span>
                      </div>
                    </div>

                    {/* Attendees */}
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Attendees</h5>
                      <div className="flex flex-wrap gap-2">
                        {session.attendees.map((attendee, index) => (
                          <div
                            key={index}
                            className="flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full text-sm"
                          >
                            <span className="text-gray-900">{attendee.name}</span>
                            <span className="text-gray-500">({attendee.type})</span>
                            <span className={`text-xs ${getAttendeeStatusColor(attendee.status)}`}>
                              ●
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 ml-4">
                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {sessions.length === 0 && (
            <div className="p-12 text-center">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions scheduled</h3>
              <p className="text-gray-600">
                Schedule your first ADR session to get started.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Sessions