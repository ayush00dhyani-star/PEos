import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useCompanies } from '../hooks/useCompanies'
import { Card, CardContent, CardHeader } from './ui/Card'

export function ChartIndustry() {
  const { data: companies, isLoading } = useCompanies()

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Deals by Industry</h3>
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

  // Group companies by industry
  const industryData = companies.reduce((acc, company) => {
    const industry = company.industry || 'Other'
    if (!acc[industry]) {
      acc[industry] = 0
    }
    acc[industry]++
    return acc
  }, {} as Record<string, number>)

  const chartData = Object.entries(industryData).map(([industry, count]) => ({
    industry,
    count,
    percentage: Math.round((count / companies.length) * 100)
  })).sort((a, b) => b.count - a.count)

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Deals by Industry</h3>
        <p className="text-sm text-gray-600">Distribution of acquisition targets by industry</p>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="industry" 
                angle={-45}
                textAnchor="end"
                height={80}
                fontSize={12}
              />
              <YAxis />
              <Tooltip 
                formatter={(value: number) => [value, 'Companies']}
                labelFormatter={(label) => `Industry: ${label}`}
              />
              <Bar 
                dataKey="count" 
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {chartData.slice(0, 4).map((item) => (
            <div key={item.industry} className="flex justify-between text-sm">
              <span className="text-gray-600">{item.industry}</span>
              <span className="font-medium">{item.count} ({item.percentage}%)</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
