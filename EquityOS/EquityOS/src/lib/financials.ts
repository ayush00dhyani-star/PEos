export interface DCFInputs {
  company_name: string
  revenue_projections: number[]
  growth_rates: number[]
  ebitda_margins: number[]
  wacc: number
  terminal_growth: number
  tax_rate: number
  capex_percent: number
  nwc_percent: number
  years: number
}

export interface DCFOutput {
  enterprise_value: number
  pv_terminal_value: number
  fcf_projections: number[]
  sensitivity_table: number[][]
  wacc_values: number[]
  growth_values: number[]
  revenue_projections: number[]
  ebitda_projections: number[]
  fcf_projections_detailed: {
    revenue: number
    ebitda: number
    ebit: number
    nopat: number
    capex: number
    nwc_change: number
    fcf: number
    pv_fcf: number
  }[]
}

export function calculateDCF(inputs: DCFInputs): DCFOutput {
  const {
    revenue_projections,
    growth_rates,
    ebitda_margins,
    wacc,
    terminal_growth,
    tax_rate,
    capex_percent,
    nwc_percent,
    years
  } = inputs

  // Calculate EBITDA projections
  const ebitda_projections = revenue_projections.map((revenue, i) => 
    revenue * ebitda_margins[i]
  )

  // Calculate detailed FCF projections
  const fcf_projections_detailed = revenue_projections.map((revenue, i) => {
    const ebitda = ebitda_projections[i]
    const ebit = ebitda // Simplified - assuming no D&A
    const nopat = ebit * (1 - tax_rate)
    const capex = revenue * capex_percent
    const nwc_change = i === 0 ? 0 : (revenue - revenue_projections[i-1]) * nwc_percent
    const fcf = nopat - capex - nwc_change
    const pv_fcf = fcf / Math.pow(1 + wacc, i + 1)

    return {
      revenue,
      ebitda,
      ebit,
      nopat,
      capex,
      nwc_change,
      fcf,
      pv_fcf
    }
  })

  // Calculate FCF projections
  const fcf_projections = fcf_projections_detailed.map(projection => projection.fcf)

  // Calculate terminal value
  const terminal_fcf = fcf_projections[years - 1] * (1 + terminal_growth)
  const terminal_value = terminal_fcf / (wacc - terminal_growth)
  const pv_terminal_value = terminal_value / Math.pow(1 + wacc, years)

  // Calculate enterprise value
  const pv_fcf_sum = fcf_projections_detailed.reduce((sum, projection) => sum + projection.pv_fcf, 0)
  const enterprise_value = pv_fcf_sum + pv_terminal_value

  // Generate sensitivity analysis
  const wacc_values = [wacc - 0.02, wacc - 0.01, wacc, wacc + 0.01, wacc + 0.02]
  const growth_values = [terminal_growth - 0.01, terminal_growth - 0.005, terminal_growth, terminal_growth + 0.005, terminal_growth + 0.01]

  const sensitivity_table = wacc_values.map(wacc_val => 
    growth_values.map(growth_val => {
      const terminal_fcf_sens = fcf_projections[years - 1] * (1 + growth_val)
      const terminal_value_sens = terminal_fcf_sens / (wacc_val - growth_val)
      const pv_terminal_value_sens = terminal_value_sens / Math.pow(1 + wacc_val, years)
      return pv_fcf_sum + pv_terminal_value_sens
    })
  )

  return {
    enterprise_value: enterprise_value / 1000000, // Convert to millions
    pv_terminal_value: pv_terminal_value / 1000000,
    fcf_projections: fcf_projections.map(fcf => fcf / 1000000),
    sensitivity_table: sensitivity_table.map(row => row.map(val => val / 1000000)),
    wacc_values: wacc_values.map(val => val * 100),
    growth_values: growth_values.map(val => val * 100),
    revenue_projections: revenue_projections.map(rev => rev / 1000000),
    ebitda_projections: ebitda_projections.map(ebitda => ebitda / 1000000),
    fcf_projections_detailed: fcf_projections_detailed.map(proj => ({
      ...proj,
      revenue: proj.revenue / 1000000,
      ebitda: proj.ebitda / 1000000,
      ebit: proj.ebit / 1000000,
      nopat: proj.nopat / 1000000,
      capex: proj.capex / 1000000,
      nwc_change: proj.nwc_change / 1000000,
      fcf: proj.fcf / 1000000,
      pv_fcf: proj.pv_fcf / 1000000
    }))
  }
}

export function calculateIRR(cashFlows: number[]): number {
  // Simple IRR calculation using Newton-Raphson method
  let rate = 0.1 // Initial guess
  const tolerance = 0.0001
  const maxIterations = 100

  for (let i = 0; i < maxIterations; i++) {
    let npv = 0
    let npvDerivative = 0

    for (let j = 0; j < cashFlows.length; j++) {
      const discountFactor = Math.pow(1 + rate, j)
      npv += cashFlows[j] / discountFactor
      npvDerivative -= (j * cashFlows[j]) / (discountFactor * (1 + rate))
    }

    if (Math.abs(npv) < tolerance) {
      return rate
    }

    rate = rate - npv / npvDerivative
  }

  return rate
}

export function calculateMOIC(initialInvestment: number, currentValue: number): number {
  return currentValue / initialInvestment
}

export function formatCurrency(amount: number, decimals: number = 0): string {
  if (amount >= 1000000000) {
    return `$${(amount / 1000000000).toFixed(decimals)}B`
  } else if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(decimals)}M`
  } else if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(decimals)}K`
  } else {
    return `$${amount.toFixed(decimals)}`
  }
}

export function formatPercentage(value: number, decimals: number = 1): string {
  return `${(value * 100).toFixed(decimals)}%`
}
