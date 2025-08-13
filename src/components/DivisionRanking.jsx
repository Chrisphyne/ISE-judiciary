import React from 'react'
import { Trophy, TrendingUp } from 'lucide-react'

const DivisionRanking = () => {
  const divisions = [
    {
      name: 'Commercial Division',
      casesResolved: 250,
      totalCases: 280,
      efficiency: 89.3,
      rank: 1
    },
    {
      name: 'Family Division',
      casesResolved: 210,
      totalCases: 245,
      efficiency: 85.7,
      rank: 2
    },
    {
      name: 'Land & Environment',
      casesResolved: 180,
      totalCases: 220,
      efficiency: 81.8,
      rank: 3
    },
    {
      name: 'Employment Division',
      casesResolved: 165,
      totalCases: 210,
      efficiency: 78.6,
      rank: 4
    },
    {
      name: 'Constitutional Court',
      casesResolved: 45,
      totalCases: 60,
      efficiency: 75.0,
      rank: 5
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

  return (
    <div className="chart-card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Division Leaderboard</h3>
        <TrendingUp className="h-5 w-5 text-judiciary-600" />
      </div>

      <div className="space-y-4">
        {divisions.map((division) => (
          <div
            key={division.name}
            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-judiciary-300 transition-colors"
          >
            <div className="flex items-center space-x-4">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${getRankColor(division.rank)}`}>
                {division.rank === 1 ? (
                  <Trophy className="h-4 w-4" />
                ) : (
                  <span className="text-sm font-bold">{division.rank}</span>
                )}
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900">{division.name}</h4>
                <p className="text-sm text-gray-500">
                  {division.casesResolved} of {division.totalCases} cases resolved
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-lg font-bold text-judiciary-600">
                {division.efficiency}%
              </div>
              <div className="text-xs text-gray-500">Efficiency</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          Rankings based on case resolution efficiency over the last 30 days
        </p>
      </div>
    </div>
  )
}

export default DivisionRanking