document.addEventListener('DOMContentLoaded', () => {

    const btnAnalyze = document.getElementById('btn-analyze');
    const inputStage = document.getElementById('input-stage');
    const pipelineStage = document.getElementById('pipeline-stage');
    const resultsStage = document.getElementById('results-stage');
    const cvInput = document.getElementById('cv-input');
    const jobInput = document.getElementById('job-input');
    
    // PDF Upload Elements
    const pdfDropZone = document.getElementById('pdf-drop-zone');
    const pdfFileInput = document.getElementById('pdf-file');
    const uploadText = document.getElementById('upload-text');

    // PDF Upload Logic
    pdfDropZone.addEventListener('click', () => pdfFileInput.click());

    pdfFileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) handlePdfFile(e.target.files[0]);
    });

    pdfDropZone.addEventListener('dragover', (e) => { 
        e.preventDefault(); 
        pdfDropZone.style.borderColor = 'var(--apple-blue)'; 
        pdfDropZone.style.background = 'rgba(0, 113, 227, 0.08)';
    });
    
    pdfDropZone.addEventListener('dragleave', (e) => { 
        e.preventDefault(); 
        pdfDropZone.style.borderColor = ''; 
        pdfDropZone.style.background = '';
    });
    
    pdfDropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        pdfDropZone.style.borderColor = '';
        pdfDropZone.style.background = '';
        if (e.dataTransfer.files.length > 0 && e.dataTransfer.files[0].type === 'application/pdf') {
            handlePdfFile(e.dataTransfer.files[0]);
        }
    });

    function handlePdfFile(file) {
        uploadText.innerHTML = "<strong>" + file.name + "</strong> işleniyor...";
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
                    cvInput.value = pagesText.join('\n\n');
                    uploadText.innerHTML = "<strong>" + file.name + "</strong> başarıyla yüklendi!";
                    pdfDropZone.style.borderColor = 'var(--success)';
                });
            });
        };
        fileReader.readAsArrayBuffer(file);
    }

    // --- SENCTENCETRANSFORMER SIMULATION DICTIONARY ---
    // Entities and their semantic sentence equivalents
    const techDictionary = [
        { 
            concept: "Bulut Bilişim (Cloud)", 
            keywords: ["aws", "azure", "gcp", "cloud", "bulut"],
            semanticPhrases: ["sunucuya yükledim", "deploy ettim", "sunucu yönetimi", "uzak sunucu"],
            roadmapSuggestion: "İş ilanındaki 'Bulut Bilişim' beklentisini karşılamak için, CV'nizdeki mevcut projelere AWS EC2 veya Azure App Service dağıtım deneyiminizi açıkça eklemelisiniz.",
            severity: "critical"
        },
        { 
            concept: "Sürekli Entegrasyon (CI/CD)", 
            keywords: ["ci/cd", "jenkins", "github actions", "gitlab", "otomasyon", "pipeline", "docker", "kubernetes"],
            semanticPhrases: ["kodları otomatik yükledim", "dağıtım otomasyonu", "sürekli entegrasyon", "ci cd"],
            roadmapSuggestion: "İş ilanındaki süreç otomasyonu beklentisini karşılamak için, projelerinizde Jenkins veya Docker ile kurguladığınız CI/CD süreçlerini detaylandırın.",
            severity: "critical"
        },
        { 
            concept: "Yazılım Mimarisi (Microservices vs)", 
            keywords: ["microservice", "mikroservis", "mimari", "architecture", "solid"],
            semanticPhrases: ["servisleri ayırdım", "dağıtık sistem", "modüler yapı"],
            roadmapSuggestion: "Mikroservis mimarisine dair tecrübenizi, projelerinizde servisler arası iletişimi nasıl sağladığınızı anlatarak destekleyin.",
            severity: "critical"
        },
        { 
            concept: "Frontend ve Kullanıcı Arayüzü", 
            keywords: ["react", "vue", "angular", "frontend", "ui", "ux"],
            semanticPhrases: ["arayüz tasarladım", "web sayfası kodladım", "ön yüz geliştirme"],
            roadmapSuggestion: "Arayüz yetkinliğinizi salt kelimelerle değil, kullandığınız framework'ler (Örn: React.js) üzerinden örneklendirin.",
            severity: "warning"
        }
    ];

    const industryDictionary = [
        { 
            concept: "B2B / SaaS Proje Deneyimi", 
            keywords: ["saas", "b2b", "kurumsal", "enterprise", "şirketten şirkete"],
            semanticPhrases: ["şirketlere ürün", "kurumsal müşteri", "abonelik sistemi"],
            roadmapSuggestion: "SaaS tecrübenizi, müşteri kazanım veya elde tutma metrikleriyle güçlendirin.",
            severity: "critical"
        },
        {
            concept: "Finans / E-Ticaret Sektörü",
            keywords: ["finans", "banka", "e-ticaret", "ecommerce", "ödeme", "fintech"],
            semanticPhrases: ["ödeme altyapısı", "kredi onay sistemi", "sepet işlemleri"],
            roadmapSuggestion: "Finans veya E-ticaret domain bilgisini CV'ye eklemek için entegre ettiğiniz ödeme sistemleri veya güvenlik protokollerini yazın.",
            severity: "warning"
        }
    ];

    const softDictionary = [
        { 
            concept: "Çapraz Fonksiyonel Ekip Yönetimi", 
            keywords: ["lider", "liderlik", "takım", "yönetim", "koçluk"],
            semanticPhrases: ["5 kişilik takıma liderlik ettim", "ekip koordine ettim", "projeyi yönettim"],
            roadmapSuggestion: "Ekip yönetimi yeteneğinizi sadece 'yönettim' yerine, çevik takımları (Agile) nasıl koordine ettiğinizle açıklayın.",
            severity: "warning"
        },
        { 
            concept: "Müşteri ve Paydaş İletişimi", 
            keywords: ["iletişim", "müşteri", "paydaş", "sunum", "ikna"],
            semanticPhrases: ["müşteriyle toplantı", "gereksinim toplama", "yönetime rapor sundum"],
            roadmapSuggestion: "Müşteri ilişkileri becerinizi, başarılı geçen bir ikna süreci veya çözülen bir kriz senaryosuyla örneklendirin.",
            severity: "warning"
        }
    ];

    // --- LANGUAGE DETECTION ---
    function detectLanguage(text) {
        const engWords = /\b(the|and|is|in|to|of|for|with|on|at|by|from)\b/ig;
        const trWords = /\b(ve|için|ile|gibi|çok|olan|olarak|bir|bu)\b/ig;
        const engCount = (text.match(engWords) || []).length;
        const trCount = (text.match(trWords) || []).length;
        return engCount > trCount ? 'EN' : 'TR';
    }

    // --- TRIGGER ---
    btnAnalyze.addEventListener('click', () => {
        if (!cvInput.value.trim() || !jobInput.value.trim()) {
            alert("Lütfen önce CV ve İş İlanı metinlerini doldurun.");
            return;
        }

        inputStage.style.display = 'none';
        pipelineStage.style.display = 'block';

        document.getElementById('step-1').classList.add('active');
        
        // API Süresini Hesaba Katarak Bekleme Yap
        setTimeout(() => {
            document.getElementById('step-2').classList.add('active');
            document.querySelector('.cv-cloud').classList.add('merge-left');
            document.querySelector('.job-cloud').classList.add('merge-right');
            
            // API çağrısını başlatıyoruz (animasyon başladıktan sonra)
            runSemanticAnalysis();

        }, 1500);
    });

    function detectLanguage(text) {
        const engWords = /\b(the|and|is|in|to|of|for|with|on|at|by|from)\b/ig;
        const trWords = /\b(ve|için|ile|gibi|çok|olan|olarak|bir|bu)\b/ig;
        const engCount = (text.match(engWords) || []).length;
        const trCount = (text.match(trWords) || []).length;
        return engCount > trCount ? 'EN' : 'TR';
    }

    // --- API CONNECTION ---
    async function runSemanticAnalysis() {
        const cvRaw = cvInput.value;
        const jobRaw = jobInput.value;
        
        // Dil algılama sadece görsel için kaldı
        const lang = detectLanguage(cvRaw);
        document.getElementById('lang-badge').textContent = 'AI Engine Active (' + lang + ')';

        try {
            const response = await fetch('http://127.0.0.1:8001/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ cv_text: cvRaw, job_text: jobRaw })
            });

            if (!response.ok) {
                throw new Error('API yanıt vermedi veya hata oluştu.');
            }

            const data = await response.json();
            
            // API'den gelen JSON yapısı:
            // score, missing_tech, missing_industry, missing_soft, semantic_matches, roadmap_items
            showResults(
                data.score, 
                data.semantic_matches || [], 
                data.missing_tech || [], 
                data.missing_industry || [], 
                data.missing_soft || [], 
                data.roadmap_items || []
            );

        } catch (error) {
            console.error("Analysis Error:", error);
            alert("LLM Sunucusuna bağlanılamadı. Lütfen Python API'nin 'uvicorn src.api:app --reload' komutu ile çalıştığından emin olun.");
            // Reset UI
            resultsStage.style.display = 'none';
            inputStage.style.display = 'block';
            document.getElementById('step-1').classList.remove('active');
            document.getElementById('step-2').classList.remove('active');
            document.querySelector('.cv-cloud').classList.remove('merge-left');
            document.querySelector('.job-cloud').classList.remove('merge-right');
        }
    }

    function showResults(score, matches, mTech, mInd, mSoft, roadmap) {
        pipelineStage.style.display = 'none';
        resultsStage.style.display = 'block';

        // Set Score & Gauge
        document.getElementById('final-score').textContent = score + "%";
        const gaugeFill = document.getElementById('gauge-fill');
        const targetOffset = 125 - (125 * (score / 100));
        
        let color = "var(--danger)";
        if (score >= 40) color = "var(--warning)";
        if (score >= 70) color = "var(--success)";
        
        setTimeout(() => {
            gaugeFill.style.strokeDashoffset = targetOffset;
            gaugeFill.style.stroke = color;
            document.getElementById('final-score').style.color = color;
        }, 100);

        // Insights & Critical Issues
        const insightText = document.getElementById('insight-text');
        const criticalIssuesBox = document.getElementById('critical-issues');
        const criticalIssuesList = document.getElementById('critical-issues-list');

        if (score >= 80) {
            insightText.innerHTML = "Aday profili, iş ilanının temel beklentilerini <strong>anlamsal düzeyde güçlü bir şekilde</strong> karşılıyor. Teknik ve sektörel yetkinlikler mükemmel uyum içinde.";
            criticalIssuesBox.style.display = 'none';
        } else if (score >= 40) {
            insightText.innerHTML = "Adayın mevcut deneyimleri iş tanımıyla kısmen örtüşse de, ilanda aranan spesifik teknolojik altyapılar ve yetkinlikler tam olarak yansıtılamamış. Ciddi bir CV optimizasyonu gerekiyor.";
            criticalIssuesBox.style.display = 'block';
            criticalIssuesList.innerHTML = `
                <li><strong>Teknoloji Uyumsuzluğu:</strong> İlanda talep edilen bazı kritik teknik mimariler CV'nizde açıkça ifade edilmemiş.</li>
            `;
        } else {
            insightText.innerHTML = "<span style='color: var(--danger); font-weight: bold;'>Düşük Eşleşme Analizi:</span> CV'niz bu pozisyonun temel gereksinimlerini (Teknik Beceri/Sektörel Tecrübe) karşılamamaktadır. İki metin arasında devasa bir anlamsal boşluk var.";
            criticalIssuesBox.style.display = 'block';
            criticalIssuesList.innerHTML = `
                <li><strong>Temel Teknik Yetersizlik:</strong> İlanın çekirdek teknik araçları ve gereksinimleri özgeçmişinizde tamamen eksik.</li>
                <li><strong>Sektörel Deneyim Boşluğu:</strong> İstenilen sektör özelindeki kavramlar ve proje deneyimleri bulunmuyor.</li>
            `;
        }

        // Semantic Block Matches
        const matchContainer = document.getElementById('match-tags');
        matchContainer.innerHTML = matches.length > 0 
            ? matches.map(m => `
                <div style="background: rgba(52, 199, 89, 0.1); border-left: 4px solid var(--success); padding: 12px; border-radius: 6px;">
                    <div style="font-size: 0.85rem; color: var(--success); font-weight: bold; margin-bottom: 5px;">${m.concept} Eşleşmesi:</div>
                    <div style="font-size: 0.95rem; color: var(--text-main); font-style: italic;">"...${m.context}..."</div>
                </div>
            `).join('') 
            : "<span style='color:var(--text-muted)'>Belirgin bir anlamsal eşleşme bloku bulunamadı.</span>";

        // Gaps
        populateGaps('gap-tech', mTech);
        populateGaps('gap-industry', mInd);
        populateGaps('gap-soft', mSoft);

        // Roadmap
        const roadmapList = document.getElementById('roadmap-list');
        roadmapList.innerHTML = roadmap.length > 0
            ? roadmap.map(r => `
                <div style="background: var(--surface); border: 1px solid rgba(0, 113, 227, 0.3); border-radius: 8px; padding: 15px; display: flex; gap: 15px;">
                    <i class="fas fa-arrow-circle-right" style="color: var(--apple-blue); font-size: 1.2rem; margin-top: 2px;"></i>
                    <div style="font-size: 0.95rem; line-height: 1.5; color: var(--text-main);">${r}</div>
                </div>
            `).join('')
            : "<div style='color: var(--success); font-weight: 600;'><i class='fas fa-check'></i> CV'niz zaten %100 uyum hedefine ulaşmış durumda!</div>";
    }

    function populateGaps(containerId, gaps) {
        const container = document.getElementById(containerId);
        if (gaps.length > 0) {
            container.innerHTML = gaps.map(g => {
                const isCritical = g.severity === 'critical';
                const borderColor = isCritical ? 'var(--danger)' : 'var(--warning)';
                const bgColor = isCritical ? 'rgba(255, 59, 48, 0.05)' : 'rgba(255, 149, 0, 0.05)';
                const labelText = isCritical ? 'Kritik Eksiklik' : 'Geliştirilebilir';

                return `
                <div class="gap-item" style="border-left: 4px solid ${borderColor}; background: ${bgColor};">
                    <div style="font-size: 0.75rem; font-weight: 700; color: ${borderColor}; text-transform: uppercase; margin-bottom: 4px;">${labelText}</div>
                    <span style="color: var(--text-main); font-weight: 500;">${g.text}</span>
                    <button class="apple-btn-outline btn-magic" data-topic="${g.topic}" style="margin-top: 8px; border-color: ${borderColor}; color: ${borderColor};">
                        <i class="fas fa-magic"></i> AI Çözümü
                    </button>
                </div>
                `;
            }).join('');
        } else {
            container.innerHTML = "<div class='gap-item' style='background:rgba(52,199,89,0.1); border-color:var(--success); color:#248a3d'><i class='fas fa-check-circle'></i> Bu kategoride eksik yok.</div>";
        }
    }

    // Modal Logic
    const modal = document.getElementById('magic-modal');
    const closeBtn = document.querySelector('.close-btn');
    const magicTopic = document.getElementById('magic-topic');
    const loader = document.getElementById('magic-loader');
    const resultBox = document.getElementById('magic-result');
    const footer = document.getElementById('magic-footer');
    const copyBtn = document.getElementById('btn-copy');

    document.addEventListener('click', (e) => {
        if (e.target.closest('.btn-magic')) {
            const topic = e.target.closest('.btn-magic').getAttribute('data-topic');
            openModal(topic);
        }
    });

    function openModal(topic) {
        modal.classList.add('active');
        magicTopic.textContent = topic;
        loader.style.display = 'block';
        resultBox.style.display = 'none';
        footer.style.display = 'none';

        // Türkçe AI Metin Üretimi (Native Turkish Simulation)
        setTimeout(() => {
            loader.style.display = 'none';
            resultBox.style.display = 'block';
            footer.style.display = 'block';
            resultBox.innerHTML = `<strong>[Önerilen Ekleme]:</strong> "Geçmiş projelerimde <strong>${topic}</strong> metodolojilerini başarıyla uygulayarak süreç verimliliğini %30 oranında artırdım ve modern mimari standartlarına uyum sağladım."`;
        }, 1500);
    }

    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(resultBox.innerText).then(() => {
            copyBtn.textContent = "Kopyalandı!";
            setTimeout(() => copyBtn.textContent = "Copy to Clipboard", 2000);
        });
    });

    // --- RESTART LOGIC ---
    document.getElementById('btn-restart').addEventListener('click', () => {
        resultsStage.style.display = 'none';
        inputStage.style.display = 'block';
        document.getElementById('step-1').classList.remove('active');
        document.getElementById('step-2').classList.remove('active');
        document.querySelector('.cv-cloud').classList.remove('merge-left');
        document.querySelector('.job-cloud').classList.remove('merge-right');
        document.getElementById('gauge-fill').style.strokeDashoffset = 125;
    });

});
