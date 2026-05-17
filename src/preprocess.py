import os
# pyrefly: ignore [missing-import]
import PyPDF2
import pandas as pd
import re

def extract_text_from_pdf(pdf_path):
    """Bir PDF dosyasının içindeki metni çıkarır."""
    text = ""
    try:
        with open(pdf_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text()
    except Exception as e:
        print(f"Hata: {pdf_path} okunurken bir sorun oluştu -> {e}")
    return text

def clean_text(text):
    """Metni semantik analiz için temizler."""
    if not isinstance(text, str):
        return ""
        
    # Bitişik kelimeleri (CamelCase) ayırma
    # Örn: "ProjectManager" -> "Project Manager"
    text = re.sub(r'([a-zçğıöşü])([A-ZÇĞİÖŞÜ])', r'\1 \2', text)
    
    # Türkçe karakterler için özel lower işlemi
    text = text.replace('İ', 'i').replace('I', 'ı')
    text = text.lower()
    
    # HTML etiketlerini ve gereksiz URL/karakterleri temizle 
    text = re.sub(r'<.*?>', ' ', text)
    text = re.sub(r'http\S+', ' ', text)
    
    # Sadece harf, rakam ve boşlukları bırak (Türkçe karakterler dahil)
    text = re.sub(r'[^a-zçğıöşü0-9\s]', ' ', text)
    
    # Fazla boşlukları temizle
    text = " ".join(text.split())
    return text

def process_job_descriptions(input_path, output_path):
    """İş ilanlarını içeren CSV'yi okur, temizler ve kaydeder."""
    print("--- İş İlanları İşleniyor ---")
    try:
        # CSV dosyasını oku (Dosya adına göre kontrol et)
        df = pd.read_csv(input_path)
        
        # Hangi sütunda metin varsa onu temizle (Genelde 'job_description' veya 'text' olur)
        # Sütun adını öğrenmek için df.columns yazdırabilirsin. 
        # Şimdilik genel bir sütun adı varsayalım:
        text_column = 'job_description' # Eğer hata alırsan CSV'ndeki sütun adıyla değiştir
        
        if text_column in df.columns:
            df['cleaned_job_description'] = df[text_column].apply(clean_text)
            df.to_csv(output_path, index=False, encoding='utf-8-sig')
            print(f"İş ilanları başarıyla temizlendi: {output_path}")
        else:
            print(f"Hata: CSV içinde '{text_column}' sütunu bulunamadı!")
            print(f"Mevcut sütunlar: {df.columns.tolist()}")
            
    except Exception as e:
        print(f"İş ilanları işlenirken hata oluştu: {e}")
        
def load_resumes_from_folders(raw_data_path):
    """Klasörleri gezer ve PDF verilerini toplar."""
    resume_data = []
    
    # raw_data_path içindeki her bir klasörü (kategoriyi) gez
    for category in os.listdir(raw_data_path):
        category_path = os.path.join(raw_data_path, category)
        
        # Eğer bu bir klasörse içine gir
        if os.path.isdir(category_path):
            print(f"İşleniyor: {category} kategorisi...")
            
            for filename in os.listdir(category_path):
                if filename.endswith('.pdf'):
                    file_path = os.path.join(category_path, filename)
                    
                    # 1. Metni PDF'ten çıkar
                    raw_text = extract_text_from_pdf(file_path)
                    # 2. Metni temizle
                    cleaned_text = clean_text(raw_text)
                    
                    # Veriyi listeye ekle
                    resume_data.append({
                        "filename": filename,
                        "category": category,
                        "raw_text": raw_text,
                        "cleaned_text": cleaned_text
                    })
    
    # Sonuçları Pandas DataFrame'e çevir
    return pd.DataFrame(resume_data)

# Test Etmek İçin (Dosya yolu senin yapına göre ayarlandı)
if __name__ == "__main__":
    # Yollarımızı tanımlıyoruz
    JOB_RAW_PATH = os.path.join("data", "raw", "job description", "training_data.csv")
    PROCESSED_PATH = os.path.join("data", "processed")

    # Eğer processed klasörü yoksa oluştur
    if not os.path.exists(PROCESSED_PATH):
        os.makedirs(PROCESSED_PATH)

    # Fonksiyonu çağır
    process_job_descriptions(
        JOB_RAW_PATH, 
        os.path.join(PROCESSED_PATH, "cleaned_jobs.csv")
    )