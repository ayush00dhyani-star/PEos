from sqlalchemy import Column, Integer, String, DateTime, Float, Date, ForeignKey, Enum as SQLEnum
from sqlalchemy.sql import func
from backend.app.database import Base
import enum

class StatementType(str, enum.Enum):
    INCOME = "income_statement"
    BALANCE = "balance_sheet"
    CASH_FLOW = "cash_flow"

class FinancialStatement(Base):
    __tablename__ = "financial_statements"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("portfolio_companies.id"), nullable=False)
    statement_type = Column(SQLEnum(StatementType), nullable=False)
    period_end = Column(Date, nullable=False)
    revenue = Column(Float)
    ebitda = Column(Float)
    net_income = Column(Float)
    cash_flow = Column(Float)
    total_assets = Column(Float)
    total_liabilities = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
