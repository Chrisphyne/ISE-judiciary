import React from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const MonthlyRevenueChart = () => {
  const data = [
    { month: 'Jul', revenue: 1200000 },
    { month: 'Aug', revenue: 1350000 },
    { month: 'Sep', revenue: 1180000 },
    { month: 'Oct', revenue: 1420000 },
    { month: 'Nov', revenue: 1580000 },
    { month: 'Dec', revenue: 1750000 },
    { month: 'Jan', revenue: 1650000 }
  ]

  const formatCurrency = (value) => {
    return `KES ${(value / 1000000).toFixed(1)}M`
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label} 2025</p>
          <p className="text-sm text-gold-600">
            Revenue: {formatCurrency(payload[0].value)}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="chart-card">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Revenue Trends (KES)</h3>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={{ stroke: '#E5E7EB' }}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={{ stroke: '#E5E7EB' }}
              tickFormatter={formatCurrency}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#F59E0B"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#revenueGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 flex justify-between items-center">
        <div className="text-center">
          <div className="text-lg font-bold text-gold-600">
            {formatCurrency(data[data.length - 1].revenue)}
          </div>
          <div className="text-xs text-gray-500">Current Month</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">
            +12.5%
          </div>
          <div className="text-xs text-gray-500">Growth Rate</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-judiciary-600">
            {formatCurrency(data.reduce((sum, item) => sum + item.revenue, 0))}
          </div>
          <div className="text-xs text-gray-500">Total Revenue</div>
        </div>
      </div>
    </div>
  )
}

export default MonthlyRevenueChart