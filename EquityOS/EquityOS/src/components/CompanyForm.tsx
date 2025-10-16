import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCreateCompany, useScoreCompany } from '../hooks/useCompanies'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Card, CardContent, CardHeader } from './ui/Card'
import { CompanyScoringData } from '../lib/openai'

const companySchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  industry: z.string().min(1, 'Industry is required'),
  revenue: z.number().min(0, 'Revenue must be positive'),
  employee_count: z.number().min(0).optional(),
  description: z.string().optional(),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal(''))
})

type CompanyFormData = z.infer<typeof companySchema>

interface CompanyFormProps {
  onSuccess?: () => void
  onCancel?: () => void
}

export function CompanyForm({ onSuccess, onCancel }: CompanyFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showScoring, setShowScoring] = useState(false)
  
  const createCompany = useCreateCompany()
  const scoreCompany = useScoreCompany()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema)
  })

  const watchedValues = watch()

  const onSubmit = async (data: CompanyFormData) => {
    setIsSubmitting(true)
    
    try {
      // Create company first
      const companyData = {
        name: data.name,
        industry: data.industry,
        revenue: data.revenue,
        employee_count: data.employee_count,
        description: data.description,
        website: data.website,
        status: 'new'
      }

      const newCompany = await createCompany.mutateAsync(companyData)
      
      // If user wants to score immediately, do it
      if (showScoring) {
        const scoringData: CompanyScoringData = {
          name: data.name,
          industry: data.industry,
          revenue: data.revenue,
          employee_count: data.employee_count,
          description: data.description,
          website: data.website
        }
        
        await scoreCompany.mutateAsync({
          companyId: newCompany.id,
          scoringData
        })
      }

      reset()
      onSuccess?.()
    } catch (error) {
      console.error('Error creating company:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    reset()
    onCancel?.()
  }

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Add New Company</h3>
        <p className="text-sm text-gray-600">Enter company details for AI analysis and scoring</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Company Name"
              {...register('name')}
              error={errors.name?.message}
              placeholder="Enter company name"
              required
            />
            
            <Input
              label="Industry"
              {...register('industry')}
              error={errors.industry?.message}
              placeholder="e.g., Technology, Healthcare"
              required
            />
            
            <Input
              label="Revenue ($)"
              type="number"
              {...register('revenue', { valueAsNumber: true })}
              error={errors.revenue?.message}
              placeholder="1000000"
              required
            />
            
            <Input
              label="Employee Count"
              type="number"
              {...register('employee_count', { valueAsNumber: true })}
              error={errors.employee_count?.message}
              placeholder="50"
            />
            
            <Input
              label="Website"
              type="url"
              {...register('website')}
              error={errors.website?.message}
              placeholder="https://example.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
              placeholder="Brief description of the company and why it's a target"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="score-immediately"
              checked={showScoring}
              onChange={(e) => setShowScoring(e.target.checked)}
              className="h-4 w-4 text-gray-600 focus:ring-gray-500 border-gray-300 rounded"
            />
            <label htmlFor="score-immediately" className="ml-2 text-sm text-gray-700">
              Score with AI immediately after adding
            </label>
          </div>

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {showScoring ? 'Add & Score Company' : 'Add Company'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
