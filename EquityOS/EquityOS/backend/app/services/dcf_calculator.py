from typing import Dict, List
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
import io

def calculate_dcf(
    revenue_projections: List[float],
    growth_rates: List[float],
    ebitda_margins: List[float],
    tax_rate: float = 0.25,
    capex_percent: float = 0.03,
    nwc_percent: float = 0.10,
    wacc: float = 0.10,
    terminal_growth: float = 0.025,
    years: int = 5
) -> Dict:
    
    fcf_projections = []
    for i in range(years):
        revenue = revenue_projections[i] if i < len(revenue_projections) else revenue_projections[-1] * (1 + growth_rates[-1])
        ebitda = revenue * ebitda_margins[i]
        ebit = ebitda
        nopat = ebit * (1 - tax_rate)
        capex = revenue * capex_percent
        nwc_change = revenue * nwc_percent if i == 0 else (revenue - revenue_projections[i-1]) * nwc_percent
        fcf = nopat - capex - nwc_change
        fcf_projections.append(fcf)
    
    pv_fcf = []
    for i, fcf in enumerate(fcf_projections):
        pv = fcf / ((1 + wacc) ** (i + 1))
        pv_fcf.append(pv)
    
    terminal_fcf = fcf_projections[-1] * (1 + terminal_growth)
    terminal_value = terminal_fcf / (wacc - terminal_growth)
    pv_terminal_value = terminal_value / ((1 + wacc) ** years)
    
    enterprise_value = sum(pv_fcf) + pv_terminal_value
    
    sensitivity_wacc = [wacc - 0.02, wacc - 0.01, wacc, wacc + 0.01, wacc + 0.02]
    sensitivity_growth = [terminal_growth - 0.005, terminal_growth, terminal_growth + 0.005]
    sensitivity_table = []
    
    for w in sensitivity_wacc:
        row = []
        for g in sensitivity_growth:
            tv = (fcf_projections[-1] * (1 + g)) / (w - g)
            pv_tv = tv / ((1 + w) ** years)
            pv_fcf_sens = sum([fcf / ((1 + w) ** (i + 1)) for i, fcf in enumerate(fcf_projections)])
            ev = pv_fcf_sens + pv_tv
            row.append(round(ev / 1000000, 2))
        sensitivity_table.append(row)
    
    return {
        "enterprise_value": round(enterprise_value / 1000000, 2),
        "fcf_projections": [round(fcf / 1000000, 2) for fcf in fcf_projections],
        "pv_fcf": [round(pv / 1000000, 2) for pv in pv_fcf],
        "terminal_value": round(terminal_value / 1000000, 2),
        "pv_terminal_value": round(pv_terminal_value / 1000000, 2),
        "sensitivity_table": sensitivity_table,
        "wacc_values": [round(w * 100, 2) for w in sensitivity_wacc],
        "growth_values": [round(g * 100, 2) for g in sensitivity_growth]
    }

def export_dcf_to_excel(dcf_result: Dict, company_name: str) -> bytes:
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "DCF Valuation"
    
    header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)
    
    ws['A1'] = f"DCF Valuation Analysis - {company_name}"
    ws['A1'].font = Font(size=14, bold=True)
    ws.merge_cells('A1:F1')
    
    ws['A3'] = "Valuation Summary"
    ws['A3'].font = Font(bold=True)
    
    ws['A4'] = "Enterprise Value ($M)"
    ws['B4'] = dcf_result['enterprise_value']
    
    ws['A6'] = "Free Cash Flow Projections ($M)"
    ws['A6'].font = Font(bold=True)
    
    for i, fcf in enumerate(dcf_result['fcf_projections']):
        ws[f'A{7+i}'] = f"Year {i+1}"
        ws[f'B{7+i}'] = fcf
    
    ws['A13'] = "Sensitivity Analysis ($M)"
    ws['A13'].font = Font(bold=True)
    
    ws['A14'] = "WACC \\ Growth"
    for i, g in enumerate(dcf_result['growth_values']):
        ws.cell(14, i+2, f"{g}%")
    
    for i, w in enumerate(dcf_result['wacc_values']):
        ws.cell(15+i, 1, f"{w}%")
        for j, val in enumerate(dcf_result['sensitivity_table'][i]):
            ws.cell(15+i, j+2, val)
    
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return output.getvalue()
