import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { clsx } from 'clsx'

const StatCard = ({ title, value, change, changeType, icon: Icon, color = 'judiciary' }) => {
  const isPositive = changeType === 'increase'
  
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className={clsx(
            "text-2xl font-bold",
            color === 'judiciary' && "text-judiciary-800",
            color === 'green' && "text-green-600",
            color === 'blue' && "text-blue-600",
            color === 'gold' && "text-gold-600"
          )}>
            {value}
          </p>
          {change && (
            <div className="flex items-center mt-2">
              {isPositive ? (
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
              )}
              <span className={clsx(
                "text-xs font-medium",
                isPositive ? "text-green-600" : "text-red-600"
              )}>
                {change}
              </span>
              <span className="text-xs text-gray-500 ml-1">from last month</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={clsx(
            "p-3 rounded-lg",
            color === 'judiciary' && "bg-judiciary-100",
            color === 'green' && "bg-green-100",
            color === 'blue' && "bg-blue-100",
            color === 'gold' && "bg-gold-100"
          )}>
            <Icon className={clsx(
              "h-6 w-6",
              color === 'judiciary' && "text-judiciary-600",
              color === 'green' && "text-green-600",
              color === 'blue' && "text-blue-600",
              color === 'gold' && "text-gold-600"
            )} />
          </div>
        )}
      </div>
    </div>
  )
}

export default StatCard