# Sesİzi 1.6

Yerel video ve ses kayıtlarında **hangi anda ne değiştiğini** görmek, o anı dinlemek ve ölçümleri kaydetmek için Türkçe ve İngilizce çalışan çevrimdışı uygulama. Model, hesap, sunucu veya ağ bağlantısı gerektirmez. Konuşma metninde tekrarları ve seçtiğin bölgelerde hareketi ölçer. Duygu, kimlik ve doğruluk değerlendirmesi yapmaz.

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

## Görüntü hareketi

1. Videoyu önden görünen ve gözleri açık bir yüz üzerinde duraklat. Sadece görüntü içeren videoda **Yalnız görüntüyü aç** düğmesini kullanabilirsin. Kaset örneği yalnızca ses ve oynatıcı denemesi içindir.
2. **Hareket takibi** düğmesine bas. Soldaki ve sağdaki göz merkezlerini, burun köprüsünü, ağzı ve gövdede dokulu bir noktayı sırayla seç. Fare, dokunma veya ok tuşlarıyla ilerleyip Enter ile seçebilirsin. Shift ile on piksel ilerlersin.
3. 5, 30, 60 saniye ya da kalan videoyu seç. **İzlemeyi başlat** işlemi seçtiğin kareden itibaren normal hızda çalışır. Uygulamadan ayrılırsan izleme durur. Hareket ve aday zamanlarına tıklayarak ilgili anları yeniden izle.
4. Ayrı **Hareket CSV** çıktısını bir sonraki ölçümden önce kaydet. Görüntü kareleri ve hareket raporu proje JSON dosyasına eklenmez.

### Ölçüm sınırları

En fazla 480 × 420 boyutundaki karelerde burun ve gövde çevresindeki gri tonlar, ilk kareyle yerel normalize çapraz korelasyon kullanılarak eşleştirilir. İki noktanın başlangıca göre en büyük yer değiştirmeleri kare genişliğinin yüzdesidir. Ağız ve gözlerin üstündeki yaklaşık kaş bölgelerinde başın ötelenmesi hesaba katılarak ilk kareye göre en yüksek doku farkı ölçülür. Düşük kontrastlı kaş bölgesi ölçülemeyebilir. Başın dönüş açısı ve anatomik duruş hesaplanmaz.

İki göz bölgesinde birlikte başlayan, 60–500 ms içinde ilk görünüme dönen değişimler göz kırpma adayı olarak işaretlenir. Görüntü boşlukları ve güvenilir biçimde eşleştirilemeyen aralıklar dışarıda tutulur. En az 10 saniye geçerli gözlem üzerinde aday sayısı gözlenen dakikaya bölünür. Arayüz ilk 60 adayı, CSV tüm zamanları verir. Kesme, gözlük, düşük kare hızı, kameranın oynaması, ışık ve bakış yönü yanlış sonuç üretebilir. Kontrollü desenlerle yapılan sınamalar insanlardaki doğruluğu kanıtlamaz. Hareket ölçümleri ses puanına eklenmez.

### Windows imzalama

Mevcut EXE imzasızdır. scripts/sign-windows.ps1, Windows imza istasyonundaki geçerli kod imzalama sertifikası ile ayrı bir EXE kopyası üretir ve zaman damgasını, sertifika kimliğini ve imzayı doğrular. Sertifika ve özel anahtar depoya konmaz. İmzalı aday yeni bir sürüm olarak paketlenmeli ve ZIP özetleri yeniden üretilmelidir.
