import requests
import json

class LLMAnalyzer:
    def __init__(self, api_key):
        """Gemini API bağlantısını kurar."""
        self.api_key = api_key
        # "gemini-pro" V1'den kaldırıldı. Ücretsiz API katmanında "Pro" serisi dakikada sadece 2 istek (2 RPM)
        # sınırına sahip olduğu için, hızı ve limiti (15 RPM) daha yüksek olan "gemini-2.5-flash" modeline geçiyoruz.
        self.model_name = "gemini-2.5-flash"
        self.api_url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent?key={self.api_key}"
    def generate_analysis_prompt(self, cv_text, job_text, match_score):
        """LLM'e gönderilecek olan profesyonel talimatı (Prompt) oluşturur."""
        prompt = f"""
        Sen 15 yıllık profesyonel bir İK (İnsan Kaynakları) ve Teknik İşe Alım Uzmanısın.
        Aşağıdaki CV metni ile İş İlanı metnini karşılaştırıp derinlemesine bir 'Yetkinlik Analizi' yapmanı istiyorum.
        
        Kosinüs Benzerliği Skoru: {match_score:.2f} (Bu skor genel bir fikirdir, asıl karar senin)
        
        İş İlanı: {job_text}
        
        Adayın CV Metni: {cv_text}
        
        LÜTFEN DİKKAT: Yanıtını SADECE geçerli bir JSON formatında döndür. Markdown KULLANMA.
        Aşağıdaki yapıya birebir uymalısın. Eğer bir kategoride eksik yoksa o diziyi boş [] bırak.
        
        Format kesinlikle aşağıdaki gibi olmalıdır:

        {{
            "score": 75, // 0 ile 100 arası mantıksal bir eşleşme skoru
            "missing_tech": [
                {{"text": "Eksikliğin adı (Örn: AWS Altyapı Deneyimi)", "severity": "critical", "topic": "AWS"}}
            ],
            "missing_industry": [
                {{"text": "Sektörel eksik (Örn: B2B SaaS Deneyimi)", "severity": "warning", "topic": "SaaS"}}
            ],
            "missing_soft": [
                {{"text": "Yumuşak beceri (Örn: Çevik Yönetim)", "severity": "warning", "topic": "Agile"}}
            ],
            "roadmap_items": [
                "İş ilanındaki X beklentisini karşılamak için CV'nize Y deneyiminizi eklemelisiniz."
            ],
            "semantic_matches": [
                {{"concept": "Ekip Liderliği", "context": "CV'de geçen eşleşen orijinal cümle/bağlam"}}
            ]
        }}
        """
        return prompt

    def analyze_candidate(self, cv_text, job_text, match_score):
        """CV ve İş İlanını karşılaştırıp JSON döner."""
        print(f">>> ANALİZ BAŞLADI: {match_score:.2f} skoru ile işleniyor... <<<")
        prompt = self.generate_analysis_prompt(cv_text, job_text, match_score)
        
        headers = {
            "Content-Type": "application/json"
        }
        
        payload = {
            "contents": [
                {
                    "parts": [{"text": prompt}]
                }
            ]
        }
        
        import time
        # Deneme sayısını ve başlangıç bekleme süresini yoğunluğa karşı biraz artırıyoruz
        max_retries = 5
        base_wait_time = 15 # saniye

        for attempt in range(max_retries):
            try:
                # API çağrısı ve timeout uzatıldı (60 saniye)
                response = requests.post(self.api_url, headers=headers, json=payload, timeout=60)
                
                # API bazen 500 kodu ile de yoğunluk hatası dönebilir, diğer sunucu hatalarını da dahil ediyoruz
                if response.status_code in [429, 500, 502, 503, 504]:
                    wait_time = base_wait_time * (2 ** attempt) # Exponential backoff: 10s, 20s, 40s
                    print(f"Uyarı: API yoğunluk (503) veya Limit (429) hatası verdi. {wait_time} saniye beklenip tekrar deneniyor... (Deneme {attempt+1}/{max_retries})")
                    time.sleep(wait_time)
                    continue

                if response.status_code != 200:
                    print(f"Hata: API'den {response.status_code} kodu döndü.")
                    print("Detay:", response.text)
                    return None
                    
                response_data = response.json()
                
                # Yanıtı parse et
                if "candidates" not in response_data or len(response_data["candidates"]) == 0:
                    print("Hata: API'den geçerli bir aday (candidate) dönmedi.")
                    return None
                    
                content_parts = response_data["candidates"][0].get("content", {}).get("parts", [])
                if not content_parts:
                    print("Hata: API yanıtında metin (parts) bulunamadı.")
                    return None
                    
                response_text = content_parts[0].get("text", "").strip()
                
                if not response_text:
                    print("Hata: LLM'den boş yanıt döndü.")
                    return None
                    
                # JSON formatını garanti altına almak için temizleme işlemleri
                if response_text.startswith('```json'):
                    response_text = response_text[7:]
                if response_text.startswith('```'):
                    response_text = response_text[3:]
                if response_text.endswith('```'):
                    response_text = response_text[:-3]
                    
                response_text = response_text.strip()
                
                # Metni JSON objesine çevir
                return json.loads(response_text)
                
            except requests.exceptions.RequestException as e:
                print(f"Ağ/API Bağlantı Hatası: {str(e)}")
                if attempt < max_retries - 1:
                    time.sleep(base_wait_time)
                    continue
                return None
            except json.JSONDecodeError as e:
                print(f"JSON Çözümleme Hatası: Dönen metin geçerli bir JSON değil. Detay: {str(e)}")
                print(f"LLM'in döndürdüğü ham metin:\n{response_text}")
                return None
            except Exception as e:
                print(f"Beklenmeyen LLM İşleme Hatası: {str(e)}")
                return None
        
        print("Maksimum deneme sayısına ulaşıldı, LLM analizi başarısız.")
        return None