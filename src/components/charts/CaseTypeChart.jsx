import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const CaseTypeChart = () => {
  const data = [
    { type: 'Commercial', cases: 320, color: '#3F8F8F' },
    { type: 'Family', cases: 280, color: '#5AABAB' },
    { type: 'Land', cases: 240, color: '#8CC9C9' },
    { type: 'Employment', cases: 180, color: '#B8E0E0' },
    { type: 'Criminal', cases: 150, color: '#D9F0F0' },
    { type: 'Constitutional', cases: 80, color: '#F0F9F9' }
  ]

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label} Cases</p>
          <p className="text-sm text-judiciary-600">
            {payload[0].value} cases filed
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="chart-card">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Case Types Distribution</h3>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="type" 
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={{ stroke: '#E5E7EB' }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={{ stroke: '#E5E7EB' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="cases" 
              fill="#3F8F8F"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        {data.slice(0, 3).map((item) => (
          <div key={item.type} className="text-center">
            <div className="text-lg font-bold text-judiciary-600">
              {item.cases}
            </div>
            <div className="text-xs text-gray-500">{item.type}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CaseTypeChart