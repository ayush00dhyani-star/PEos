import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, Company } from '../lib/supabase'
import { scoreCompany, CompanyScoringData } from '../lib/openai'
import { toast } from 'sonner'

export function useCompanies() {
  return useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data as Company[]
    }
  })
}

export function useCompany(id: string) {
  return useQuery({
    queryKey: ['company', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) throw error
      return data as Company
    },
    enabled: !!id
  })
}

export function useCreateCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (companyData: Omit<Company, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('companies')
        .insert([companyData])
        .select()
        .single()
      
      if (error) throw error
      return data as Company
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] })
      toast.success('Company added successfully')
    },
    onError: (error) => {
      toast.error('Failed to add company')
      console.error('Error creating company:', error)
    }
  })
}

export function useScoreCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ companyId, scoringData }: { companyId: string; scoringData: CompanyScoringData }) => {
      // Get AI score
      const aiScore = await scoreCompany(scoringData)
      
      // Update company with AI score
      const { data, error } = await supabase
        .from('companies')
        .update({
          overall_score: aiScore.overall_score,
          growth_score: aiScore.growth_score,
          financial_score: aiScore.financial_score,
          market_score: aiScore.market_score,
          team_score: aiScore.team_score,
          reasoning: aiScore.reasoning,
          highlights: aiScore.highlights,
          red_flags: aiScore.red_flags,
          recommendation: aiScore.recommendation,
          estimated_valuation: aiScore.estimated_valuation,
          status: 'scored'
        })
        .eq('id', companyId)
        .select()
        .single()
      
      if (error) throw error
      return data as Company
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] })
      toast.success('Company scored successfully')
    },
    onError: (error) => {
      toast.error('Failed to score company')
      console.error('Error scoring company:', error)
    }
  })
}

export function useUpdateCompanyStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ companyId, status }: { companyId: string; status: string }) => {
      const { data, error } = await supabase
        .from('companies')
        .update({ status })
        .eq('id', companyId)
        .select()
        .single()
      
      if (error) throw error
      return data as Company
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] })
      toast.success('Company status updated')
    },
    onError: (error) => {
      toast.error('Failed to update company status')
      console.error('Error updating company status:', error)
    }
  })
}
