import React from 'react'
import { Building, Users, Briefcase, TrendingUp, Award } from 'lucide-react'
import StatCard from '../components/StatCard'

const Divisions = () => {
  const divisions = [
    {
      id: 1,
      name: 'Commercial Division',
      description: 'Handles commercial disputes, contract breaches, and business-related cases',
      totalCases: 280,
      resolvedCases: 250,
      activeCases: 30,
      efficiency: 89.3,
      judges: 8,
      averageResolutionTime: '45 days',
      monthlyRevenue: 4200000,
      rank: 1
    },
    {
      id: 2,
      name: 'Family Division',
      description: 'Manages family law matters including custody, divorce, and domestic relations',
      totalCases: 245,
      resolvedCases: 210,
      activeCases: 35,
      efficiency: 85.7,
      judges: 6,
      averageResolutionTime: '38 days',
      monthlyRevenue: 2800000,
      rank: 2
    },
    {
      id: 3,
      name: 'Land & Environment',
      description: 'Oversees land disputes, environmental cases, and property matters',
      totalCases: 220,
      resolvedCases: 180,
      activeCases: 40,
      efficiency: 81.8,
      judges: 7,
      averageResolutionTime: '52 days',
      monthlyRevenue: 3100000,
      rank: 3
    },
    {
      id: 4,
      name: 'Employment Division',
      description: 'Handles employment disputes, labor relations, and workplace issues',
      totalCases: 210,
      resolvedCases: 165,
      activeCases: 45,
      efficiency: 78.6,
      judges: 5,
      averageResolutionTime: '41 days',
      monthlyRevenue: 2200000,
      rank: 4
    },
    {
      id: 5,
      name: 'Constitutional Court',
      description: 'Addresses constitutional matters and fundamental rights cases',
      totalCases: 60,
      resolvedCases: 45,
      activeCases: 15,
      efficiency: 75.0,
      judges: 9,
      averageResolutionTime: '68 days',
      monthlyRevenue: 1800000,
      rank: 5
    },
    {
      id: 6,
      name: 'Criminal Division',
      description: 'Manages criminal cases, appeals, and related proceedings',
      totalCases: 180,
      resolvedCases: 125,
      activeCases: 55,
      efficiency: 69.4,
      judges: 10,
      averageResolutionTime: '75 days',
      monthlyRevenue: 1500000,
      rank: 6
    }
  ]

  const getRankColor = (rank) => {
    switch (rank) {
      case 1:
        return 'text-gold-600 bg-gold-100'
      case 2:
        return 'text-gray-600 bg-gray-100'
      case 3:
        return 'text-amber-600 bg-amber-100'
      default:
        return 'text-gray-500 bg-gray-50'
    }
  }

  const getEfficiencyColor = (efficiency) => {
    if (efficiency >= 85) return 'text-green-600'
    if (efficiency >= 75) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Judicial Divisions</h1>
        <p className="text-gray-600 mt-1">
          Performance comparison across different judicial divisions
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Divisions"
          value="6"
          icon={Building}
          color="judiciary"
        />
        <StatCard
          title="Total Judges"
          value="45"
          change="+2"
          changeType="increase"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Total Cases"
          value="1,195"
          change="+8.5%"
          changeType="increase"
          icon={Briefcase}
          color="green"
        />
        <StatCard
          title="Average Efficiency"
          value="80.0%"
          change="+3.2%"
          changeType="increase"
          icon={TrendingUp}
          color="gold"
        />
      </div>

      {/* Divisions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {divisions.map((division) => (
          <div key={division.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {/* Division Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <Building className="h-5 w-5 text-judiciary-600" />
                  <h3 className="text-lg font-semibold text-gray-900">{division.name}</h3>
                  <span className={`badge ${getRankColor(division.rank)}`}>
                    #{division.rank}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{division.description}</p>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-judiciary-600">{division.totalCases}</div>
                <div className="text-xs text-gray-500">Total Cases</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className={`text-2xl font-bold ${getEfficiencyColor(division.efficiency)}`}>
                  {division.efficiency}%
                </div>
                <div className="text-xs text-gray-500">Efficiency</div>
              </div>
            </div>

            {/* Detailed Stats */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Resolved Cases</span>
                <span className="font-medium text-green-600">{division.resolvedCases}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Active Cases</span>
                <span className="font-medium text-blue-600">{division.activeCases}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Assigned Judges</span>
                <span className="font-medium text-gray-900">{division.judges}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Avg. Resolution Time</span>
                <span className="font-medium text-gray-900">{division.averageResolutionTime}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Monthly Revenue</span>
                <span className="font-medium text-gold-600">
                  KES {(division.monthlyRevenue / 1000000).toFixed(1)}M
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Case Resolution Progress</span>
                <span>{division.efficiency}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-judiciary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${division.efficiency}%` }}
                ></div>
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-6">
              <button className="w-full btn-secondary text-sm">
                View Division Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Performance Ranking */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Performance Ranking</h3>
          <Award className="h-5 w-5 text-gold-500" />
        </div>

        <div className="space-y-4">
          {divisions.sort((a, b) => a.rank - b.rank).map((division, index) => (
            <div key={division.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${getRankColor(division.rank)}`}>
                  <span className="text-sm font-bold">{division.rank}</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{division.name}</h4>
                  <p className="text-sm text-gray-500">
                    {division.resolvedCases} of {division.totalCases} cases resolved
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <div className={`text-lg font-bold ${getEfficiencyColor(division.efficiency)}`}>
                  {division.efficiency}%
                </div>
                <div className="text-xs text-gray-500">Efficiency</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Divisions