import os
from openai import OpenAI

OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")

async def process_chat_message(message: str) -> str:
    if not OPENAI_API_KEY:
        return "OpenAI API key not configured. Please add OPENAI_API_KEY to environment variables to enable chat functionality."
    
    try:
        client = OpenAI(api_key=OPENAI_API_KEY)
        
        system_prompt = """You are an AI assistant for a private equity operating system. 
You help PE firms analyze companies, perform valuations, and manage portfolios.
Provide professional, data-driven responses relevant to private equity operations."""

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": message}
            ]
        )
        
        return response.choices[0].message.content
    
    except Exception as e:
        return f"Error processing chat message: {str(e)}"
