import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
})

export interface CompanyScoringData {
  name: string
  industry: string
  revenue: number
  employee_count?: number
  description?: string
  website?: string
}

export interface CompanyScore {
  overall_score: number
  growth_score: number
  financial_score: number
  market_score: number
  team_score: number
  reasoning: string
  highlights: string[]
  red_flags: string[]
  recommendation: string
  estimated_valuation: string
}

export interface BackgroundCheckData {
  company_name: string
  industry: string
  country: string
  description?: string
}

export interface BackgroundCheckResult {
  overall_risk_score: number
  risk_level: string
  findings: {
    financial: string[]
    legal: string[]
    operational: string[]
    market: string[]
  }
  red_flags: string[]
  green_flags: string[]
  ai_summary: string
  recommendations: string[]
}

export async function scoreCompany(data: CompanyScoringData): Promise<CompanyScore> {
  const prompt = `You are a senior private equity analyst with 15+ years of experience. Analyze this company and provide a comprehensive investment assessment.

Company Details:
- Name: ${data.name}
- Industry: ${data.industry}
- Revenue: $${data.revenue.toLocaleString()}
- Employee Count: ${data.employee_count || 'Not specified'}
- Description: ${data.description || 'Not provided'}
- Website: ${data.website || 'Not provided'}

Please provide a detailed analysis in the following JSON format:
{
  "overall_score": [0-100],
  "growth_score": [0-100],
  "financial_score": [0-100],
  "market_score": [0-100],
  "team_score": [0-100],
  "reasoning": "Detailed explanation of the overall score and key factors",
  "highlights": ["Key positive factors", "Strengths", "Opportunities"],
  "red_flags": ["Risk factors", "Concerns", "Challenges"],
  "recommendation": "BUY/AVOID/CONSIDER with brief reasoning",
  "estimated_valuation": "Estimated valuation range (e.g., $50M-$75M)"
}

Consider factors like:
- Market size and growth potential
- Competitive positioning
- Financial health and scalability
- Management team quality
- Technology/IP advantages
- Regulatory environment
- Exit potential
- Risk factors

Be thorough but concise. Focus on actionable insights for private equity investment decisions.`

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1000
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    return JSON.parse(content)
  } catch (error) {
    console.error('Error scoring company:', error)
    throw new Error('Failed to score company with AI')
  }
}

export async function runBackgroundCheck(data: BackgroundCheckData): Promise<BackgroundCheckResult> {
  const prompt = `You are a due diligence specialist conducting a comprehensive background check for a private equity investment.

Company Details:
- Name: ${data.company_name}
- Industry: ${data.industry}
- Country: ${data.country}
- Description: ${data.description || 'Not provided'}

Conduct a thorough risk assessment across all key areas and provide results in this JSON format:
{
  "overall_risk_score": [0-100],
  "risk_level": "LOW/MEDIUM/HIGH/CRITICAL",
  "findings": {
    "financial": ["Financial risk factors", "Credit concerns", "Revenue stability issues"],
    "legal": ["Legal issues", "Regulatory concerns", "Compliance risks"],
    "operational": ["Operational risks", "Management issues", "Process concerns"],
    "market": ["Market risks", "Competitive threats", "Industry challenges"]
  },
  "red_flags": ["Critical warning signs", "Deal breakers", "Major concerns"],
  "green_flags": ["Positive indicators", "Strengths", "Opportunities"],
  "ai_summary": "Executive summary of key findings and overall risk assessment",
  "recommendations": ["Specific actions to take", "Due diligence steps", "Risk mitigation strategies"]
}

Consider factors like:
- Financial stability and performance
- Legal and regulatory compliance
- Management team background
- Market position and competition
- Operational efficiency
- Technology and IP
- Environmental, social, and governance factors
- Country-specific risks
- Industry-specific challenges

Be comprehensive but focus on material risks that could impact investment decisions.`

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.6,
      max_tokens: 1200
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    return JSON.parse(content)
  } catch (error) {
    console.error('Error running background check:', error)
    throw new Error('Failed to run background check with AI')
  }
}

export async function generateChatResponse(message: string): Promise<string> {
  const prompt = `You are an AI assistant specialized in private equity and investment analysis. You help with:
- Deal sourcing and evaluation
- Financial modeling and valuation
- Due diligence processes
- Portfolio management
- Market analysis
- Investment strategies

User message: ${message}

Provide a helpful, professional response focused on private equity best practices. Be concise but thorough.`

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    })

    return response.choices[0]?.message?.content || 'I apologize, but I could not generate a response.'
  } catch (error) {
    console.error('Error generating chat response:', error)
    throw new Error('Failed to generate AI response')
  }
}
