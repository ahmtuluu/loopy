// Sayfa çizilmeden tema seçilsin diye modülden önce çalışır.
try { const t = localStorage.getItem('soru-havuzu-tema'); if (t === 'acik' || t === 'koyu') document.documentElement.dataset.tema = t; } catch { /* sistem teması */ }
