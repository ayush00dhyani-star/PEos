import React, { useState } from 'react'
import { Company } from '../lib/supabase'
import { useScoreCompany, useUpdateCompanyStatus } from '../hooks/useCompanies'
import { Button } from './ui/Button'
import { Card, CardContent } from './ui/Card'
import { formatCurrency } from '../lib/financials'

interface CompanyCardProps {
  company: Company
  onViewDetails?: (company: Company) => void
}

export function CompanyCard({ company, onViewDetails }: CompanyCardProps) {
  const [isScoring, setIsScoring] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  
  const scoreCompany = useScoreCompany()
  const updateStatus = useUpdateCompanyStatus()

  const handleScore = async () => {
    setIsScoring(true)
    try {
      await scoreCompany.mutateAsync({
        companyId: company.id,
        scoringData: {
          name: company.name,
          industry: company.industry,
          revenue: company.revenue,
          employee_count: company.employee_count,
          description: company.description,
          website: company.website
        }
      })
    } catch (error) {
      console.error('Error scoring company:', error)
    } finally {
      setIsScoring(false)
    }
  }

  const handleStatusUpdate = async (newStatus: string) => {
    setIsUpdatingStatus(true)
    try {
      await updateStatus.mutateAsync({
        companyId: company.id,
        status: newStatus
      })
    } catch (error) {
      console.error('Error updating status:', error)
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100'
    if (score >= 60) return 'text-blue-600 bg-blue-100'
    if (score >= 40) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'text-blue-600 bg-blue-100'
      case 'scored': return 'text-green-600 bg-green-100'
      case 'pursuing': return 'text-yellow-600 bg-yellow-100'
      case 'rejected': return 'text-red-600 bg-red-100'
      case 'acquired': return 'text-purple-600 bg-purple-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <Card hover onClick={() => onViewDetails?.(company)}>
      <CardContent>
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{company.name}</h3>
            <p className="text-sm text-gray-600 mb-2">{company.industry}</p>
            {company.website && (
              <a 
                href={company.website} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800"
                onClick={(e) => e.stopPropagation()}
              >
                Visit website →
              </a>
            )}
          </div>
          <div className="flex flex-col items-end space-y-2">
            {company.overall_score !== null ? (
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(company.overall_score)}`}>
                {company.overall_score}/100
              </div>
            ) : (
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  handleScore()
                }}
                loading={isScoring}
                disabled={isScoring}
              >
                Score with AI
              </Button>
            )}
            <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(company.status)}`}>
              {company.status.charAt(0).toUpperCase() + company.status.slice(1)}
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Revenue:</span>
            <span className="font-medium">{formatCurrency(company.revenue)}</span>
          </div>
          {company.employee_count && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Employees:</span>
              <span className="font-medium">{company.employee_count.toLocaleString()}</span>
            </div>
          )}
          {company.estimated_valuation && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Est. Valuation:</span>
              <span className="font-medium">{company.estimated_valuation}</span>
            </div>
          )}
        </div>

        {company.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">{company.description}</p>
        )}

        {company.overall_score !== null && (
          <div className="space-y-2 mb-4">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-600">Growth:</span>
                <span className="font-medium">{company.growth_score || 0}/100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Financial:</span>
                <span className="font-medium">{company.financial_score || 0}/100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Market:</span>
                <span className="font-medium">{company.market_score || 0}/100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Team:</span>
                <span className="font-medium">{company.team_score || 0}/100</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            {company.status === 'scored' && (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation()
                  handleStatusUpdate('pursuing')
                }}
                loading={isUpdatingStatus}
                disabled={isUpdatingStatus}
              >
                Pursue
              </Button>
            )}
            {company.status === 'pursuing' && (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation()
                  handleStatusUpdate('rejected')
                }}
                loading={isUpdatingStatus}
                disabled={isUpdatingStatus}
              >
                Reject
              </Button>
            )}
          </div>
          <span className="text-xs text-gray-500">
            {new Date(company.created_at).toLocaleDateString()}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
