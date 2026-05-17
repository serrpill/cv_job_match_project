document.addEventListener('DOMContentLoaded', () => {

    const pdfDropZone = document.getElementById('pdf-drop-zone');
    const pdfFileInput = document.getElementById('pdf-file');
    const cvText = document.getElementById('cv-text');
    const jobText = document.getElementById('job-text');
    const btnAnalyze = document.getElementById('btn-analyze');
    
    const resultsPanel = document.getElementById('results-panel');
    const scoreVal = document.getElementById('score-val');
    const scoreCircle = document.getElementById('score-circle');
    const scoreRationale = document.getElementById('score-rationale');
    const semanticSummary = document.getElementById('semantic-summary');
    
    const contextBox = document.getElementById('context-box');
    const missingConceptsBox = document.getElementById('missing-concepts');
    const aiTipText = document.getElementById('ai-tip-text');

    let liveModeActive = false;

    // --- KAVRAMSAL SÖZLÜK (Semantic Concept Dictionary) ---
    // Bu yapı, basit kelime eşleştirme yerine "Kavram" (Concept) eşleştirmeyi simüle eder.
    const semanticConcepts = {
        "Frontend Geliştirme": {
            keywords: ["frontend", "react", "vue", "angular", "ui", "ux", "javascript", "css", "html", "arayüz"],
            tip: "Eğer daha önce web arayüzleri veya kullanıcı panelleri tasarladıysanız, bu projeleri 'React' veya 'Kullanıcı Arayüzü (UI)' gibi anahtar kelimelerle detaylandırın."
        },
        "Backend Geliştirme": {
            keywords: ["backend", "node", "java", "python", "c#", "api", "microservices", "django", "spring", "sunucu"],
            tip: "Sunucu tarafında yazdığınız servisleri veya API entegrasyonlarını 'Backend', 'RESTful API' veya 'Microservices' kavramlarıyla vurgulayın."
        },
        "Bulut Bilişim (Cloud)": {
            keywords: ["cloud", "aws", "azure", "gcp", "google cloud", "bulut", "kubernetes", "docker", "devops", "saas"],
            tip: "Herhangi bir uygulamanızı sunucuya yüklediyseniz (deploy), bunu 'AWS' veya 'Bulut Mimarisi' bağlamında CV'nize ekleyin."
        },
        "Veritabanı Yönetimi": {
            keywords: ["sql", "mysql", "postgresql", "mongodb", "database", "veritabanı", "nosql", "redis", "veri", "data"],
            tip: "Çalıştığınız veri setlerini veya optimize ettiğiniz sorguları 'Veritabanı Tasarımı' veya 'SQL Optimizasyonu' başlığı altında belirtin."
        },
        "Test & Otomasyon": {
            keywords: ["test", "qa", "junit", "selenium", "cypress", "otomasyon", "tdd", "bdd"],
            tip: "Yazdığınız kodların doğruluğunu nasıl ölçtüğünüzü (Birim testleri, Selenium vb.) 'Test Otomasyonu' adı altında ekleyin."
        },
        "Yazılım Mimarisi": {
            keywords: ["mimar", "architecture", "microservices", "solid", "design patterns", "sistem tasarımı", "tasarım"],
            tip: "Projenizin genel yapısını kurgularken kullandığınız prensipleri (SOLID, Design Patterns) deneyimlerinize dahil edin."
        },
        "Satış & Büyüme": {
            keywords: ["satış", "pazarlama", "büyüme", "sales", "marketing", "growth", "b2b", "müşteri", "penetrasyon"],
            tip: "Elde ettiğiniz metrikleri (Örn: %40 ciro artışı, yeni pazar penetrasyonu) 'B2B Satış Stratejisi' bağlamında sayısal verilerle ifade edin."
        },
        "Liderlik & Takım": {
            keywords: ["iletişim", "takım", "liderlik", "agile", "scrum", "problem çözme", "analitik", "yönetim", "koçluk"],
            tip: "Bir projede inisiyatif aldığınız veya takım arkadaşlarınızı yönlendirdiğiniz anları 'Çapraz Fonksiyonel Takım Liderliği' olarak yansıtın."
        }
    };

    // --- PDF UPLOAD ---
    pdfDropZone.addEventListener('click', () => pdfFileInput.click());

    pdfFileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) handlePdfFile(e.target.files[0]);
    });

    pdfDropZone.addEventListener('dragover', (e) => { e.preventDefault(); pdfDropZone.style.borderColor = 'var(--primary)'; });
    pdfDropZone.addEventListener('dragleave', (e) => { e.preventDefault(); pdfDropZone.style.borderColor = 'var(--border)'; });
    pdfDropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        pdfDropZone.style.borderColor = 'var(--border)';
        if (e.dataTransfer.files.length > 0 && e.dataTransfer.files[0].type === 'application/pdf') {
            handlePdfFile(e.dataTransfer.files[0]);
        }
    });

    function handlePdfFile(file) {
        pdfDropZone.querySelector('p').textContent = "PDF ayrıştırılıyor...";
        const fileReader = new FileReader();
        fileReader.onload = function() {
            const typedarray = new Uint8Array(this.result);
            pdfjsLib.getDocument(typedarray).promise.then(pdf => {
                let pagesPromises = [];
                for (let i = 1; i <= pdf.numPages; i++) {
                    pagesPromises.push(pdf.getPage(i).then(page => {
                        return page.getTextContent().then(textContent => textContent.items.map(item => item.str).join(' '));
                    }));
                }
                Promise.all(pagesPromises).then(pagesText => {
                    cvText.value = pagesText.join('\n\n');
                    pdfDropZone.querySelector('p').textContent = "PDF Yüklendi!";
                    pdfDropZone.style.borderColor = "var(--success)";
                    if (liveModeActive) runSemanticAnalysis();
                });
            });
        };
        fileReader.readAsArrayBuffer(file);
    }

    // --- TRIGGER ---
    btnAnalyze.addEventListener('click', () => {
        if (!cvText.value.trim() || !jobText.value.trim()) {
            alert("Lütfen CV ve İş İlanı metinlerini doldurun.");
            return;
        }
        liveModeActive = true;
        resultsPanel.style.display = 'block';
        runSemanticAnalysis();
    });

    cvText.addEventListener('input', () => { if (liveModeActive) runSemanticAnalysis(); });
    jobText.addEventListener('input', () => { if (liveModeActive) runSemanticAnalysis(); });

    // --- SEMANTIC ANALYSIS LOGIC ---
    function tokenize(text) {
        return text.toLowerCase().replace(/[\n\r]/g, ' ').replace(/[^\wığüşöçİĞÜŞÖÇ]+/g, ' ').split(' ');
    }

    function runSemanticAnalysis() {
        const cvRaw = cvText.value;
        const jobRaw = jobText.value;

        const cvTokens = new Set(tokenize(cvRaw));
        const jobTokens = new Set(tokenize(jobRaw));

        // 1. İlanın Talep Ettiği "Kavramları" Bul
        let requiredConcepts = [];
        for (const [conceptName, conceptData] of Object.entries(semanticConcepts)) {
            // Eğer ilandaki kelimelerden herhangi biri bu kavramın kelimeleriyle eşleşiyorsa
            const isRequested = conceptData.keywords.some(kw => jobTokens.has(kw));
            if (isRequested) {
                requiredConcepts.push({ name: conceptName, data: conceptData });
            }
        }

        // Eğer ilan çok kısaysa veya algılanamadıysa
        if (requiredConcepts.length === 0) {
            updateUI(0, "İlan metninden net bir profesyonel yetkinlik çıkarılamadı.", "Lütfen iş ilanını daha detaylı girin.", [], cvRaw, []);
            return;
        }

        // 2. CV'nin Karşıladığı "Kavramları" Bul
        let fulfilledConcepts = [];
        let missingConcepts = [];

        requiredConcepts.forEach(reqConcept => {
            const isFulfilled = reqConcept.data.keywords.some(kw => cvTokens.has(kw));
            if (isFulfilled) {
                fulfilledConcepts.push(reqConcept);
            } else {
                missingConcepts.push(reqConcept);
            }
        });

        // 3. Skor ve Analiz Metinleri Oluşturma
        let score = Math.round((fulfilledConcepts.length / requiredConcepts.length) * 100);
        let rationale = "";
        let summary = "";

        if (score === 100) {
            rationale = "Harika! İlandaki tüm anahtar yetkinlik grupları CV'nizde bulunuyor.";
            summary = "Metinlerin anlamsal ruhu %100 örtüşüyor. CV'niz, iş ilanının hem teknik gereksinimlerini hem de beklenen liderlik/yumuşak beceri profillerini eksiksiz yansıtıyor. Başvurmak için mükemmel bir aday profili çiziyorsunuz.";
        } else if (score >= 60) {
            rationale = `CV'niz temelde güçlü, ancak aranan ${missingConcepts.length} kritik yetkinlik kümesi eksik.`;
            summary = `CV'niz işin ana omurgasına uygun olsa da, ilanda özellikle vurgulanan '${missingConcepts[0].name}' gibi kilit sorumlulukları anlamsal olarak içermiyor. Sektörel olarak güçlü görünüyorsunuz, ancak bu teknik eksikleri veya deneyim alanlarını CV'nize entegre etmeniz eşleşmeyi kusursuz yapacaktır.`;
        } else {
            rationale = "İlandaki temel kavram kümelerinin çoğu CV'nizde yer almıyor.";
            summary = `İki metin arasında derin bir anlamsal boşluk (semantic gap) var. İlan, ağırlıklı olarak '${missingConcepts.map(c=>c.name).slice(0,2).join(" ve ")}' gibi alanlara odaklanırken, CV'nizde bu yetkinliklere dair somut proje veya sorumluluk ifadeleri bulunmuyor.`;
        }

        // 4. UI Güncelleme
        updateUI(score, rationale, summary, missingConcepts, cvRaw, fulfilledConcepts);
    }

    function updateUI(score, rationale, summary, missingConcepts, cvRaw, fulfilledConcepts) {
        // Score Circle
        scoreVal.textContent = `%${score}`;
        let color = 'var(--danger)';
        if (score >= 50) color = 'var(--warning)';
        if (score >= 80) color = 'var(--success)';
        
        scoreVal.style.color = color;
        scoreCircle.style.background = `conic-gradient(${color} ${score}%, var(--border) 0%)`;
        scoreRationale.textContent = rationale;
        semanticSummary.textContent = summary;

        // Contextual Highlighting (Paragraph based)
        renderContextualHighlight(cvRaw, fulfilledConcepts);

        // Gap Analysis Tags
        renderGaps(missingConcepts);
    }

    function renderContextualHighlight(cvRaw, fulfilledConcepts) {
        contextBox.innerHTML = '';
        // Paragraflara böl
        const paragraphs = cvRaw.split(/\n+/);
        
        // Tüm karşılanan konseptlerin kelimelerini düz bir diziye al
        let activeKeywords = [];
        fulfilledConcepts.forEach(c => activeKeywords.push(...c.data.keywords));

        paragraphs.forEach(p => {
            if (!p.trim()) return;
            
            let isMatch = false;
            let highlightedHtml = p;

            // Bu paragrafta eşleşen kelime var mı? (Basit Regex ile)
            activeKeywords.forEach(kw => {
                const regex = new RegExp(`\\b(${kw})\\b`, 'gi');
                if (regex.test(p)) {
                    isMatch = true;
                    // Kelimeyi vurgula
                    highlightedHtml = highlightedHtml.replace(regex, `<span class="ctx-word">$1</span>`);
                }
            });

            const div = document.createElement('div');
            div.className = 'ctx-paragraph ' + (isMatch ? 'ctx-match' : '');
            div.innerHTML = highlightedHtml;
            contextBox.appendChild(div);
        });
    }

    function renderGaps(missingConcepts) {
        missingConceptsBox.innerHTML = '';
        if (missingConcepts.length === 0) {
            missingConceptsBox.innerHTML = '<div style="color:var(--success); font-weight:600;"><i class="fas fa-check"></i> Eksik yetkinlik bulunamadı.</div>';
            aiTipText.textContent = "Harika! CV'niz optimizasyon gerektirmiyor.";
            return;
        }

        missingConcepts.forEach(concept => {
            const tag = document.createElement('div');
            tag.className = 'concept-tag';
            tag.innerHTML = `<span>${concept.name}</span> <i class="fas fa-plus-circle" style="color:var(--warning); opacity:0.5;"></i>`;
            
            // Hover Event for AI Tip
            tag.addEventListener('mouseenter', () => {
                aiTipText.innerHTML = `<strong>${concept.name} İpucu:</strong> ${concept.data.tip}`;
            });
            tag.addEventListener('mouseleave', () => {
                aiTipText.textContent = "Eksik bir yetkinliğin üzerine gelerek optimizasyon ipuçlarını görüntüleyin.";
            });

            missingConceptsBox.appendChild(tag);
        });
    }

});
