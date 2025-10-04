from sqlalchemy import Column, Integer, String, DateTime, Float, Text, Enum as SQLEnum
from sqlalchemy.sql import func
from backend.app.database import Base
import enum

class CompanyStatus(str, enum.Enum):
    IDENTIFIED = "identified"
    ANALYZING = "analyzing"
    DUE_DILIGENCE = "due_diligence"
    NEGOTIATING = "negotiating"
    PASSED = "passed"
    ACQUIRED = "acquired"

class TargetCompany(Base):
    __tablename__ = "target_companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    industry = Column(String)
    description = Column(Text)
    website = Column(String)
    revenue_estimate = Column(Float)
    funding_stage = Column(String)
    ai_score = Column(Integer)
    score_reasoning = Column(Text)
    status = Column(SQLEnum(CompanyStatus), default=CompanyStatus.IDENTIFIED)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
