import React, { useState } from 'react'
import { 
  Download, 
  FileText, 
  BarChart3, 
  Calendar,
  Filter,
  Printer,
  Mail,
  TrendingUp,
  Users,
  Briefcase,
  DollarSign
} from 'lucide-react'
import DateRangePicker from '../components/DateRangePicker'

const Reports = () => {
  const [selectedReportType, setSelectedReportType] = useState('cases')
  const [selectedFormat, setSelectedFormat] = useState('pdf')

  const reportTypes = [
    {
      id: 'cases',
      name: 'Case Reports',
      description: 'Comprehensive case data including status, types, and resolution metrics',
      icon: Briefcase,
      color: 'judiciary'
    },
    {
      id: 'hearings',
      name: 'Hearing Schedules',
      description: 'Detailed hearing schedules, attendance, and session outcomes',
      icon: Calendar,
      color: 'blue'
    },
    {
      id: 'verdicts',
      name: 'Verdict Reports',
      description: 'Verdict summaries, judicial decisions, and case outcomes',
      icon: BarChart3,
      color: 'green'
    },
    {
      id: 'payments',
      name: 'Payment Records',
      description: 'Financial reports including fee collections and revenue analysis',
      icon: DollarSign,
      color: 'gold'
    },
    {
      id: 'performance',
      name: 'Performance Analytics',
      description: 'Division performance, efficiency metrics, and comparative analysis',
      icon: TrendingUp,
      color: 'purple'
    },
    {
      id: 'users',
      name: 'User Activity',
      description: 'User engagement, access logs, and system usage statistics',
      icon: Users,
      color: 'indigo'
    }
  ]

  const recentReports = [
    {
      id: 1,
      name: 'Monthly Case Summary - January 2025',
      type: 'Cases',
      generatedBy: 'Chief Justice',
      generatedAt: '2025-01-20 14:30',
      format: 'PDF',
      size: '2.4 MB',
      status: 'Ready'
    },
    {
      id: 2,
      name: 'Commercial Division Performance Q4 2024',
      type: 'Performance',
      generatedBy: 'System Admin',
      generatedAt: '2025-01-18 09:15',
      format: 'Excel',
      size: '1.8 MB',
      status: 'Ready'
    },
    {
      id: 3,
      name: 'Payment Collection Report - December 2024',
      type: 'Payments',
      generatedBy: 'Finance Officer',
      generatedAt: '2025-01-15 16:45',
      format: 'PDF',
      size: '956 KB',
      status: 'Ready'
    },
    {
      id: 4,
      name: 'Hearing Schedule - Week 3 January',
      type: 'Hearings',
      generatedBy: 'Court Clerk',
      generatedAt: '2025-01-14 11:20',
      format: 'Excel',
      size: '1.2 MB',
      status: 'Processing'
    }
  ]

  const quickStats = [
    {
      label: 'Reports Generated This Month',
      value: '24',
      change: '+12%',
      color: 'text-judiciary-600'
    },
    {
      label: 'Average Generation Time',
      value: '2.3 min',
      change: '-15%',
      color: 'text-green-600'
    },
    {
      label: 'Most Requested Report',
      value: 'Case Summary',
      change: '45% of requests',
      color: 'text-blue-600'
    },
    {
      label: 'Data Coverage',
      value: '99.8%',
      change: '+0.2%',
      color: 'text-purple-600'
    }
  ]

  const getReportTypeColor = (type) => {
    const reportType = reportTypes.find(rt => rt.name === type)
    return reportType ? reportType.color : 'gray'
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Ready':
        return 'badge badge-success'
      case 'Processing':
        return 'badge badge-warning'
      case 'Failed':
        return 'badge badge-error'
      default:
        return 'badge'
    }
  }

  const handleGenerateReport = () => {
    console.log('Generating report:', {
      type: selectedReportType,
      format: selectedFormat
    })
    // Handle report generation logic here
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">
            Generate, view, and export detailed reports for comprehensive analysis
          </p>
        </div>
        
        <div className="mt-4 lg:mt-0 flex space-x-3">
          <button className="btn-secondary flex items-center space-x-2">
            <Mail className="h-4 w-4" />
            <span>Schedule Report</span>
          </button>
          <button className="btn-primary flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>New Report</span>
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-sm text-gray-600 mb-1">{stat.label}</div>
            <div className={`text-2xl font-bold ${stat.color} mb-1`}>{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.change}</div>
          </div>
        ))}
      </div>

      {/* Report Generation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Generate New Report</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Report Type Selection */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-medium text-gray-700 mb-4">Select Report Type</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reportTypes.map((type) => {
                const Icon = type.icon
                return (
                  <button
                    key={type.id}
                    onClick={() => setSelectedReportType(type.id)}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      selectedReportType === type.id
                        ? 'border-judiciary-500 bg-judiciary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      <Icon className={`h-5 w-5 ${
                        selectedReportType === type.id ? 'text-judiciary-600' : 'text-gray-400'
                      }`} />
                      <h5 className="font-medium text-gray-900">{type.name}</h5>
                    </div>
                    <p className="text-sm text-gray-600">{type.description}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Report Configuration */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-4">Configuration</h4>
            <div className="space-y-4">
              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Range
                </label>
                <DateRangePicker />
              </div>

              {/* Format Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Export Format
                </label>
                <select
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                  className="input-field"
                >
                  <option value="pdf">PDF Document</option>
                  <option value="excel">Excel Spreadsheet</option>
                  <option value="csv">CSV File</option>
                  <option value="json">JSON Data</option>
                </select>
              </div>

              {/* Additional Filters */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Filters
                </label>
                <button className="w-full btn-secondary flex items-center justify-center space-x-2">
                  <Filter className="h-4 w-4" />
                  <span>Configure Filters</span>
                </button>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerateReport}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Generate Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Reports</h3>
        </div>

        <div className="divide-y divide-gray-200">
          {recentReports.map((report) => (
            <div key={report.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <FileText className="h-5 w-5 text-judiciary-600" />
                    <h4 className="font-medium text-gray-900">{report.name}</h4>
                    <span className={getStatusColor(report.status)}>
                      {report.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Type:</span> {report.type}
                    </div>
                    <div>
                      <span className="font-medium">Generated by:</span> {report.generatedBy}
                    </div>
                    <div>
                      <span className="font-medium">Date:</span> {report.generatedAt}
                    </div>
                    <div>
                      <span className="font-medium">Size:</span> {report.size}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">
                    {report.format}
                  </span>
                  {report.status === 'Ready' && (
                    <>
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Printer className="h-4 w-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Download className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {recentReports.length === 0 && (
          <div className="p-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No reports generated yet</h3>
            <p className="text-gray-600">
              Generate your first report to see it listed here.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Reports