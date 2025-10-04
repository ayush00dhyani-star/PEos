import os
import json
from openai import OpenAI

OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")

async def score_company_with_ai(target):
    if not OPENAI_API_KEY:
        return {
            "score": 50,
            "reasoning": "OpenAI API key not configured. Please add OPENAI_API_KEY to environment variables."
        }
    
    try:
        client = OpenAI(api_key=OPENAI_API_KEY)
        
        prompt = f"""You are a private equity investment analyst. Score this acquisition target from 0-100.

Company Information:
- Name: {target.name}
- Industry: {target.industry or 'Not specified'}
- Description: {target.description or 'Not specified'}
- Revenue Estimate: ${target.revenue_estimate or 'Unknown'}
- Funding Stage: {target.funding_stage or 'Unknown'}

Scoring Criteria:
- Growth trajectory (30%)
- Financial health (25%)
- Market position (20%)
- Strategic fit (15%)
- Team quality (10%)

Respond with JSON in this format:
{{"score": number (0-100), "reasoning": "detailed explanation of the score"}}"""

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"}
        )
        
        result = json.loads(response.choices[0].message.content)
        return {
            "score": min(100, max(0, int(result.get("score", 50)))),
            "reasoning": result.get("reasoning", "No reasoning provided")
        }
    
    except Exception as e:
        return {
            "score": 50,
            "reasoning": f"Error scoring company: {str(e)}"
        }
