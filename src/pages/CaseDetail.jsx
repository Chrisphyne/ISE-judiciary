import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { 
  ArrowLeft, 
  FileText, 
  Users, 
  Calendar, 
  Clock,
  Download,
  Upload,
  Eye,
  User,
  Phone,
  Mail,
  MapPin,
  Gavel,
  AlertCircle
} from 'lucide-react'

const CaseDetail = () => {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState('details')

  // Mock case data - in real app, this would be fetched based on the ID
  const caseData = {
    id: 'CIVIL-2025-00123',
    title: 'Commercial Dispute - ABC Ltd vs XYZ Corp',
    type: 'Commercial',
    status: 'Hearing',
    priority: 'High',
    dateSubmitted: '2025-01-15',
    court: 'Commercial Court - Nairobi',
    division: 'Commercial Division',
    county: 'Nairobi',
    region: 'Central',
    station: 'Milimani Law Courts',
    assignedPanel: 'Commercial Panel A',
    presidingJudge: 'Hon. Justice Omollo',
    nextHearing: '2025-01-25',
    lastHearing: '2025-01-20'
  }

  const parties = [
    {
      id: 1,
      name: 'ABC Limited',
      type: 'Applicant',
      isPrimary: true,
      nationalId: '12345678',
      phone: '+254 700 123 456',
      email: 'legal@abcltd.co.ke',
      address: 'Westlands, Nairobi',
      lawyer: 'Kamau & Associates'
    },
    {
      id: 2,
      name: 'XYZ Corporation',
      type: 'Respondent',
      isPrimary: true,
      nationalId: '87654321',
      phone: '+254 700 654 321',
      email: 'info@xyzcorp.com',
      address: 'Upper Hill, Nairobi',
      lawyer: 'Mwangi Legal Partners'
    },
    {
      id: 3,
      name: 'John Witness',
      type: 'Witness',
      isPrimary: false,
      nationalId: '11223344',
      phone: '+254 700 111 222',
      email: 'john.witness@email.com',
      address: 'Kilimani, Nairobi',
      lawyer: null
    }
  ]

  const documents = [
    {
      id: 1,
      name: 'Statement of Claim.pdf',
      type: 'Legal Document',
      uploadedBy: 'ABC Limited',
      uploadDate: '2025-01-15',
      size: '2.4 MB',
      isPublic: false
    },
    {
      id: 2,
      name: 'Contract Agreement.pdf',
      type: 'Evidence',
      uploadedBy: 'ABC Limited',
      uploadDate: '2025-01-15',
      size: '1.8 MB',
      isPublic: true
    },
    {
      id: 3,
      name: 'Statement of Defense.pdf',
      type: 'Legal Document',
      uploadedBy: 'XYZ Corporation',
      uploadDate: '2025-01-18',
      size: '3.1 MB',
      isPublic: false
    },
    {
      id: 4,
      name: 'Financial Records.xlsx',
      type: 'Evidence',
      uploadedBy: 'ABC Limited',
      uploadDate: '2025-01-19',
      size: '856 KB',
      isPublic: true
    }
  ]

  const caseHistory = [
    {
      id: 1,
      date: '2025-01-20',
      action: 'Hearing conducted',
      description: 'Main hearing session held. Both parties presented their arguments.',
      actor: 'Hon. Justice Omollo',
      type: 'hearing'
    },
    {
      id: 2,
      date: '2025-01-18',
      action: 'Document filed',
      description: 'Statement of Defense filed by respondent.',
      actor: 'XYZ Corporation',
      type: 'filing'
    },
    {
      id: 3,
      date: '2025-01-16',
      action: 'Case assigned',
      description: 'Case assigned to Commercial Panel A.',
      actor: 'Court Registry',
      type: 'assignment'
    },
    {
      id: 4,
      date: '2025-01-15',
      action: 'Payment received',
      description: 'Legal fees payment of KES 50,000 received.',
      actor: 'ABC Limited',
      type: 'payment'
    },
    {
      id: 5,
      date: '2025-01-15',
      action: 'Case filed',
      description: 'Initial case filing with statement of claim.',
      actor: 'ABC Limited',
      type: 'filing'
    }
  ]

  const proceduralFlags = [
    {
      id: 1,
      date: '2025-01-19',
      issue: 'Document authenticity questioned',
      raisedBy: 'XYZ Corporation',
      description: 'Respondent has raised concerns about the authenticity of the contract document submitted as evidence.',
      status: 'Under Review',
      resolution: null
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

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return 'text-red-600 bg-red-100'
      case 'Normal':
        return 'text-blue-600 bg-blue-100'
      case 'Low':
        return 'text-green-600 bg-green-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getPartyTypeColor = (type) => {
    switch (type) {
      case 'Applicant':
        return 'text-blue-600 bg-blue-100'
      case 'Respondent':
        return 'text-red-600 bg-red-100'
      case 'Witness':
        return 'text-green-600 bg-green-100'
      case 'Lawyer':
        return 'text-purple-600 bg-purple-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const tabs = [
    { id: 'details', name: 'Case Details', icon: FileText },
    { id: 'parties', name: 'Parties Involved', icon: Users },
    { id: 'documents', name: 'Documents', icon: FileText },
    { id: 'history', name: 'Case History & Proceedings', icon: Clock },
    { id: 'flags', name: 'Procedural Flags / Dissent', icon: AlertCircle }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link 
            to="/cases"
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Case File: {caseData.id}
            </h1>
            <p className="text-gray-600 mt-1">{caseData.title}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="btn-secondary flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button className="btn-primary flex items-center space-x-2">
            <Upload className="h-4 w-4" />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Case Summary Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">{caseData.id}</h3>
            <div className="flex items-center space-x-2">
              <span className={getStatusColor(caseData.status)}>
                {caseData.status}
              </span>
              <span className={`badge ${getPriorityColor(caseData.priority)}`}>
                {caseData.priority}
              </span>
            </div>
          </div>
          
          <div>
            <p className="text-sm text-gray-600">Case Type</p>
            <p className="font-medium text-gray-900">{caseData.type}</p>
          </div>
          
          <div>
            <p className="text-sm text-gray-600">Primary Applicant</p>
            <p className="font-medium text-gray-900">{parties.find(p => p.type === 'Applicant' && p.isPrimary)?.name}</p>
          </div>
          
          <div>
            <p className="text-sm text-gray-600">Primary Respondent</p>
            <p className="font-medium text-gray-900">{parties.find(p => p.type === 'Respondent' && p.isPrimary)?.name}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-judiciary-500 text-judiciary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* Case Details Tab */}
          {activeTab === 'details' && (
            <div className="space-y-8">
              {/* Core Information */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Core Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Case Number</label>
                    <p className="mt-1 text-gray-900">{caseData.id}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Case Type</label>
                    <p className="mt-1 text-gray-900">{caseData.type}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Judicial Division</label>
                    <p className="mt-1 text-gray-900">{caseData.division}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Date Submitted</label>
                    <p className="mt-1 text-gray-900">{caseData.dateSubmitted}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Court Station</label>
                    <p className="mt-1 text-gray-900">{caseData.station}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">County</label>
                    <p className="mt-1 text-gray-900">{caseData.county}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Region</label>
                    <p className="mt-1 text-gray-900">{caseData.region}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Assigned Panel</label>
                    <p className="mt-1 text-gray-900">{caseData.assignedPanel}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Presiding Judge</label>
                    <p className="mt-1 text-gray-900">{caseData.presidingJudge}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Parties Tab */}
          {activeTab === 'parties' && (
            <div className="space-y-6">
              {['Applicant', 'Respondent', 'Witness', 'Lawyer'].map((partyType) => {
                const typeParties = parties.filter(p => p.type === partyType)
                if (typeParties.length === 0) return null

                return (
                  <div key={partyType}>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      {partyType}(s)
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {typeParties.map((party) => (
                        <div key={party.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-medium text-gray-900">{party.name}</h4>
                              {party.isPrimary && (
                                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded mt-1 inline-block">
                                  Primary
                                </span>
                              )}
                            </div>
                            <span className={`badge ${getPartyTypeColor(party.type)}`}>
                              {party.type}
                            </span>
                          </div>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center space-x-2">
                              <User className="h-4 w-4 text-gray-400" />
                              <span className="text-gray-600">ID:</span>
                              <span className="text-gray-900">{party.nationalId}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Phone className="h-4 w-4 text-gray-400" />
                              <span className="text-gray-900">{party.phone}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Mail className="h-4 w-4 text-gray-400" />
                              <span className="text-gray-900">{party.email}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4 text-gray-400" />
                              <span className="text-gray-900">{party.address}</span>
                            </div>
                            {party.lawyer && (
                              <div className="flex items-center space-x-2">
                                <Gavel className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-600">Lawyer:</span>
                                <span className="text-gray-900">{party.lawyer}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Case Documents</h3>
                <button className="btn-primary flex items-center space-x-2">
                  <Upload className="h-4 w-4" />
                  <span>Upload Document</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
                    <div className="flex items-center space-x-4">
                      <FileText className="h-8 w-8 text-judiciary-600" />
                      <div>
                        <h4 className="font-medium text-gray-900">{doc.name}</h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>{doc.type}</span>
                          <span>•</span>
                          <span>Uploaded by {doc.uploadedBy}</span>
                          <span>•</span>
                          <span>{doc.uploadDate}</span>
                          <span>•</span>
                          <span>{doc.size}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {doc.isPublic && (
                        <span className="badge badge-info">Public</span>
                      )}
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Case Timeline</h3>
              
              <div className="flow-root">
                <ul className="-mb-8">
                  {caseHistory.map((event, eventIdx) => (
                    <li key={event.id}>
                      <div className="relative pb-8">
                        {eventIdx !== caseHistory.length - 1 ? (
                          <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200\" aria-hidden="true" />
                        ) : null}
                        <div className="relative flex space-x-3">
                          <div>
                            <span className="h-8 w-8 rounded-full bg-judiciary-500 flex items-center justify-center ring-8 ring-white">
                              <Calendar className="h-4 w-4 text-white" />
                            </span>
                          </div>
                          <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {event.action}
                              </p>
                              <p className="text-sm text-gray-500">
                                {event.description}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                by {event.actor}
                              </p>
                            </div>
                            <div className="text-right text-sm whitespace-nowrap text-gray-500">
                              {event.date}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Procedural Flags Tab */}
          {activeTab === 'flags' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Procedural Notes & Flags</h3>
              
              {proceduralFlags.length > 0 ? (
                <div className="space-y-4">
                  {proceduralFlags.map((flag) => (
                    <div key={flag.id} className="border border-orange-200 bg-orange-50 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-gray-900">{flag.issue}</h4>
                            <span className="badge badge-warning">{flag.status}</span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{flag.description}</p>
                          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                            <span>Raised by: {flag.raisedBy}</span>
                            <span>•</span>
                            <span>Date: {flag.date}</span>
                          </div>
                          {flag.resolution && (
                            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded">
                              <p className="text-sm text-green-800">
                                <strong>Resolution:</strong> {flag.resolution}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No procedural flags</h3>
                  <p className="text-gray-600">
                    No procedural issues or flags have been raised for this case.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CaseDetail