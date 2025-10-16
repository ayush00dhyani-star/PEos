import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { runBackgroundCheck, BackgroundCheckData, BackgroundCheckResult } from '../lib/openai'
import { supabase } from '../lib/supabase'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Card, CardContent, CardHeader } from './ui/Card'
import { toast } from 'sonner'

const backgroundCheckSchema = z.object({
  country: z.string().min(1, 'Country is required'),
  description: z.string().optional()
})

type BackgroundCheckFormData = z.infer<typeof backgroundCheckSchema>

interface BackgroundCheckModalProps {
  company: {
    id: string
    name: string
    industry: string
    description?: string
  }
  isOpen: boolean
  onClose: () => void
}

export function BackgroundCheckModal({ company, isOpen, onClose }: BackgroundCheckModalProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [result, setResult] = useState<BackgroundCheckResult | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<BackgroundCheckFormData>({
    resolver: zodResolver(backgroundCheckSchema)
  })

  const onSubmit = async (data: BackgroundCheckFormData) => {
    setIsRunning(true)
    setResult(null)

    try {
      const checkData: BackgroundCheckData = {
        company_name: company.name,
        industry: company.industry,
        country: data.country,
        description: data.description || company.description
      }

      const checkResult = await runBackgroundCheck(checkData)
      setResult(checkResult)
    } catch (error) {
      console.error('Error running background check:', error)
      toast.error('Failed to run background check')
    } finally {
      setIsRunning(false)
    }
  }

  const handleSave = async () => {
    if (!result) return

    setIsSaving(true)
    try {
      const { error } = await supabase
        .from('background_checks')
        .insert([{
          company_id: company.id,
          country: result.overall_risk_score ? 'Unknown' : 'Unknown', // We'll get this from form
          overall_risk_score: result.overall_risk_score,
          risk_level: result.risk_level,
          findings: result.findings,
          red_flags: result.red_flags,
          green_flags: result.green_flags,
          ai_summary: result.ai_summary,
          recommendations: result.recommendations
        }])

      if (error) throw error

      toast.success('Background check saved successfully')
      onClose()
    } catch (error) {
      console.error('Error saving background check:', error)
      toast.error('Failed to save background check')
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    reset()
    setResult(null)
    onClose()
  }

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'LOW': return 'text-green-600 bg-green-100'
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100'
      case 'HIGH': return 'text-orange-600 bg-orange-100'
      case 'CRITICAL': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-semibold">Background Check</h3>
              <p className="text-sm text-gray-600">{company.name}</p>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </CardHeader>

        <CardContent>
          {!result ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Country"
                  {...register('country')}
                  error={errors.country?.message}
                  placeholder="e.g., United States, United Kingdom"
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Context
                  </label>
                  <textarea
                    {...register('description')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                    placeholder="Any additional information about the company..."
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">What we'll analyze:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Financial stability and performance</li>
                  <li>• Legal and regulatory compliance</li>
                  <li>• Management team background</li>
                  <li>• Market position and competition</li>
                  <li>• Operational efficiency</li>
                  <li>• Country-specific risks</li>
                </ul>
              </div>

              <div className="flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isRunning}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={isRunning}
                  disabled={isRunning}
                >
                  Run Background Check
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Risk Summary */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold">Risk Assessment</h4>
                  <div className={`px-4 py-2 rounded-full font-medium ${getRiskColor(result.risk_level)}`}>
                    {result.risk_level} RISK ({result.overall_risk_score}/100)
                  </div>
                </div>
                <p className="text-gray-700">{result.ai_summary}</p>
              </div>

              {/* Findings by Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-gray-900 mb-3">Financial Findings</h5>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {result.findings.financial.map((finding, index) => (
                      <li key={index}>• {finding}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 mb-3">Legal Findings</h5>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {result.findings.legal.map((finding, index) => (
                      <li key={index}>• {finding}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 mb-3">Operational Findings</h5>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {result.findings.operational.map((finding, index) => (
                      <li key={index}>• {finding}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 mb-3">Market Findings</h5>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {result.findings.market.map((finding, index) => (
                      <li key={index}>• {finding}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Red Flags */}
              {result.red_flags.length > 0 && (
                <div className="bg-red-50 p-4 rounded-lg">
                  <h5 className="font-medium text-red-900 mb-2">🚨 Red Flags</h5>
                  <ul className="space-y-1 text-sm text-red-800">
                    {result.red_flags.map((flag, index) => (
                      <li key={index}>• {flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Green Flags */}
              {result.green_flags.length > 0 && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h5 className="font-medium text-green-900 mb-2">✅ Green Flags</h5>
                  <ul className="space-y-1 text-sm text-green-800">
                    {result.green_flags.map((flag, index) => (
                      <li key={index}>• {flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h5 className="font-medium text-blue-900 mb-2">📋 Recommendations</h5>
                <ul className="space-y-1 text-sm text-blue-800">
                  {result.recommendations.map((rec, index) => (
                    <li key={index}>• {rec}</li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setResult(null)}
                  disabled={isSaving}
                >
                  Run Another Check
                </Button>
                <Button
                  onClick={handleSave}
                  loading={isSaving}
                  disabled={isSaving}
                >
                  Save Results
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </div>
    </div>
  )
}
