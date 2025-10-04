from fastapi import APIRouter, Depends
from backend.app.models import User
from backend.app.schemas import ChatRequest, ChatResponse
from backend.app.utils.auth import get_current_user
from backend.app.services.ai_chat import process_chat_message

router = APIRouter(prefix="/api/chat", tags=["chat"])

@router.post("", response_model=ChatResponse)
async def chat(request: ChatRequest, current_user: User = Depends(get_current_user)):
    response = await process_chat_message(request.message)
    return {"response": response}
