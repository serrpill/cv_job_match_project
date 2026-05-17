from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import sys
from dotenv import load_dotenv

# Bağımlılıkları src klasöründen import edebilmek için yolu ekle
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from embedder import Embedder
from llm_analyzer import LLMAnalyzer

# .env dosyasını src klasörü içinden yükle
env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env')
load_dotenv(dotenv_path=env_path)

app = FastAPI(title="Semantic CV Matcher API")

# Arayüz ile haberleşebilmek için CORS ayarları (localhost:8000 için)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Her yerden isteğe izin ver
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Anahtarını kontrol et
API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    print("UYARI: GEMINI_API_KEY bulunamadı. LLM çalışmayacak!")

# Modelleri önbelleğe al
try:
    embedder = Embedder()
    analyzer = LLMAnalyzer(API_KEY) if API_KEY else None
except Exception as e:
    print(f"Modeller yüklenirken hata oluştu: {e}")
    embedder = None
    analyzer = None

class AnalysisRequest(BaseModel):
    cv_text: str
    job_text: str

@app.post("/api/analyze")
async def analyze_match(req: AnalysisRequest):
    if not embedder or not analyzer:
        raise HTTPException(status_code=500, detail="Modeller henüz yüklenemedi veya API Key eksik.")

    if not req.cv_text or not req.job_text:
        raise HTTPException(status_code=400, detail="CV ve İş İlanı metinleri boş olamaz.")

    # 1. Vektörel Benzerlik (Embedder)
    try:
        cv_embedding = embedder.generate_embeddings([req.cv_text])[0]
        job_embedding = embedder.generate_embeddings([req.job_text])[0]
        # Tensoru float'a çevir, shape'leri ayarla vs. embedder yapısına göre
        scores = embedder.calculate_similarity(job_embedding, cv_embedding)
        match_score = float(scores[0].item()) * 100 # % formuna getir
    except Exception as e:
        print(f"Embedder hatası: {e}")
        match_score = 50.0 # Hata durumunda varsayılan

    # 2. LLM Analizi (Gemini)
    try:
        analysis_json = analyzer.analyze_candidate(req.cv_text, req.job_text, match_score)
        if not analysis_json:
            raise HTTPException(status_code=500, detail="LLM geçerli bir JSON döndüremedi.")
        
        # Sonucu direkt UI'ın beklediği formatta dönüyoruz
        return analysis_json
    except Exception as e:
        print(f"LLM Analyzer hatası: {e}")
        raise HTTPException(status_code=500, detail=str(e))
