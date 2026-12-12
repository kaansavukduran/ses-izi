# Sesİzi • Forge devir kaydı

12 Aralık 2026 · [kaansavukduran/ses-izi](https://github.com/kaansavukduran/ses-izi) · main

Başlangıçta boş olan depoya önceki çalışmanın 1.0 kaynakları 0d3fb17 ile alındı. 1.1 uygulama kodu 4f8a0a4. Önceki bir devir notu yoktu. Tasarım referansı Terminal Kadıköy 1.39.0, a6f8863. Referans deposuna değişiklik gönderilmedi.

## Doğrulama kaydı

| Konu | Durum | Kanıt ve sınır |
|---|---|---|
| Çevrimdışı Chromium | Geçti | Yerel HTML sanal localhost yanıtı olarak verildi. Dış HTTP isteği yok. Yönetilen tarayıcı file URL açılışını engelledi |
| Arayüz | Geçti | 320, 360, 390, 768, 851, 1024 ve 1280 px genişliğinde yatay taşma yok. Örnek ekranda 390 ve 1280 px axe-core ihlali yok. Telefon görünümü emülasyondur |
| Oynatma ve ölçüm | Geçti | 25 saniyelik MP4 ve WebM için 10–15 s yüksek seviye bölümü ilk sırada. Puanlar 80 ve 79. Örnek ses 94. Kısa WAV puansız. WebCodecs kapalı kısa MP4 denemesi geçti |
| Durum ve aktarım | Geçti | 2× tekrar, işaretleme, filtre, sayfalar, CSV, geçersiz ve sessiz kayıtta eski raporu koruma |
| Android | Paket geçti | SDK 35, API 26+, versionCode 11, imza v2 ve v3 doğrulandı. INTERNET izni yok. Fiziksel telefon ve emülatör çalıştırılmadı |
| Linux | Başlatıcı geçti | AppImage çıkarılarak çalıştırıldı, DEB geçici klasöre açıldı. Tarayıcı yerine test programıyla iki başlatıcının verdiği dosya içeriği karşılaştırıldı. Sistem kurulumu ve gerçek pencere açılışı denenmedi |
| Windows | Derleme geçti | Go vet ve x64 GUI derlemesi. HTML, EXE ve APK'da bayt düzeyinde eşleşti. EXE imzasız, Windows çalıştırması yapılmadı |

## Devam

[Planın](PLAN.md) P0 cihaz denetimlerinden başla. Anahtar depoya dahil değildir. 1.1 Android imzalama sertifikası SHA-256 özeti `9f86ed58e3b36dc0337b7ee456386ea91989f6366c376fc1f49bc2fca44b3aa9`. Güncellemeden önce bu kimliği doğrula. Bu çalışmada GitHub Release veya mağaza yayını yapılmadı.
