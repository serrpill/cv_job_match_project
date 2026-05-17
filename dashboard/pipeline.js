document.addEventListener('DOMContentLoaded', () => {
    
    // --- State & Data ---
    let analysisData = null;
    let fallbackCandidate = {
        genel_uyum_skoru: 0.68,
        guclu_yonler: [
            "SaaS ve Kurumsal Yazılım Satışında Geniş Deneyim",
            "Stratejik Ortaklıklar ve Kanal Satış Yönetimi",
            "Pazar Penetrasyonu ve İş Büyümesi",
            "Müşteri İlişkileri ve Hesap Yönetimi"
        ],
        eksik_yetkinlikler: [
            "Google Ürünleri Odaklı Bilgi/Deneyim eksikliği",
            "Çapraz Fonksiyonel/Matris Ortamda Çalışma Vurgusu eksikliği"
        ],
        gelistirme_onerileri: [
            "Google Eko-sistemi Bilgisini Geliştirme: Adayın SaaS ve kurumsal yazılım deneyimini Google Workspace ürünleriyle nasıl ilişkilendirebileceğini öğrenmesi önerilir.",
            "Çapraz Fonksiyonel İşbirliği Örneklerini Belirginleştirme: Geçmiş projelerde farklı departmanlarla nasıl işbirliği yaptığını somutlaştırmalı."
        ]
    };

    // Veriyi önden çek
    fetch('../outputs/final_analysis.json')
        .then(res => res.json())
        .then(data => {
            analysisData = data[0]; // İlk adayı al
        })
        .catch(err => {
            console.warn("JSON fetch failed, using fallback data.");
            analysisData = fallbackCandidate;
        });

    // --- DOM Elements ---
    const startBtn = document.getElementById('start-pipeline-btn');
    const timelineLine = document.querySelector('.timeline-line');
    const stageInput = document.getElementById('stage-input');
    const stageExtraction = document.getElementById('stage-extraction');
    const stageVector = document.getElementById('stage-vector');
    const stageLlm = document.getElementById('stage-llm');
    const stageOptimization = document.getElementById('stage-optimization');

    // --- Upload Logic ---
    const cvUploadBox = document.getElementById('cv-upload');
    const cvFileInput = document.getElementById('cv-file-input');
    const cvUploadText = document.getElementById('cv-upload-text');
    const cvUploadSubtext = document.getElementById('cv-upload-subtext');

    cvUploadBox.addEventListener('click', () => {
        cvFileInput.click();
    });

    cvFileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
        }
    });

    cvUploadBox.addEventListener('dragover', (e) => {
        e.preventDefault();
        cvUploadBox.style.borderColor = 'var(--neon-blue)';
        cvUploadBox.style.background = 'rgba(0, 240, 255, 0.05)';
    });

    cvUploadBox.addEventListener('dragleave', (e) => {
        e.preventDefault();
        cvUploadBox.style.borderColor = '';
        cvUploadBox.style.background = '';
    });

    cvUploadBox.addEventListener('drop', (e) => {
        e.preventDefault();
        cvUploadBox.style.borderColor = '';
        cvUploadBox.style.background = '';
        if (e.dataTransfer.files.length > 0) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    });

    function handleFileSelect(file) {
        cvUploadText.textContent = file.name;
        cvUploadText.style.color = 'var(--sapphire-green)';
        cvUploadSubtext.textContent = 'Dosya başarıyla yüklendi!';
        cvUploadBox.querySelector('.icon-large').className = 'fas fa-check-circle icon-large sapphire-text';
    }

    // --- Workflow Trigger ---
    startBtn.addEventListener('click', () => {
        // Disable button
        startBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> İşleniyor...';
        startBtn.style.pointerEvents = 'none';
        startBtn.style.opacity = '0.5';

        // Start Timeline
        timelineLine.classList.add('active');

        // Go to Stage 2: Extraction
        setTimeout(() => runExtractionStage(), 500);
    });

    // --- STAGE 2: Extraction Logic ---
    function runExtractionStage() {
        stageExtraction.classList.add('active');
        const laser = document.querySelector('.laser-beam');
        const terminal = document.getElementById('terminal-output');
        
        laser.style.display = 'block';

        const lines = [
            "> Initializing preprocess.py...",
            "> Locating PDF file...",
            "> Parsing PDF structure (PyPDF2)...",
            "> Extracting text blocks...",
            "> Cleaning stop words and special characters...",
            "> Text successfully extracted! (2450 words)"
        ];

        let delay = 0;
        lines.forEach((line, index) => {
            setTimeout(() => {
                const p = document.createElement('div');
                p.textContent = line;
                terminal.appendChild(p);
                terminal.scrollTop = terminal.scrollHeight;
                
                // If last line, proceed to next stage
                if (index === lines.length - 1) {
                    laser.style.display = 'none';
                    setTimeout(() => runVectorStage(), 1000);
                }
            }, delay);
            delay += 600 + Math.random() * 400; // Random delay between lines
        });
    }

    // --- STAGE 3: Vector Analysis Logic ---
    function runVectorStage() {
        stageVector.classList.add('active');
        
        const cvCluster = document.getElementById('cv-cluster');
        const jobCluster = document.getElementById('job-cluster');
        const simLine = document.getElementById('sim-line');
        const simText = document.querySelector('.sim-text');
        
        // Trigger cluster animation
        setTimeout(() => {
            cvCluster.classList.add('move-right');
            jobCluster.classList.add('move-left');
            simLine.style.width = '160px'; // Line grows between them
            simText.style.opacity = '1';
        }, 500);

        // After clusters meet, show score
        setTimeout(() => {
            const scoreWrapper = document.getElementById('vector-score-wrapper');
            scoreWrapper.style.opacity = '1';
            scoreWrapper.style.transform = 'scale(1)';

            const scoreVal = Math.round((analysisData ? analysisData.genel_uyum_skoru : 0.68) * 100);
            
            // Animate SVG
            const circlePath = document.getElementById('vector-circle-path');
            circlePath.style.strokeDasharray = `${scoreVal}, 100`;
            document.getElementById('vector-score-text').textContent = `%${scoreVal}`;
            
            setTimeout(() => runLlmStage(), 1500);

        }, 2500);
    }

    // --- STAGE 4: LLM Insights Logic ---
    function runLlmStage() {
        stageLlm.classList.add('active');
        
        if (analysisData) {
            // Update UI with real data
            const strengthsContainer = document.getElementById('strong-matches');
            strengthsContainer.innerHTML = analysisData.guclu_yonler.slice(0,4).map(s => {
                // Shorten text for tags
                const shortText = s.split(':')[0] || s.split(' ')[0] + " " + s.split(' ')[1];
                return `<span class="tag">${shortText}</span>`;
            }).join('');
        }

        setTimeout(() => runOptimizationStage(), 1500);
    }

    // --- STAGE 5: Optimization Logic ---
    function runOptimizationStage() {
        stageOptimization.classList.add('active');
        
        const gapList = document.getElementById('gap-list');
        gapList.innerHTML = ''; // Clear

        if (analysisData && analysisData.gelistirme_onerileri) {
            analysisData.gelistirme_onerileri.forEach((gap, index) => {
                const item = document.createElement('div');
                item.className = 'gap-item';
                item.innerHTML = `
                    <div class="gap-content">
                        <p>${gap}</p>
                    </div>
                    <button class="btn-wizard" data-topic="Öneri ${index + 1}">
                        <i class="fas fa-magic"></i> Taslak Oluştur
                    </button>
                `;
                gapList.appendChild(item);
            });
        }

        // Add event listeners to new wizard buttons
        document.querySelectorAll('.btn-wizard').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const topic = e.target.closest('.gap-item').querySelector('p').textContent;
                openWizard(topic);
            });
        });
    }

    // --- Wizard Modal Logic ---
    const modal = document.getElementById('ai-wizard-modal');
    const closeBtn = document.querySelector('.close-btn');
    const shimmer = document.getElementById('shimmer-loader');
    const generatedDraft = document.getElementById('generated-draft');
    const modalFooter = document.getElementById('modal-footer');
    const copyBtn = document.getElementById('btn-copy');

    function openWizard(topic) {
        modal.classList.add('active');
        shimmer.style.display = 'block';
        generatedDraft.style.display = 'none';
        modalFooter.style.display = 'none';

        // Simulate API call
        setTimeout(() => {
            shimmer.style.display = 'none';
            generatedDraft.innerHTML = `"Geçmiş kurumsal satış projelerimde, pazarlama ve teknik destek ekipleriyle <strong>çapraz fonksiyonel (cross-functional)</strong> çalışarak Google Workspace adaptasyon süreçlerini yönettim ve müşteri memnuniyetini %30 artırdım."`;
            generatedDraft.style.display = 'block';
            modalFooter.style.display = 'flex';
        }, 2000);
    }

    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(generatedDraft.innerText).then(() => {
            const orig = copyBtn.innerHTML;
            copyBtn.innerHTML = `<i class="fas fa-check"></i> Kopyalandı`;
            setTimeout(() => copyBtn.innerHTML = orig, 2000);
        });
    });
});
