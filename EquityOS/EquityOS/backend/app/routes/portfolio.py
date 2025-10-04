from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.app.database import get_db
from backend.app.models import User, PortfolioCompany
from backend.app.schemas import PortfolioCompanyResponse
from backend.app.utils.auth import get_current_user

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])

@router.get("", response_model=List[PortfolioCompanyResponse])
def get_portfolio(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    companies = db.query(PortfolioCompany).order_by(PortfolioCompany.health_score.desc().nullslast()).all()
    return companies

@router.get("/{company_id}", response_model=PortfolioCompanyResponse)
def get_portfolio_company(company_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    company = db.query(PortfolioCompany).filter(PortfolioCompany.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Portfolio company not found")
    return company
