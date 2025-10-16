import React from 'react'
import { useCompanies } from '../hooks/useCompanies'
import { Card, CardContent } from './ui/Card'
import { formatCurrency } from '../lib/financials'

export function DashboardStats() {
  const { data: companies, isLoading } = useCompanies()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent>
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!companies) return null

  const totalCompanies = companies.length
  const scoredCompanies = companies.filter(c => c.overall_score !== null)
  const averageScore = scoredCompanies.length > 0 
    ? Math.round(scoredCompanies.reduce((sum, c) => sum + (c.overall_score || 0), 0) / scoredCompanies.length)
    : 0
  const highPotentialCompanies = companies.filter(c => (c.overall_score || 0) >= 80).length
  const activelyPursuing = companies.filter(c => c.status === 'pursuing').length

  const totalRevenue = companies.reduce((sum, c) => sum + (c.revenue || 0), 0)

  const stats = [
    {
      title: 'Total Companies',
      value: totalCompanies.toString(),
      change: '+12%',
      changeType: 'positive' as const,
      icon: '🏢'
    },
    {
      title: 'Average Score',
      value: averageScore.toString(),
      change: '+5%',
      changeType: 'positive' as const,
      icon: '📊'
    },
    {
      title: 'High Potential',
      value: highPotentialCompanies.toString(),
      change: '+3',
      changeType: 'positive' as const,
      icon: '⭐'
    },
    {
      title: 'Actively Pursuing',
      value: activelyPursuing.toString(),
      change: '+2',
      changeType: 'positive' as const,
      icon: '🎯'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} hover>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className={`text-sm ${
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change} from last month
                </p>
              </div>
              <div className="text-2xl">{stat.icon}</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
