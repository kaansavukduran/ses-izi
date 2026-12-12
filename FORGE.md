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

## 1.2 • 12 Aralık 2026 • 4d8df55

1.1 kaynak ve devir kaydı 36c2bd6 üzerinden devam edildi. Başlangıçta GitHub main ile yerel dal eşleşiyordu. Açık PR ve Actions çalışması görünmedi.

- Önce 180 Hz ters fazlı iki kanalda sessizlik hatası yeniden üretildi. Kanal gücü hesabı düzeltildi. Frekans, faz, gürültü, 350 ms sessizlik ve eksik bölüm dahil yedi test geçti.
- Proje kaydı ve yeniden yükleme, yanlış kimlik ve bozuk JSON'u reddetme, not silme, CSV metin koruması ve A/B oynatımı çevrimdışı Chromium'da geçti. 1.1 arayüz regresyonları aynı testte tekrar geçti.
- Android 1.2.0 versionCode 12, 1.1.0 versionCode 11 ile aynı imza sertifikasını taşıyor. APK doğrulandı. İki pakette de ağ izni yok. Linux'ta DEB ve AppImage başlatıcı denetimi ve iki Go hedefinde vet geçti. EXE ve APK'daki HTML derleme çıktısıyla eşleşti.
- Gerçek Windows ve Android kurulumu, Android üzerine güncelleme, mobil bellek ölçümü, Linux masaüstünde normal tarayıcı penceresi ve ekran okuyucular bekliyor. GitHub Release oluşturulmadı.

### Tekrarlanabilir performans deneyi

Linux x86-64, AMD EPYC 9V74, Node 24. Her satır 16 kHz mono 180 Hz sinyal ile ayrı bir süreçte ölçüldü. Bellek tüm Node sürecinin tepe RSS değeridir. Tarayıcı süresi ayrı bir çevrimdışı Chromium deneyinde gerçek WAV seçimiyle raporun görünmesi arasında ölçüldü. Tek çalıştırma sonuçları diğer cihazlar için garanti vermez.

| Süre | 1.1 tepe MiB | 1.2 tepe MiB | 1.2 analiz sn | WAV açılışı sn |
|---|---:|---:|---:|---:|
| 5 dk | 47,1 | 36,5 | 0,08 | 0,32 |
| 30 dk | 75,8 | 40,6 | 0,41 | 1,33 |
| 90 dk | 142,3 | 51,4 | 1,31 | 2,85 |

90 dakikalık dosyanın yeniden analizini iptal ettikten sonra 5 dakikalık dosyanın raporu 0,36 saniyede açıldı. Komutlar README dosyasında. Sonraki adım P0 gerçek cihaz ve P2 erişilebilirlik doğrulamalarıdır.

## 1.3 • 12 Aralık 2026

Örnek video 40 saniye, 768 × 432, VP9 ve Opus. Tasarım ve test tonları projede üretildi. Çevrimdışı video, önceki ses örneği, CSV, A/B ve proje doğrulama akışları korunuyor. Derlemede assets/sample.webm pakete gömülüyor. Klip yeniden üretimi için FFmpeg ve @napi-rs/canvas kurulu ortamda node scripts/render-demo.cjs kullanılır. APK versionCode 13. Linux başlatıcıları, ortak Chromium testleri ve sürüm paketleri kontrol edildi. Cihaz testi bitene kadar ön sürüm.

## 1.4 • 12 Aralık 2026

1.3 uygulama kaydı 6d85dd2 ve GitHub ön sürümü v1.3.0 üzerinden devam edildi. 1.4.0 APK versionCode 14, öncekiyle aynı sertifika. GitHub Releases girişleri indirilebilir dosyaları paketler dalındaki sabit commit adreslerine bağlar. Her sürümün kendi SHA256SUMS dosyası var. Anahtar ve parola Git’e eklenmez.

- Ortak çekirdek için 7 ölçüm testi, iki dilde Chromium akışı, klavye, altyazı, yüksek kontrast, %200 yazı, dar ekran ve tercihler yeniden yükleme testi geçti. 25 saniyelik MP4 ve WebM ölçümleri 80 ve 79. 40 saniyelik kontrol videosunun 10–15 saniye aralığı 94.
- Çevrimdışı Chromium'da 5, 30 ve 90 dakikalık WAV açılışları sırasıyla 0,32, 1,33 ve 2,84 saniye. İptalden 5 dakikalık rapora geçiş 0,28 saniye. Mobil donanım için süre tahmini yapılmadı.
- Windows ve Linux go vet, Linux paket içerik kontrolü, Android imzası, ortak HTML ve beş indirmenin SHA-256 denetimi geçti. Sağlanan paketler GitHub Actions altında Platform checks ile yeniden denenebilir.

### Ön sürüm denetimi

- [v1.3.0](https://github.com/kaansavukduran/ses-izi/releases/tag/v1.3.0) kaynak 6d85dd2. [v1.4.0](https://github.com/kaansavukduran/ses-izi/releases/tag/v1.4.0) kaynak 6d668ad. İki kayıt da ön sürüm. Her birinde ayrı APK, ZIP, AppImage, DEB, HTML ve sağlama toplamı dosyası var.
- [1.3 ekleri](https://github.com/kaansavukduran/ses-izi/actions/runs/49031283381) ve [1.4 ekleri](https://github.com/kaansavukduran/ses-izi/actions/runs/49031280906) yüklendikten sonra Releases üzerinden yeniden indirilip SHA-256 ile karşılaştırıldı. 1.4 açıklamasındaki sabit adresler ayrıca indirildi ve doğrulandı.
- [Windows 2025 denemesi](https://github.com/kaansavukduran/ses-izi/actions/runs/49031219572/job/150815474298) 1.4 ZIP içindeki EXE'yi açtı. WebView2 erişilebilirlik ağacında CSV, 00:10 ve 94 görüldü. Fiziksel Windows 11 veya NVDA denemesi yapılmadı.
- [Ubuntu 24.04 denemesi](https://github.com/kaansavukduran/ses-izi/actions/runs/49031219572/job/150815474294) DEB sistem kurulumunu ve AppImage --appimage-extract-and-run başlatmasını geçti. İki ayrı sanal ekranda Chrome ile uygulamanın pencere başlığı görüldü. FUSE bağlama ve Debian masaüstü bekliyor.
- Android test kaydı scripts/sesizi-test.mp4, fixtures.sh ile üretilen sample.mp4 sesinin düz renk video ile birleştirilmiş hâlidir. Çevrimdışı Chromium'da 10–15 saniye puanı 80, CSV satırı ve JSON işareti kontrol edildi.
- [Son ortak koşu](https://github.com/kaansavukduran/ses-izi/actions/runs/49032301988) test kaydı 4244d26 ile tamamlandı. Beş paket özeti, Windows, Ubuntu ve Android olmak üzere dört iş de geçti. Ubuntu testi uygulama belgesinin başlığını bekliyor.
- [Android 15, API 35, x86-64 emülatörü](https://github.com/kaansavukduran/ses-izi/actions/runs/49032301988/job/150818964452) uçak modunda 1.3.0 kurulumunu ve kaldırmadan 1.4.0 güncellemesini geçti. Örnek video oynatıldı. Duraklatılan zaman yatay ve dikey geçişten ve dosya seçimini iptalden sonra aynı kaldı. Android dosya seçicisinde İndirilenler içindeki MP4 seçildi. 00:10 konumu ve 80 puan doğrulandı. Üretilen CSV'nin satırları, işaret, puan ve JSON'da işaretli bölüm denetlendi. İşlem sonundaki uygulama süreci PSS 73.486 KiB, RSS 206.776 KiB. Bunlar anlık değerlerdir. Uzun dosyada tepe bellek ölçümü ve WebView alt süreçleri kapsam dışındadır.
- Sonraki kabul adımı [fiziksel cihaz deneyi](docs/cihaz-testi.md). Fiziksel Android, Windows 11, Linux FUSE ve Debian, mobil uzun kayıtlar, NVDA ve TalkBack için sonuç bekleniyor. Kararlı sürüm yayımlanmadı.
