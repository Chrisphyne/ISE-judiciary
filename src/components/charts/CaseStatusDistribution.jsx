import React from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

const CaseStatusDistribution = () => {
  const data = [
    { name: 'Resolved', value: 850, color: '#10B981' },
    { name: 'Active', value: 280, color: '#3B82F6' },
    { name: 'Pending', value: 120, color: '#F59E0B' },
    { name: 'Appealed', value: 45, color: '#8B5CF6' },
    { name: 'Dismissed', value: 25, color: '#EF4444' }
  ]

  const total = data.reduce((sum, item) => sum + item.value, 0)

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0]
      const percentage = ((data.value / total) * 100).toFixed(1)
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            {data.value} cases ({percentage}%)
          </p>
        </div>
      )
    }
    return null
  }

  const CustomLegend = ({ payload }) => {
    return (
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center space-x-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm text-gray-600">{entry.value}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="chart-card">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Case Status Distribution</h3>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={120}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        {data.map((item) => {
          const percentage = ((item.value / total) * 100).toFixed(1)
          return (
            <div key={item.name} className="text-center">
              <div className="text-lg font-bold" style={{ color: item.color }}>
                {item.value}
              </div>
              <div className="text-xs text-gray-500">{item.name} ({percentage}%)</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default CaseStatusDistribution