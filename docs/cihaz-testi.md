# Sesİzi cihaz deneyi

Bu kontrol listesi fiziksel cihaz sonuçlarının kaydedilmesi içindir. Geçen otomatik kontroller ve kanıtları [Forge kaydında](../FORGE.md) bulunur. [Ön sürümü](https://github.com/kaansavukduran/ses-izi/releases/tag/v1.6.0) ve [25 saniyelik MP4 dosyasını](https://github.com/kaansavukduran/ses-izi/raw/v1.4.0/scripts/sesizi-test.mp4) indir. MP4'te lacivert ekran ve bir test tonu var. Sesi düşük seviyede tut.

## Her cihazda

1. İnterneti kapat. [Kurulum adımlarıyla](../OKU.txt) uygulamayı başlat. 40 saniyelik kaset videosu, 8 bölüm ve 00:10–00:15 için 94 puan beklenir. Oynat ve duraklat.
2. **Video veya ses aç** düğmesinden dosya seçiciyi aç ve iptal et. Oynatma konumu ve bölüm listesi korunmalı.
3. Test MP4 dosyasını seç. En yüksek puan 00:10–00:15 aralığında olmalı. Chromium referansı 80. Kodek nedeniyle farklı sonuç alırsan dBFS ölçümlerini de kaydet.
4. **A/B karşılaştır** ile 00:00 ve 00:10 bölümlerini seç. Önce düşük, sonra yüksek ses duyulmalı. Karşılaştırmayı kapat ve 00:10 bölümüne dön.
5. **İşaretle** düğmesine dokun. Not olarak “Ölçüm ğüşıöç” yaz. **CSV indir** ve **Proje → Projeyi kaydet** ile iki dosyayı sakla. CSV'de beş ölçüm satırı, işaret ve not olmalı. JSON içinde ses veya görüntü olmamalı.
6. **Ayarlar** içinden English, yüksek kontrast ve %200 yazı seç. Kaydı ve notu kontrol et. Uygulamayı kapatıp aç. Tercihleri kontrol et, aynı videoyu seç, **Project → Open project** ile JSON'u yükle. İşaret, not ve bölüm geri gelmeli.
7. Aynı işlemi Türkçe arayüzde, Windows’ta NVDA ve Android’de TalkBack ile dene. Açma, oynatma, seçili bölüm, puan, ölçüm tablosu, not ve kayıt sonucunu ayrı ayrı değerlendir.

## Platforma özgü kontroller

- Windows 11 x64 için WebView2 sürümünü kaydet. ZIP'i ayıkla. EXE imzasızdır. Kuruluş güvenlik politikasını değiştirme. HTML ile yapılan denemeyi EXE denemesinden ayrı yaz.
- Ubuntu ve Debian x86-64 için tarayıcı sürümünü kaydet. DEB, AppImage ile FUSE ve AppImage çıkararak çalıştırma yollarını ayrı dene.
- Android için System WebView sürümünü kaydet. Temiz kurulum için boş test cihazı kullan. Önceki APK'nın üzerine güncelleme için ayrı bir denemede 1.5.0 ile proje oluştur, 1.6.0'ı kaldırma yapmadan üstüne kur, aynı dosyayla projeyi geri aç. Yatay ve dikey yön arasında geçerken duraklatılan an korunmalı.
- Uzun kayıt deneylerinde 5, 30 ve 90 dakikalık aynı türde dosyalar kullan. Analizin süresini, tepe bellek kullanımını ve iptalden sonraki ilk başarılı seçimi kaydet. Erişilemeyen bellek değerini boş bırak.

## Sonuç kaydı

| Tarih | Cihaz ve işletim sistemi | Paket ve sürüm | Tarayıcı veya WebView | Test adımı | Beklenen ve gözlenen | Sonuç |
|---|---|---|---|---|---|---|

Kişisel kayıt, dosya yolu veya özel not paylaşmadan sonucu kaydet. Cihaz kontrolleri tamamlanmadan kararlı sürüm işareti verme.

## 1.5 ve 1.6 için ek kontroller

[1.6 ön sürümünü](https://github.com/kaansavukduran/ses-izi/releases/tag/v1.6.0) kullan. Metin denemesi için örnek kaset videosunu aç. **Konuşma temposu** bölümünde aşağıdaki metni yapıştır.

```srt
1
00:00:05,000 --> 00:00:08,000
çok iyi çok iyi

2
00:00:12,000 --> 00:00:14,000
İşte işte
```

Türkçe arayüzde altı kelime ve iki grup beklenir. İlk gruba dokununca 00:05, ikinciye dokununca 00:12 civarında oynatma başlar. Bu metin yalnızca kontrol içindir. Gerçek hız için videonun tamamının dökümünü kullan.

Hareket deneyi için kendi yüzünü önden gösteren, sabit kameralı ve iyi aydınlatılmış en az 15 saniyelik bir kayıt kullan. Gözlerin açık olduğu bir anda duraklat. **Hareket takibi** bölümünde beş noktayı sırayla seç. **30 s** seçip izlemeyi başlat. Göz kırpma zamanlarını yavaş oynatmada elle kontrol et. Ölçülen sayıyı, kaçırılanları ve yanlış adayları ayrı yaz. Görüntüyü paylaşmadan yalnız sayıları kaydet. Raporu **Hareket CSV** ile sakla. Aynı akışı görüntü içeren sessiz bir videoda da dene.

### Ekran okuyucular

- NVDA ile uygulama açıldıktan sonra Tab ile dosya açma, proje, CSV, yardım ve ayarlar düğmeleri arasında geç. Her birinin adını doğrula. Enter ile Ayarlar penceresine gir. Escape ile kapatıldığında odak Ayarlar düğmesine dönmeli.
- Android'de TalkBack açıkken sağa kaydırarak sonraki kontrole geç ve çift dokunarak etkinleştir. Dosya seçimine girip geri dön. Seçili bölümün metnini ve puanını dinle. Konuşma temposu penceresinde zamanlı tekrarı etkinleştir. Fiziksel ses, dokunma, dosya sağlayıcısı ve Türkçe seslendirme bulgularını ayrı kaydet.
- Görsel takip için bir kişinin göz merkezini ve kıyafet üzerindeki bir ayrıntıyı elde seçmek gerekir. Klavye kontrolü mevcuttur. Görsel konum seçiminin bağımsız ekran okuyucu kullanımı için eşdeğeri doğrulanmadı.
