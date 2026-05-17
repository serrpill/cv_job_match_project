document.addEventListener('DOMContentLoaded', () => {
    const candidateListEl = document.getElementById('candidate-list');
    const analysisCard = document.getElementById('analysis-card');
    
    // DOM Elements for Main Card
    const candidateNameEl = document.getElementById('candidate-name');
    const mainScoreText = document.getElementById('main-score-text');
    const mainScoreProgress = document.getElementById('main-score-progress');
    const strengthsListEl = document.getElementById('strengths-list');
    const weaknessesListEl = document.getElementById('weaknesses-list');
    const roadmapListEl = document.getElementById('roadmap-list');

    let candidatesData = [];

    // Veriyi Yükle
    fetch('../outputs/final_analysis.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Veri yüklenemedi. Lütfen yerel bir sunucu kullanın (örn. python -m http.server).');
            }
            return response.json();
        })
        .then(data => {
            // Skora göre sırala (Büyükten küçüğe)
            candidatesData = data.sort((a, b) => b.genel_uyum_skoru - a.genel_uyum_skoru);
            renderSidebar(candidatesData);
            
            // İlk adayı (en yüksek skorlu) seç
            if (candidatesData.length > 0) {
                selectCandidate(0);
            }
        })
        .catch(error => {
            console.error('Hata:', error);
            candidateListEl.innerHTML = `<div class="loading-state" style="color: var(--orange);">
                <i class="fas fa-exclamation-triangle"></i> JSON verisi yüklenemedi.<br><br>
                <small>(Dosyaya tarayıcıdan doğrudan erişim kısıtlanmış olabilir. Proje dizininde <code>python -m http.server</code> komutunu çalıştırarak erişmeyi deneyin.)</small>
            </div>`;
        });

    function getScoreColor(scoreVal) {
        if (scoreVal >= 65) return 'var(--emerald)';
        if (scoreVal >= 50) return 'var(--orange)';
        return '#ef4444'; // Red for very low
    }

    function renderSidebar(data) {
        candidateListEl.innerHTML = ''; // Temizle
        
        data.forEach((candidate, index) => {
            const scoreVal = Math.round(candidate.genel_uyum_skoru * 100);
            const color = getScoreColor(scoreVal);
            const cleanName = candidate.candidate_name.replace('.pdf', '');

            const item = document.createElement('div');
            item.className = 'candidate-item';
            item.dataset.index = index;
            item.onclick = () => selectCandidate(index);

            item.innerHTML = `
                <div class="c-info">
                    <span class="c-name">${cleanName}</span>
                    <span class="c-sub">Uyum: %${scoreVal}</span>
                </div>
                <div class="small-progress" style="background: conic-gradient(${color} ${scoreVal}%, #e2e8f0 0%);">
                    <span class="small-progress-text">${scoreVal}</span>
                </div>
            `;
            candidateListEl.appendChild(item);
        });
    }

    function selectCandidate(index) {
        const candidate = candidatesData[index];
        const scoreVal = Math.round(candidate.genel_uyum_skoru * 100);
        const color = getScoreColor(scoreVal);
        const cleanName = candidate.candidate_name.replace('.pdf', '');

        // Aktif sınıfını güncelle
        document.querySelectorAll('.candidate-item').forEach(el => el.classList.remove('active'));
        const activeEl = document.querySelector(`.candidate-item[data-index="${index}"]`);
        if (activeEl) activeEl.classList.add('active');

        // Kartı görünür yap
        analysisCard.style.display = 'block';

        // Kart Bilgilerini Güncelle
        candidateNameEl.textContent = cleanName;
        mainScoreText.textContent = `%${scoreVal}`;
        mainScoreText.style.color = color;
        mainScoreProgress.style.background = `conic-gradient(${color} ${scoreVal}%, #e2e8f0 0%)`;

        // Güçlü Yönler
        strengthsListEl.innerHTML = candidate.guclu_yonler.map(item => `
            <li class="feature-item">
                <i class="fas fa-check-circle"></i>
                <span class="feature-text">${item}</span>
            </li>
        `).join('');

        // Eksik Yetkinlikler
        weaknessesListEl.innerHTML = candidate.eksik_yetkinlikler.map(item => `
            <li class="feature-item">
                <i class="fas fa-exclamation-triangle"></i>
                <span class="feature-text">${item}</span>
            </li>
        `).join('');

        // Geliştirme Önerileri (Tavsiye Mektubu Formatında)
        roadmapListEl.innerHTML = candidate.gelistirme_onerileri.map(item => `
            <p>${item}</p>
        `).join('');
    }
});
