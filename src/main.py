import pandas as pd
import os
import json
from embedder import Embedder
from llm_analyzer import LLMAnalyzer
import google.generativeai as genai
from dotenv import load_dotenv

def main():
    # Çevresel değişkenleri (Environment variables) yükle
    load_dotenv()

    # --- AYARLAR ---
    API_KEY = os.getenv("GEMINI_API_KEY")
    if not API_KEY:
        raise ValueError("Kritik Hata: API Anahtarı bulunamadı! Lütfen .env dosyasına GEMINI_API_KEY değerini ekleyin.")

    PROCESSED_PATH = "data/processed"
    OUTPUT_PATH = "outputs"
    
    if not os.path.exists(OUTPUT_PATH):
        os.makedirs(OUTPUT_PATH)

    # 1. Verileri Yükle
    print("Veriler yükleniyor...")
    resumes_df = pd.read_csv(os.path.join(PROCESSED_PATH, "cleaned_resumes.csv"))
    jobs_df = pd.read_csv(os.path.join(PROCESSED_PATH, "cleaned_jobs.csv"))

    # 2. Modelleri Başlat
    embedder = Embedder()
    analyzer = LLMAnalyzer(API_KEY)

    # 3. İlk İş İlanı İçin Analiz Yap (Örnek)
    sample_job = jobs_df.iloc[0]['cleaned_job_description']
    print("\nİş ilanı için en uygun adaylar aranıyor...")

    # 4. Vektörel Eşleştirme (Katman 1)
    resume_embeddings = embedder.generate_embeddings(resumes_df['cleaned_text'].astype(str).tolist())
    job_embedding = embedder.generate_embeddings([sample_job])[0]
    
    scores = embedder.calculate_similarity(job_embedding, resume_embeddings)[0]
    resumes_df['match_score'] = scores.cpu().tolist()

    # 5. Eşiği Geçen Adayları LLM'e Gönder (Katman 2)
    THRESHOLD = 0.60
    MAX_CANDIDATES = 5  # Ücretsiz API kotasını korumak için sadece en iyi 5 adayı seçiyoruz
    
    all_eligible = resumes_df[resumes_df['match_score'] >= THRESHOLD].sort_values(by='match_score', ascending=False)
    eligible_candidates = all_eligible.head(MAX_CANDIDATES)
    
    final_results = []
    print(f"\n{THRESHOLD} barajını geçen toplam aday: {len(all_eligible)}")
    print(f"API sınırlarını korumak için en yüksek skorlu {len(eligible_candidates)} aday LLM'e gönderiliyor...")

    import time
    
    for index, row in eligible_candidates.iterrows():
        print(f"\n[{row['filename']}] analiz ediliyor (Skor: {row['match_score']:.2f})...")
        analysis = analyzer.analyze_candidate(row['cleaned_text'], sample_job, row['match_score'])
        if analysis:
            analysis['candidate_name'] = row['filename']
            final_results.append(analysis)
        else:
            print(f"[{row['filename']}] için LLM analizi başarısız oldu veya atlandı.")
            
        # Ücretsiz API'nin Dakikalık İstek (15 RPM) limitini doldurmamak için bekleme süresini 15s yapıyoruz
        print("API token/istek limitini sıfırlamak için 15 saniye bekleniyor...")
        time.sleep(15)

    # 6. Sonuçları Kaydet
    with open(os.path.join(OUTPUT_PATH, "final_analysis.json"), "w", encoding="utf-8") as f:
        json.dump(final_results, f, ensure_ascii=False, indent=4)
    
    print(f"\nİşlem tamam! Detaylı rapor şurada: {OUTPUT_PATH}/final_analysis.json")

if __name__ == "__main__":
    main()