from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.database import Base, engine
from backend.app.routes import auth, targets, portfolio, chat, valuation, documents

Base.metadata.create_all(bind=engine)

app = FastAPI(title="PE Command - Private Equity Operating System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(targets.router)
app.include_router(portfolio.router)
app.include_router(chat.router)
app.include_router(valuation.router)
app.include_router(documents.router)

@app.get("/")
def read_root():
    return {"message": "PE Command API is running"}

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}
