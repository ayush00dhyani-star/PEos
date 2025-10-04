from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from typing import List
from backend.app.models import User
from backend.app.utils.auth import get_current_user
from backend.app.services.dcf_calculator import calculate_dcf, export_dcf_to_excel

router = APIRouter(prefix="/api/valuation", tags=["valuation"])

class DCFRequest(BaseModel):
    company_name: str
    revenue_projections: List[float]
    growth_rates: List[float]
    ebitda_margins: List[float]
    tax_rate: float = 0.25
    capex_percent: float = 0.03
    nwc_percent: float = 0.10
    wacc: float = 0.10
    terminal_growth: float = 0.025
    years: int = 5

@router.post("/dcf")
def calculate_dcf_valuation(
    request: DCFRequest,
    current_user: User = Depends(get_current_user)
):
    if request.wacc <= request.terminal_growth:
        raise HTTPException(
            status_code=400,
            detail="WACC must be greater than terminal growth rate to prevent division by zero or negative values"
        )
    
    result = calculate_dcf(
        revenue_projections=request.revenue_projections,
        growth_rates=request.growth_rates,
        ebitda_margins=request.ebitda_margins,
        tax_rate=request.tax_rate,
        capex_percent=request.capex_percent,
        nwc_percent=request.nwc_percent,
        wacc=request.wacc,
        terminal_growth=request.terminal_growth,
        years=request.years
    )
    return result

@router.post("/dcf/export")
def export_dcf(
    request: DCFRequest,
    current_user: User = Depends(get_current_user)
):
    if request.wacc <= request.terminal_growth:
        raise HTTPException(
            status_code=400,
            detail="WACC must be greater than terminal growth rate to prevent division by zero or negative values"
        )
    
    result = calculate_dcf(
        revenue_projections=request.revenue_projections,
        growth_rates=request.growth_rates,
        ebitda_margins=request.ebitda_margins,
        tax_rate=request.tax_rate,
        capex_percent=request.capex_percent,
        nwc_percent=request.nwc_percent,
        wacc=request.wacc,
        terminal_growth=request.terminal_growth,
        years=request.years
    )
    
    excel_data = export_dcf_to_excel(result, request.company_name)
    
    return Response(
        content=excel_data,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={request.company_name}_DCF.xlsx"}
    )
