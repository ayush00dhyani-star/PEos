import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Company {
  id: string
  name: string
  industry: string
  revenue: number
  employee_count?: number
  description?: string
  website?: string
  overall_score?: number
  growth_score?: number
  financial_score?: number
  market_score?: number
  team_score?: number
  reasoning?: string
  highlights?: any
  red_flags?: any
  recommendation?: string
  estimated_valuation?: string
  status: string
  created_at: string
  updated_at: string
}

export interface FinancialModel {
  id: string
  company_id: string
  model_type?: string
  assumptions?: any
  projections?: any
  valuation_output?: any
  created_at: string
  updated_at: string
}

export interface BackgroundCheck {
  id: string
  company_id: string
  country?: string
  overall_risk_score?: number
  risk_level?: string
  findings?: any
  red_flags?: any
  green_flags?: any
  ai_summary?: string
  recommendations?: any
  created_at: string
  updated_at: string
}

export interface PortfolioCompany {
  id: string
  company_id: string
  investment_date?: string
  investment_amount?: number
  ownership_percent?: number
  current_revenue?: number
  current_valuation?: number
  irr?: number
  moic?: number
  health_score?: number
  health_status?: string
  created_at: string
  updated_at: string
}

export interface User {
  id: string
  email: string
  name?: string
  role: string
  created_at: string
  updated_at: string
}
