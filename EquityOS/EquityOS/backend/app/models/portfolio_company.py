from sqlalchemy import Column, Integer, String, DateTime, Float, Date, Text
from sqlalchemy.sql import func
from backend.app.database import Base

class PortfolioCompany(Base):
    __tablename__ = "portfolio_companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    industry = Column(String)
    description = Column(Text)
    acquisition_date = Column(Date)
    acquisition_price = Column(Float)
    current_revenue = Column(Float)
    current_ebitda = Column(Float)
    health_score = Column(Integer)
    exit_readiness = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
