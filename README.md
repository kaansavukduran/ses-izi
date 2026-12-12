# Sesİzi 1.5

Yerel video ve ses kayıtlarında **hangi anda ne değiştiğini** görmek, o anı dinlemek ve ölçümleri kaydetmek için Türkçe ve İngilizce çalışan çevrimdışı uygulama. Model, hesap, sunucu veya ağ bağlantısı gerektirmez. Yüz, konuşma içeriği, duygu ve doğruluk değerlendirmesi yapmaz.

![Örnek videonun masaüstünde incelenmesi](docs/masaustu.png)

[Telefon görünümü](docs/telefon.png) · [Kurulum ve kullanım](OKU.txt) · [Cihaz deneyi](docs/cihaz-testi.md) · [Yol haritası](PLAN.md) · [Forge devir kaydı](FORGE.md)

[Ön sürümler ve indirme bağlantıları](https://github.com/kaansavukduran/ses-izi/releases) · [40 saniyelik örnek video](assets/sample.webm)

## Kullanım

İlk açılışta kırk saniyelik bir kaset videosu yüklenir. Videoda konuşma yoktur. Oynatıcıdaki altyazı menüsünden test tonlarını ve sessiz aralıkları takip edebilirsin. Yardımdan önceki ses örneğine geçebilirsin. **Video veya ses aç** ile MP4, WebM, MOV, WAV veya MP3 seç. Biçim desteği sistemin kodeklerine bağlıdır. En yaygın video seçeneği H.264 ve AAC içeren MP4'tür. Bir bölüme bastığında oynatıcı o ana gider. Tekrar düğmesi ve 0,5× ile 2× arasındaki hız seçenekleriyle ayrıntıları dinleyebilirsin. **İşaretle** ile önemli anları seç. **CSV indir** tüm bölümleri, notları ve işaretleri birlikte kaydeder.

Sağ üstteki **Ayarlar** düğmesiyle Türkçe veya English seçebilir, yüksek kontrastı açabilir ve yazıları %200’e kadar büyütebilirsin. İlk açılışta İngilizce sistemler İngilizce, diğerleri Türkçe açılır. Tercihler bu cihazdaki uygulama veya tarayıcı profilinde saklanır. Yerel depolama engelliyse tercihler oturum sonunda kaybolabilir.

### Kaldığın yerden devam et

1. Oynatıcıda ilgili bölüme gel. **Not ekle** ile en fazla 2.000 karakterlik bir not yaz.
2. **Proje → Projeyi kaydet** ile JSON dosyasını indir. Bu dosya düz metin notlarını, işaretleri, seçili bölümün başlangıcını ve kaydı eşleştiren özeti içerir. Ses veya video içermez.
3. Tekrar açarken önce aynı medya dosyasını seç. **Proje → Proje aç** ile JSON dosyasını yükle. Kayıt yeniden kodlanmış veya kesilmişse eşleşme reddedilir. İçerik aynıysa dosyanın adını değiştirmek sorun yaratmaz.
4. **A/B karşılaştır** ile iki farklı bölüm seç. Süreyi, ses seviyesini, sessizlik payını ve frekansı yan yana gör. **A ve B’yi dinle** bölümleri sırayla çalar.

İlk proje işleminde dosyanın tüm baytları 4 MiB parçalar hâlinde okunur. SHA-256 parça özetlerinin birleşiminden ikinci bir SHA-256 özeti hesaplanır. Proje dosyası sınırı 8 MB. Kaydetmeden kapatılan notlar ve işaretler korunmaz. CSV dışa aktarmak, projeyi yeniden yüklenebilir biçimde kaydetmez.

## Puanın anlamı

Uygulama ana ses izini 50 ms karelerde inceler. Çok kanallı seslerde kare enerjilerini kanallar üzerinden ortalar ve perde hesabı için o karedeki en güçlü kanalı seçer. Beş saniyelik her tam bölüm için üç ölçümü aynı kayıttaki karşılaştırılabilir bölümlerin ortancasıyla kıyaslar.

| Ölçüm | Yöntem | 100 puanlık mutlak fark |
|---|---|---|
| Ses seviyesi | Eşik üstü karelerin ortanca RMS seviyesi | 12 dB |
| Sessizlik | En az 350 ms süren düşük seviyeli aralıkların payı | 50 yüzde puanı |
| Perde | Düzenli titreşimlerde özilintiyle tahmini temel frekans | 8 yarım ses |

Her fark kendi sınırına bölünür. En büyük oran 100 ile çarpılır, yuvarlanır ve 100 ile sınırlanır. Bu eşikler inceleme sıralaması içindir. **94 puan, yüzde 94 yalan olasılığı anlamına gelmez.** Üç tam bölümde ölçülebilir ses yoksa veya bölüm eksikse puan boş kalır. Otomatik konuşmacı ayrımı yoktur. Farklı kişilerin sesleri, müzik ve kesmeler karşılaştırmayı etkiler.

## Platformlar

| Hedef | Paket | Gerekenler |
|---|---|---|
| Android | İmzalı APK, com.kaansavukduran.sesizi | Android 8+ ve güncel System WebView |
| Linux x86-64 | AppImage, DEB | Güncel Chromium veya Chrome |
| Windows x64 | Taşınabilir EXE | Windows 10/11 ve WebView2 |
| Tarayıcı | Tek HTML | Güncel masaüstü Chrome, Chromium veya Edge |

Paketler aynı HTML, çözümleyici ve arayüzü kullanır. Android'de sistem dosya seçicisi yalnız kullanıcının seçtiği kaydı açar. CSV konumu da kullanıcıya sorulur. APK internet veya geniş depolama izni istemez. Masaüstü sürümü analiz geçmişi tutmaz. Windows ve Linux başlatıcıları uygulama HTML'sini kullanıcı önbelleğine yazar. Android ve masaüstü işletim sistemleri kendi dosya geçmişlerini tutabilir.

## Geliştirme

Linux, Node 24, Python 3, FFmpeg, Chromium ve Python Playwright kullanıldı. Derleme bağımlılıklarının ilk kurulumu ağ erişimi gerektirebilir.

```sh
npm ci
npm run build
python -m pip install playwright
npm test
python long_test.py
for minutes in 5 30 90; do node benchmark.mjs "$minutes"; done
```

Çıktı `dist/SesIzi.html`. Uygulama dosyasını doğrudan açabilirsin. Testler sanal bir localhost isteğine HTML içeriğini bellekten verir. Dış ağ kapalıdır. WebCodecs ile parça parça okuma desteklenmediğinde en fazla beş dakikalık ve 48 MiB boyutundaki kayıtlarda Web Audio denenir. Her kodek için destek garanti edilmez.

### Windows ve Linux

Go 1.27.5, rsrc 0.10.2 ve Linux için dpkg-deb, appimagetool ile type2-runtime x86_64 gerekir. APPIMAGE_RUNTIME değişkeni indirilen runtime-x86_64 dosyasının yoludur. APPIMAGETOOL yürütülebilir aracın yolunu belirler.

```sh
go install github.com/akavel/rsrc@v0.10.2
export PATH="$(go env GOPATH)/bin:$PATH"
sh build.sh
sh linux/package.sh
sh linux/verify.sh
```

### Android

JDK 21, Android SDK 35, Build Tools 35.0.0 ve zip gerekir. ANDROID_HOME altında platform ve araçlar aranır. Gerekirse ANDROID_JAR ve BUILD_TOOLS yollarını belirt. SESIZI_KEYSTORE ve SESIZI_PASSWORD_FILE değişkenleri depo dışındaki PKCS12 anahtar deposu ile parola dosyasını göstermelidir. Anahtar takma adı `sesizi`. Anahtarı veya parolayı depoya ekleme. Güncellemeler için aynı anahtar ve daha yüksek versionCode gerekir.

```sh
sh android/package.sh
```

Betik APK'yı oluşturur, hizalar, imzalar ve doğrular. GitHub'a gönderilen kaynak kodda özel imzalama malzemesi bulunmaz.

## Tasarım ve bağımlılıklar

[Terminal Kadıköy](https://github.com/kaansavukduran/terminalkadikoy/tree/a6f8863a647af30f40257531db94701d0845cb9f) üst araç çubuğu, bölüm paneli, koyu erik renkli çalışma alanı ve turuncu vurgu için referans oldu. Sayılarda Ubuntu Mono, arayüzde Manrope kullanılır. Tasarım kararları [DESIGN.md](DESIGN.md) içinde. Mediabunny, WebView2 yükleyicisi ve font bildirimleri [licenses](licenses/) altında ve uygulamadaki Lisanslar penceresinde bulunur.

## Konuşma temposu

**Konuşma temposu** ile 50 ms karelerde en az 5 dB yükselip düşen ve aralarında en az 150 ms olan ses tepeleri sayılır. Müzik ve gürültü de ölçüme girer. Kelime hızı için TXT, SRT, VTT ya da yapıştırılmış metin gerekir. Uygulama ses tanıma modeli kullanmaz. Tam metnin kelime sayısı kaydın dakika cinsinden süresine bölünür. Ardışık bir ila dört kelimelik dizilerde büyük ve küçük harfler arayüz diline göre eşleştirilir. İlk 100 tekrar grubunu görebilirsin. Zamanlar altyazı satırının başlangıcıdır. Metin 250.000 karakter ve dosya 1 MB ile sınırlıdır. İşlenmiş metin proje JSON dosyasına dahil olur. Paylaşmadan önce gerekirse temizle.
