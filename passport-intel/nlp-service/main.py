from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(title="Passport Content Intelligence NLP API")

class PostInput(BaseModel):
    id: str
    content: str
    
class SentimentResponse(BaseModel):
    id: str
    sentiment: str
    confidence: float
    
class LanguageResponse(BaseModel):
    id: str
    language: str

class SummaryResponse(BaseModel):
    id: str
    summary: str

@app.get("/")
def read_root():
    return {"status": "ok", "service": "nlp-service"}

@app.post("/analyze/sentiment", response_model=SentimentResponse)
def analyze_sentiment(post: PostInput):
    # Mock sentiment logic for now
    return {"id": post.id, "sentiment": "Neutral", "confidence": 0.85}

@app.post("/analyze/language", response_model=LanguageResponse)
def detect_language(post: PostInput):
    # Mock language detection logic
    return {"id": post.id, "language": "en"}

@app.post("/analyze/summary", response_model=SummaryResponse)
def summarize_post(post: PostInput):
    # Mock summary logic
    return {"id": post.id, "summary": "User reports a general issue regarding passport application."}

# Run with: uvicorn main:app --reload --host 0.0.0.0 --port 8000
