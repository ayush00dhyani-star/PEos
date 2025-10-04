from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime, date

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    username: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class UserResponse(BaseModel):
    id: int
    email: str
    role: str
    subscription_tier: str
    created_at: datetime

    class Config:
        from_attributes = True

class TargetCompanyCreate(BaseModel):
    name: str
    industry: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    revenue_estimate: Optional[float] = None
    funding_stage: Optional[str] = None

class TargetCompanyResponse(BaseModel):
    id: int
    name: str
    industry: Optional[str]
    description: Optional[str]
    website: Optional[str]
    revenue_estimate: Optional[float]
    funding_stage: Optional[str]
    ai_score: Optional[int]
    score_reasoning: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class PortfolioCompanyResponse(BaseModel):
    id: int
    name: str
    industry: Optional[str]
    acquisition_date: Optional[date]
    current_revenue: Optional[float]
    current_ebitda: Optional[float]
    health_score: Optional[int]
    exit_readiness: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True

class NotificationResponse(BaseModel):
    id: int
    type: str
    severity: str
    message: str
    read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
