from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
import os
import tempfile
from backend.app.database import get_db
from backend.app.models import User, PortfolioCompany, FinancialStatement
from backend.app.utils.auth import get_current_user
from backend.app.services.document_processor import extract_financial_data_from_pdf
from datetime import datetime

router = APIRouter(prefix="/api/documents", tags=["documents"])

@router.post("/upload/{company_id}")
async def upload_financial_document(
    company_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    company = db.query(PortfolioCompany).filter(PortfolioCompany.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_file:
        content = await file.read()
        tmp_file.write(content)
        tmp_file_path = tmp_file.name
    
    try:
        result = await extract_financial_data_from_pdf(tmp_file_path)
        
        if result['error']:
            return {"success": False, "error": result['error']}
        
        data = result['data']
        
        if data:
            statement = FinancialStatement(
                company_id=company_id,
                statement_type="income_statement",
                period_end=datetime.strptime(data.get('period_end', '2024-01-01'), '%Y-%m-%d').date(),
                revenue=data.get('revenue'),
                ebitda=data.get('ebitda'),
                net_income=data.get('net_income'),
                cash_flow=data.get('cash_flow'),
                total_assets=data.get('total_assets'),
                total_liabilities=data.get('total_liabilities')
            )
            db.add(statement)
            db.commit()
            db.refresh(statement)
        
        return {"success": True, "data": data}
    
    finally:
        os.unlink(tmp_file_path)
