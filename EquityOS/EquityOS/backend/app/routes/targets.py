from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.app.database import get_db
from backend.app.models import User, TargetCompany
from backend.app.schemas import TargetCompanyCreate, TargetCompanyResponse
from backend.app.utils.auth import get_current_user
from backend.app.services.ai_scoring import score_company_with_ai

router = APIRouter(prefix="/api/targets", tags=["targets"])

@router.get("", response_model=List[TargetCompanyResponse])
def get_targets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    targets = db.query(TargetCompany).order_by(TargetCompany.ai_score.desc().nullslast()).all()
    return targets

@router.get("/{target_id}", response_model=TargetCompanyResponse)
def get_target(target_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    target = db.query(TargetCompany).filter(TargetCompany.id == target_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Target company not found")
    return target

@router.post("", response_model=TargetCompanyResponse)
def create_target(target_data: TargetCompanyCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    new_target = TargetCompany(**target_data.dict())
    db.add(new_target)
    db.commit()
    db.refresh(new_target)
    return new_target

@router.post("/{target_id}/score", response_model=TargetCompanyResponse)
async def score_target(target_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    target = db.query(TargetCompany).filter(TargetCompany.id == target_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Target company not found")
    
    scoring_result = await score_company_with_ai(target)
    target.ai_score = scoring_result["score"]
    target.score_reasoning = scoring_result["reasoning"]
    
    db.commit()
    db.refresh(target)
    return target
