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

## 1.5 ve 1.6 • 12 Aralık 2026

- [v1.5.0](https://github.com/kaansavukduran/ses-izi/releases/tag/v1.5.0) kaynak 658f630. Ses zarfı tepeleri, konuşma metni, zamanlı tekrarlar ve proje geri yükleme. [Platform testleri](https://github.com/kaansavukduran/ses-izi/actions/runs/49036066157) ve [NVDA odak denemesi](https://github.com/kaansavukduran/ses-izi/actions/runs/49036486003) geçti.
- [v1.6.0](https://github.com/kaansavukduran/ses-izi/releases/tag/v1.6.0) kaynak 382765b. Elde seçilen bölgelerde doku ve konum, göz kırpma adayı, görüntü raporu ve ses kanalı olmayan video desteği. [İndirmeler](https://github.com/kaansavukduran/ses-izi/actions/runs/49036838055) yeniden indirilerek SHA-256 karşılaştırması yapıldı. Önceki Android sertifikası korundu.
- 13 birim testi, çevrimdışı Chromium, iki dil, klavye, yüksek kontrast, dar ekran, işaret ve proje koruması, ses ve görüntü CSV testleri geçti. 12 saniyelik 25 kare/sn yapay desende 300 kareden iki aday, 1 ve 3 saniye. Gövde ve baş yer değiştirmeleri görüntü genişliğinin %2,1 ve %3,8'i. Düz kaş alanında değer verilmedi. Bunlar algoritma denemeleri. İnsan yüzünde doğruluk ölçülmedi.
- Linux üzerinde çevrimdışı masaüstü Chromium 5, 30 ve 90 dakikalık WAV raporunu 0,22, 1,32 ve 2,86 saniyede gösterdi. İptalden sonra 5 dakikalık kayıt 0,35 saniyede açıldı.
- Windows imza hazırlığı scripts/sign-windows.ps1 içinde. Bu ortamda erişilebilir, güvenilir kod imzalama sertifikası bulunmadı. Özel anahtar aktarılmadı. EXE imzasız. Fiziksel Android ve Windows 11 bağlantısı yok. Tam ekran okuyucu denemeleri ve kararlı yayın bekliyor.

### 1.6 platform ve uzun kayıt verileri

[Windows Server, Debian, Ubuntu ve Android](https://github.com/kaansavukduran/ses-izi/actions/runs/49036841251) paket testleri geçti. Debian 13 kapsayıcısında sistem kurulumu ve masaüstü girdisi, Ubuntu 24.04 sanal ekranında DEB ve AppImage hem FUSE üzerinden hem çıkarılarak kontrol edildi. [NVDA 2026.3.2](https://github.com/kaansavukduran/ses-izi/actions/runs/49036864000) odak değişiminde açma ve CSV düğmelerini konuşma günlüğüne aldı. Sessiz sentezleyiciyle yapılan bu test fiziksel ses çıkışını ölçmez.

İlk mobil ölçümde süre metni yükleme sırasında da görülebildiği için o süreler kullanılmadı. [Düzeltilmiş Android koşusunda](https://github.com/kaansavukduran/ses-izi/actions/runs/49037154731/job/150834683643) rapor başlığı, MP4 adı, toplam süre ve yükleme penceresinin kapanışı birlikte arandı. Bu koşuda uzun kayıt adımı geçti, ardından ayrı TalkBack adımı başarısız oldu. APK güncellemesi 1.5 üzerine 1.6 şeklinde yapıldı.

| MP4 | Masaüstü Chromium | Android 15 emülatörü | Uygulama sürecinin örneklenen en yüksek PSS değeri |
|---|---:|---:|---:|
| 5 dakika | 1,32 sn | 6,4 sn | 72.189 KiB |
| 30 dakika | 4,84 sn | 12,6 sn | 72.265 KiB |
| 90 dakika | 12,39 sn | 31,0 sn | 72.212 KiB |

Bu tekil deneylerde aynı 160 × 90 piksel, 2 kare/sn, H.264 ve AAC dosyası tekrarlandı. Süreler dosya seçiminden ses raporuna kadardır. Ekran sorgusu gecikmesi dahildir. Kamera görüntüsü takibi normal hızda çalışır. Süreler yüksek çözünürlüklü videolar veya fiziksel telefonlar için tahmin değildir. PSS ölçümü WebView alt süreçlerini kapsamaz ve iki sorgu arasındaki bellek zirveleri görülemeyebilir.

### Son doğrulama

[1.6.0 paketlerinin son ortak koşusu](https://github.com/kaansavukduran/ses-izi/actions/runs/49038197103) test kaydı cea06d2 üzerinde beş işin tamamını geçti. [Android 15 emülatöründe](https://github.com/kaansavukduran/ses-izi/actions/runs/49038197103/job/150838030758) TalkBack dosya açma ve CSV kontrol adlarını test sentezleyicisine iletti. Test aracı yalnızca geçici emülatörde kurulur ve Sesİzi APK'sına dahil değildir. Konuşma metinleri kaydedilmez. Gerçek ses çıkışı ve Türkçe telaffuz doğrulanmadı. Önceki başarısız TalkBack denemesinde Android test motorunu seçmemişti. Android'in varsayılan hizmet kategorisi test aracına eklendi.

Tekrarlanan emülatör ölçümünde 5, 30 ve 90 dakika için sırasıyla 4,8, 9,9 ve 19,9 saniye, örneklenen en yüksek uygulama PSS değerleri 63.944, 73.984 ve 74.041 KiB. İki ölçüm arasındaki fark nedeniyle tek bir süreyi performans garantisi olarak kullanma. İndirilebilir v1.6.0 GitHub eklerinin tamamının SHA-256 değeri yerel derleme dosyalarıyla eşleşti.

Sonraki adım fiziksel cihazlara erişimle Android ve Windows 11 kabul kayıtlarını tamamlama ve ayrı bir imzalama istasyonunda doğrulanmış yeni Windows adayı üretme. Bu aşamaya kadar sürümler ön sürüm olarak korunur.
