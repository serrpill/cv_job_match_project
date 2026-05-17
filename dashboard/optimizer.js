document.addEventListener('DOMContentLoaded', () => {
    
    // --- Theme Toggle ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlEl = document.documentElement;

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlEl.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlEl.setAttribute('data-theme', newTheme);
        themeToggleBtn.innerHTML = newTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });

    // --- UI Elements ---
    const uploadSection = document.getElementById('upload-section');
    const loadingSection = document.getElementById('loading-section');
    const resultsSection = document.getElementById('results-section');
    const analyzeBtn = document.getElementById('analyze-btn');

    // Drag & Drop Visuals (Simüle Edilmiş)
    const dropZones = document.querySelectorAll('.drop-zone');
    dropZones.forEach(zone => {
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('dragover');
        });
        zone.addEventListener('dragleave', () => {
            zone.classList.remove('dragover');
        });
        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('dragover');
            zone.querySelector('h3').textContent = "Dosya Yüklendi!";
            zone.querySelector('h3').style.color = "var(--mint-green)";
        });
    });

    // --- Start Analysis ---
    analyzeBtn.addEventListener('click', () => {
        // Yükleme ekranını gizle, loading'i göster
        uploadSection.style.display = 'none';
        loadingSection.style.display = 'block';

        // Fake AI Processing Delay
        setTimeout(() => {
            loadingSection.querySelector('.loading-steps').children[3].classList.add('active');
            loadingSection.querySelector('.loading-steps').children[3].innerHTML = '<i class="fas fa-check-circle"></i> AI Geliştirme Önerileri Yazılıyor';
            
            setTimeout(() => {
                fetchAndDisplayData();
            }, 1000);
        }, 2000);
    });

    function fetchAndDisplayData() {
        fetch('../outputs/final_analysis.json')
            .then(response => response.json())
            .then(data => {
                // En yüksek skorlu adayı al (simülasyon için)
                const candidate = data.sort((a, b) => b.genel_uyum_skoru - a.genel_uyum_skoru)[0];
                
                loadingSection.style.display = 'none';
                resultsSection.style.display = 'block';
                
                populateResults(candidate);
            })
            .catch(err => {
                console.error("Data fetch error:", err);
                alert("Analiz verisi çekilemedi. Python yerel sunucusunun (python -m http.server) çalıştığından emin olun.");
            });
    }

    function populateResults(candidate) {
        // Skor Animasyonu
        const scoreVal = Math.round(candidate.genel_uyum_skoru * 100);
        document.getElementById('score-text').textContent = `%${scoreVal}`;
        
        // Circular progress SVG animation
        const circlePath = document.getElementById('score-circle-path');
        // SVG circle length (stroke-dasharray) is 100 max.
        circlePath.style.strokeDasharray = `${scoreVal}, 100`;
        
        // Renk ataması
        let strokeColor = 'var(--mint-green)';
        if(scoreVal < 65) strokeColor = 'var(--coral)';
        if(scoreVal >= 65 && scoreVal < 80) strokeColor = 'var(--electric-blue)';
        circlePath.style.stroke = strokeColor;
        document.getElementById('score-text').style.fill = strokeColor;

        // Kosinüs Skoru
        document.getElementById('cosine-score').textContent = candidate.genel_uyum_skoru.toFixed(3);

        // Güçlü Yönler
        const strengthsList = document.getElementById('strengths-list');
        strengthsList.innerHTML = candidate.guclu_yonler.map(s => `<li>${s}</li>`).join('');

        // Eksik Yetkinlikler
        const weaknessesList = document.getElementById('weaknesses-list');
        weaknessesList.innerHTML = candidate.eksik_yetkinlikler.map(w => `<li>${w}</li>`).join('');

        // Road to 100 (Todo List)
        const todoList = document.getElementById('todo-list');
        todoList.innerHTML = candidate.gelistirme_onerileri.map((todo, index) => `
            <div class="todo-item">
                <div class="todo-content">
                    <p>${todo}</p>
                </div>
                <button class="ai-write-btn" data-topic="Eksik Yetkinlik ${index + 1}">
                    <i class="fas fa-magic"></i> Benim İçin Yaz
                </button>
            </div>
        `).join('');

        // Butonlara event listener ekle
        document.querySelectorAll('.ai-write-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const topic = e.target.closest('.todo-item').querySelector('p').textContent;
                openAiModal(topic);
            });
        });
    }

    // --- Modal Logic ---
    const modal = document.getElementById('ai-modal');
    const closeBtn = document.querySelector('.close-btn');
    const aiTextOutput = document.getElementById('ai-text-output');
    const copyBtn = document.getElementById('btn-copy-text');

    function openAiModal(topic) {
        modal.classList.add('active');
        aiTextOutput.innerHTML = `<i class="fas fa-spinner fa-spin electric-text"></i> Gemini AI metin oluşturuyor...`;
        copyBtn.style.display = 'none';

        // Simulating Gemini API Response
        setTimeout(() => {
            aiTextOutput.innerHTML = `
                "SaaS satış stratejilerindeki 7 yıllık deneyimimi, son dönemde odaklandığım Google Workspace ve Cloud çözümleriyle entegre ederek, kurumların dijital dönüşüm süreçlerine liderlik ettim. Özellikle matris organizasyon yapılarında (cross-functional), ürün ve pazarlama ekipleriyle dirsek teması halinde çalışarak pazar penetrasyonunu %40 artırdım."
                <br><br>
                <small style="color: var(--text-muted);">* Bu metin Gemini API tarafından özgeçmişinize entegre edilmek üzere üretilmiştir.</small>
            `;
            copyBtn.style.display = 'inline-block';
        }, 1500);
    }

    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    copyBtn.addEventListener('click', () => {
        const textToCopy = aiTextOutput.innerText;
        navigator.clipboard.writeText(textToCopy).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = `<i class="fas fa-check"></i> Kopyalandı!`;
            setTimeout(() => copyBtn.innerHTML = originalText, 2000);
        });
    });

});
