import React from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { useCompanies } from '../hooks/useCompanies'
import { Card, CardContent, CardHeader } from './ui/Card'

export function ChartFunnel() {
  const { data: companies, isLoading } = useCompanies()

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Deal Funnel Status</h3>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <div className="animate-pulse text-gray-500">Loading chart...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!companies) return null

  // Group companies by status
  const statusData = companies.reduce((acc, company) => {
    const status = company.status || 'new'
    if (!acc[status]) {
      acc[status] = 0
    }
    acc[status]++
    return acc
  }, {} as Record<string, number>)

  const chartData = Object.entries(statusData).map(([status, count]) => ({
    status: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' '),
    count,
    percentage: Math.round((count / companies.length) * 100)
  }))

  const COLORS = {
    'New': '#3B82F6',
    'Scored': '#10B981',
    'Pursuing': '#F59E0B',
    'Rejected': '#EF4444',
    'Acquired': '#8B5CF6'
  }

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Deal Funnel Status</h3>
        <p className="text-sm text-gray-600">Distribution of companies by deal stage</p>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ status, percentage }) => `${status}: ${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[entry.status as keyof typeof COLORS] || '#6B7280'} 
                  />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => [value, 'Companies']}
                labelFormatter={(label) => `Status: ${label}`}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 space-y-2">
          {chartData.map((item) => (
            <div key={item.status} className="flex items-center justify-between">
              <div className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: COLORS[item.status as keyof typeof COLORS] || '#6B7280' }}
                />
                <span className="text-sm text-gray-600">{item.status}</span>
              </div>
              <span className="text-sm font-medium">{item.count}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
