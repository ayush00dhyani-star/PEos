import os
import json
from typing import Dict
from anthropic import Anthropic
import pdfplumber

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY")

async def extract_financial_data_from_pdf(file_path: str) -> Dict:
    if not ANTHROPIC_API_KEY:
        return {
            "error": "Anthropic API key not configured",
            "data": None
        }
    
    try:
        text_content = ""
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages[:10]:
                text_content += page.extract_text() or ""
        
        client = Anthropic(api_key=ANTHROPIC_API_KEY)
        
        prompt = f"""Extract financial data from this document. Return JSON with:
- revenue (number)
- ebitda (number)
- net_income (number)
- total_assets (number)
- total_liabilities (number)
- cash_flow (number)
- period_end (YYYY-MM-DD)

Document text:
{text_content[:5000]}

Return only valid JSON, no other text."""

        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}]
        )
        
        result_text = message.content[0].text
        
        start_idx = result_text.find('{')
        end_idx = result_text.rfind('}') + 1
        if start_idx != -1 and end_idx > start_idx:
            json_str = result_text[start_idx:end_idx]
            extracted_data = json.loads(json_str)
        else:
            extracted_data = json.loads(result_text)
        
        return {
            "error": None,
            "data": extracted_data
        }
    
    except Exception as e:
        return {
            "error": f"Error processing document: {str(e)}",
            "data": None
        }
