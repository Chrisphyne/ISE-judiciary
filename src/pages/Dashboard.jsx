import React from 'react'
import { 
  Briefcase, 
  CheckCircle, 
  Clock, 
  DollarSign, 
  Calendar,
  Users
} from 'lucide-react'
import StatCard from '../components/StatCard'
import DateRangePicker from '../components/DateRangePicker'
import CaseStatusDistribution from '../components/charts/CaseStatusDistribution'
import CasesByRegionChart from '../components/charts/CasesByRegionChart'
import MonthlyRevenueChart from '../components/charts/MonthlyRevenueChart'
import CaseTypeChart from '../components/charts/CaseTypeChart'
import RecentCases from '../components/RecentCases'
import DivisionRanking from '../components/DivisionRanking'

const Dashboard = () => {
  const handleDateChange = (range) => {
    console.log('Date range changed:', range)
    // Handle date range change logic here
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Alternative Dispute Resolution (ADR) Overview
          </h1>
          <p className="text-gray-600 mt-1">
            Key performance insights from the ISE Judiciary System
          </p>
        </div>
        
        <div className="mt-4 lg:mt-0">
          <DateRangePicker onDateChange={handleDateChange} />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <StatCard
          title="Total Cases Filed"
          value="1,250"
          change="+8.2%"
          changeType="increase"
          icon={Briefcase}
          color="judiciary"
        />
        <StatCard
          title="Cases Resolved"
          value="850"
          change="+12.5%"
          changeType="increase"
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="Open Cases"
          value="400"
          change="-5.3%"
          changeType="decrease"
          icon={Clock}
          color="blue"
        />
        <StatCard
          title="Legal Fees Generated"
          value="KES 15.2M"
          change="+15.8%"
          changeType="increase"
          icon={DollarSign}
          color="gold"
        />
        <StatCard
          title="Total Sessions Held"
          value="980"
          change="+6.7%"
          changeType="increase"
          icon={Calendar}
          color="judiciary"
        />
        <StatCard
          title="Active Judges"
          value="45"
          change="+2.3%"
          changeType="increase"
          icon={Users}
          color="blue"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CaseStatusDistribution />
        <CasesByRegionChart />
        <MonthlyRevenueChart />
        <CaseTypeChart />
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DivisionRanking />
        <RecentCases />
      </div>
    </div>
  )
}

export default Dashboard