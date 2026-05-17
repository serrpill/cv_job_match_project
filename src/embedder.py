import pandas as pd
# pyrefly: ignore [missing-import]
from sentence_transformers import SentenceTransformer, util
# pyrefly: ignore [missing-import]
import torch
import os

class Embedder:
    def __init__(self, model_name='paraphrase-multilingual-MiniLM-L12-v2'):
        """
        SBERT modelini yükler. 
        Bu model hem Türkçe hem İngilizce metinlerde çok başarılıdır.
        """
        print(f"Model yükleniyor: {model_name}...")
        self.model = SentenceTransformer(model_name)
        
    def generate_embeddings(self, text_list):
        """Metin listesini alır ve vektörlere dönüştürür."""
        # Vektörleştirme işlemi (GPU varsa otomatik kullanır)
        embeddings = self.model.encode(text_list, convert_to_tensor=True, show_progress_bar=True)
        return embeddings

    def calculate_similarity(self, target_embedding, source_embeddings):
        """Bir hedef (iş ilanı) ile kaynaklar (CV'ler) arasındaki Kosinüs Benzerliğini hesaplar."""
        cosine_scores = util.cos_sim(target_embedding, source_embeddings)
        return cosine_scores

if __name__ == "__main__":
    # Yollar
    PROCESSED_PATH = os.path.join("data", "processed")
    RESUME_FILE = os.path.join(PROCESSED_PATH, "cleaned_resumes.csv")
    JOB_FILE = os.path.join(PROCESSED_PATH, "cleaned_jobs.csv")

    # 1. Verileri Yükle
    resumes_df = pd.read_csv(RESUME_FILE)
    jobs_df = pd.read_csv(JOB_FILE)

    # 2. Embedder Sınıfını Başlat
    embedder = Embedder()

    # 3. CV'leri Vektöre Çevir (Bu işlem CV sayısına göre biraz sürebilir)
    print("CV'ler vektörleştiriliyor...")
    # 'cleaned_text' sütunundaki metinleri alıyoruz
    resume_texts = resumes_df['cleaned_text'].astype(str).tolist()
    resume_embeddings = embedder.generate_embeddings(resume_texts)

    # 4. İş İlanlarını Vektöre Çevir
    print("İş ilanları vektörleştiriliyor...")
    # 'cleaned_job_description' sütunundaki metinleri alıyoruz
    job_texts = jobs_df['cleaned_job_description'].astype(str).tolist()
    job_embeddings = embedder.generate_embeddings(job_texts)

    # 5. Örnek Bir Eşleştirme Testi (İlk iş ilanı ile tüm CV'ler)
    print("\n--- Örnek Eşleştirme Testi (İlk İş İlanı İçin) ---")
    # İlk iş ilanının vektörünü alıyoruz
    sample_job_emb = job_embeddings[0] 
    
    # Tüm CV'lerle benzerliğini hesapla [cite: 18, 58, 73]
    scores = embedder.calculate_similarity(sample_job_emb, resume_embeddings)[0]

    # Skorları DataFrame'e ekleyip en yüksek 5 tanesini görelim
    resumes_df['match_score'] = scores.cpu().tolist()
    top_5 = resumes_df.sort_values(by='match_score', ascending=False).head(5)

    print("\nEn Uygun 5 Aday:")
    print(top_5[['filename', 'category', 'match_score']])