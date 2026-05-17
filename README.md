# 🧠 AI-Powered Semantic CV Matcher & Resume Optimizer

Bu proje, modern bir yapay zeka destekli İK (İnsan Kaynakları) ve kariyer optimizasyon platformudur. Statik kelime eşlemeleri yerine **SBERT (Sentence Transformers)** ile vektörel anlamsal eşleşme yapar ve **Google Gemini API (gemini-2.5-flash)** kullanarak özgeçmişlerdeki teknik, sektörel ve sosyal beceri açıklarını (**Gap Analysis**) derinlemesine analiz eder.

Ayrıca adaylara %100 uyum için kişiselleştirilmiş gelişim yol haritaları sunar ve CV'ye doğrudan eklenebilecek yapay zeka destekli profesyonel cümleler üretir.

---

## 🚀 Proje Mimarisi ve Ekranlar (Dashboards)

Proje, hem canlı interaktif web arayüzleri hem de güçlü bir yapay zeka backend servisinden oluşur:

1. **Canlı Semantik Eşleştirici (`dashboard/semantic_matcher.html`)**:
   - **Apple-Inspired Premium UI**: Yumuşak renk paletleri, cam morfizmleri (glassmorphism) ve premium hover animasyonlarıyla donatılmış ana çalışma ekranıdır.
   - **İstemci Tarafı PDF Ayrıştırma**: `pdf.js` kütüphanesi sayesinde yüklediğiniz PDF formatındaki CV'lerin metnini tarayıcı içinde doğrudan ayıklar.
   - **Canlı Analiz Entegrasyonu**: Ayıklanan CV metnini ve girilen İş İlanı metnini FastAPI backend servisine göndererek canlı analiz yapar.
   - **Detaylı Raporlama**: Uyum Skoru (Gauge Chart), Neden Bu Skor? (Derin İnceleme), Anlamsal Eşleşen Cümle Blokları, Kategoriye Göre Eksikler (Teknik/Sektörel/Sosyal) ve Yol Haritası sunar.
   - **AI Magic Write (Sihirli Yazım)**: Eksik bir yetkinliğe tıkladığınızda, o eksikliği kapatacak ve doğrudan CV'nize ekleyebileceğiniz profesyonel bir başarı cümlesini anında oluşturur.

2. **Gelişmiş Özgeçmiş Optimizasyon Paneli (`dashboard/optimizer.html`)**:
   - Karanlık ve aydınlık tema desteğine sahip, adayların CV'lerini belirli bir iş ilanına göre optimize etmelerine odaklanan özel arayüz.

3. **İK Analiz ve Liderlik Paneli (`dashboard/index.html`)**:
   - Toplu analiz sonuçlarını (`outputs/final_analysis.json`) okuyarak adayları en yüksek uyum skoruna göre sıralayan ve İK uzmanlarına aday detay raporu sunan liderlik tablosu.

4. **Hafif Simülasyon Motoru (`dashboard/dynamic_engine.html`)**:
   - Tamamen tarayıcı üzerinde çalışan, API bağımlılığı olmadan kavramsal eşleştirmeleri kelime dağarcığı üzerinden anında simüle eden test arayüzü.

---

## 🛠️ Kurulum ve Başlangıç Rehberi

### Gereksinimler
- Python 3.9+ (Önerilen)
- Modern bir web tarayıcı (Chrome, Edge, Safari vb.)
- Google Gemini API Anahtarı

---

### Adım Adım Kurulum

#### 1. Proje Çalışma Dizinine Gidin
```bash
cd cv_job_match_project
```

#### 2. Python Sanal Ortamını Oluşturun ve Aktifleştirin
Sanal ortam oluşturmak, sisteminizdeki diğer paketlerin çakışmasını önler:

**Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**macOS / Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

#### 3. Bağımlılıkları Yükleyin
Proje için gerekli olan tüm kütüphaneler (`fastapi`, `uvicorn`, `sentence-transformers`, `torch`, `requests`, `python-dotenv` vb.) `requirements.txt` dosyasına eklenmiştir. Yüklemek için:
```bash
pip install -r requirements.txt
```
*(İlk kurulumda `sentence-transformers` paketi yaklaşık 100-200 MB boyutunda SBERT modelini (`paraphrase-multilingual-MiniLM-L12-v2`) otomatik olarak indirecektir).*

#### 4. Gemini API Anahtarını Tanımlayın
`src/` klasörünün içindeki `.env` dosyasını açın ve kendi API anahtarınızı girin:
```env
GEMINI_API_KEY="SİZİN_GEMINI_API_ANAHTARINIZ"
```

---

## 🏃‍♂️ Uygulamayı Çalıştırma

### 1. Yapay Zeka Backend Servisini (FastAPI) Başlatın
Canlı analiz, kelime eşleştirme ve AI Magic Write özelliklerinin çalışabilmesi için FastAPI sunucusunun aktif olması gerekir:
```bash
uvicorn src.api:app --reload --port 8001
```
Sunucu başarıyla başladığında `http://127.0.0.1:8001` adresinde dinlemeye başlayacaktır.

### 2. Canlı Arayüzü Tarayıcıda Açın (İnternetten Görüntüleme)
Arayüzü tarayıcınızda (Chrome, Edge vb.) görüntülemek için iki pratik yöntem mevcuttur:

#### Yöntem A: Yerel Web Sunucusu ile Açma (Önerilen & En Sağlıklısı 🌟)
Tarayıcıların güvenlik politikaları (CORS) nedeniyle, arka plandaki yapay zeka API'sine sorunsuz bağlanabilmek için arayüzü yerel bir web sunucusu ile açmak en doğru yöntemdir:

1. Projenin ana dizinindeyken yeni bir terminal açıp şu komutu çalıştırın:
   ```bash
   python -m http.server 8000
   ```
2. Tarayıcınızı açın ve adres satırına şu linki yazarak giriş yapın:
   👉 **[http://localhost:8000/dashboard/semantic_matcher.html](http://localhost:8000/dashboard/semantic_matcher.html)**

#### Yöntem B: Doğrudan Dosyaya Çift Tıklayarak Açma (En Hızlısı)
1. Bilgisayarınızdan `dashboard` klasörünün içine girin.
2. `semantic_matcher.html` dosyasına çift tıklayarak doğrudan tarayıcınızda çalıştırın.

---

## 📂 Klasör Yapısı

```
cv_job_match_project/
├── src/                    # Canlı Yapay Zeka Backend Modülleri
│   ├── api.py              # FastAPI Web API (Canlı Analiz Servisi)
│   ├── embedder.py         # SBERT Vektörel Benzerlik Sınıfı
│   ├── llm_analyzer.py     # Gemini API Bağlantısı ve Prompt Yönetimi
│   └── .env                # API Anahtarı Yapılandırma Dosyası
│
├── dashboard/              # Kullanıcı Arayüzü Dosyaları (HTML/CSS/JS)
│   ├── semantic_matcher.html # Apple-style Canlı Eşleştirici & AI Optimizer (Önerilen)
│   ├── optimizer.html      # Uyum Optimizasyon Paneli
│   ├── index.html          # İK Liderlik Tablosu Arayüzü
│   └── dynamic_engine.html # Tarayıcı İçi Simülasyon Motoru
│
├── outputs/                # Analiz Rapor Çıktıları
│   └── final_analysis.json # Pre-calculated Örnek Aday Verileri (Liderlik Tablosu İçin)
│
├── requirements.txt        # Gerekli Kütüphanelerin Listesi
└── README.md               # Proje Açıklama Kılavuzu (Bu Dosya)
```

> 💡 **Canlı ve Dinamik Yapı Güncellemesi:**
> Proje, tamamen online dosya yükleme (PDF.js ile tarayıcıda metin ayıklama) ve anlık API analizi özelliklerine kavuştuğu için statik `data` klasörüne ve eski çevrimdışı batch scriptlerine (`main.py`, `preprocess.py`) ihtiyaç kalmamıştır. 
> Klasör yapısı boşa yer kaplayan dosya kalabalığından tamamen arındırılmış, sadece canlı sistemi ayağa kaldıran çekirdek dosyalar bırakılmıştır.

---

## 🧠 Nasıl Çalışıyor? (Teknik Detaylar)

1. **Metin Ayrıştırma & Temizleme**: PDF özgeçmişleri `pdf.js` veya Python tarafında `PyPDF2` ile ayrıştırılır. Noktalama işaretleri, camel-case kelimeler temizlenir ve metin normalize edilir.
2. **Katman 1 - Vektörel Eşleşme (SBERT)**: SBERT modeli (`MiniLM-L12`) hem Türkçe hem İngilizce metinleri 384 boyutlu vektörlere dönüştürür. CV ve İş İlanı arasındaki kosinüs benzerliği hesaplanarak genel bir sayısal eşleşme skoru elde edilir.
3. **Katman 2 - Derin Semantik Analiz (Gemini)**: Vektörel skoru ve metinleri alan Gemini 2.5-Flash modeli, bir kıdemli İK yöneticisi gibi davranarak aday ile rol arasındaki anlamsal boşlukları analiz eder.
4. **Hata Toleransı (Exponential Backoff)**: LLM isteklerinde yaşanabilecek kota/yoğunluk (429/503) hatalarına karşı otomatik olarak katlanarak bekleme (retry with exponential backoff) algoritması çalışır, böylece kesintisiz hizmet sağlanır.
