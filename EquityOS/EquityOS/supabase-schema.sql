-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Companies (Scored Companies)
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  revenue DECIMAL NOT NULL,
  employee_count INTEGER,
  description TEXT,
  website TEXT,
  overall_score INTEGER,
  growth_score INTEGER,
  financial_score INTEGER,
  market_score INTEGER,
  team_score INTEGER,
  reasoning TEXT,
  highlights JSONB,
  red_flags JSONB,
  recommendation TEXT,
  estimated_valuation TEXT,
  status TEXT DEFAULT 'new',
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Financial Models
CREATE TABLE financial_models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  model_type TEXT,
  assumptions JSONB,
  projections JSONB,
  valuation_output JSONB,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Background Checks
CREATE TABLE background_checks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  country TEXT,
  overall_risk_score INTEGER,
  risk_level TEXT,
  findings JSONB,
  red_flags JSONB,
  green_flags JSONB,
  ai_summary TEXT,
  recommendations JSONB,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Portfolio Companies
CREATE TABLE portfolio_companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES companies(id),
  investment_date DATE,
  investment_amount DECIMAL,
  ownership_percent DECIMAL,
  current_revenue DECIMAL,
  current_valuation DECIMAL,
  irr DECIMAL,
  moic DECIMAL,
  health_score INTEGER,
  health_status TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Users (for authentication)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT DEFAULT 'investor',
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX idx_companies_status ON companies(status);
CREATE INDEX idx_companies_industry ON companies(industry);
CREATE INDEX idx_companies_overall_score ON companies(overall_score);
CREATE INDEX idx_financial_models_company_id ON financial_models(company_id);
CREATE INDEX idx_background_checks_company_id ON background_checks(company_id);
CREATE INDEX idx_portfolio_companies_company_id ON portfolio_companies(company_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_financial_models_updated_at BEFORE UPDATE ON financial_models FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_background_checks_updated_at BEFORE UPDATE ON background_checks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_portfolio_companies_updated_at BEFORE UPDATE ON portfolio_companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
