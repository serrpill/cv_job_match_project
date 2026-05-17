# pyrefly: ignore [missing-import]
from sentence_transformers import SentenceTransformer, util
# pyrefly: ignore [missing-import]
import torch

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
