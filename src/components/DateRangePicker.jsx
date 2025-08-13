import React, { useState } from 'react'
import { Calendar, ChevronDown } from 'lucide-react'
import { format } from 'date-fns'

const DateRangePicker = ({ onDateChange }) => {
  const [selectedRange, setSelectedRange] = useState('Last 30 Days')
  const [isOpen, setIsOpen] = useState(false)

  const ranges = [
    'Last 7 Days',
    'Last 30 Days',
    'Last 3 Months',
    'Last 6 Months',
    'This Year',
    'Custom Range'
  ]

  const handleRangeSelect = (range) => {
    setSelectedRange(range)
    setIsOpen(false)
    if (onDateChange) {
      onDateChange(range)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <Calendar className="h-4 w-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700">
          Showing data for: {selectedRange}
        </span>
        <ChevronDown className="h-4 w-4 text-gray-500" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          <div className="py-1">
            {ranges.map((range) => (
              <button
                key={range}
                onClick={() => handleRangeSelect(range)}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default DateRangePicker