# Sesİzi 1.4 cihaz deneyi

Bu kontrol listesi fiziksel cihaz sonuçlarının kaydedilmesi içindir. Geçen otomatik kontroller ve kanıtları [Forge kaydında](../FORGE.md) bulunur. [Ön sürümü](https://github.com/kaansavukduran/ses-izi/releases/tag/v1.4.0) ve [25 saniyelik MP4 dosyasını](https://github.com/kaansavukduran/ses-izi/raw/v1.4.0/scripts/sesizi-test.mp4) indir. MP4'te lacivert ekran ve bir test tonu var. Sesi düşük seviyede tut.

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
- Android için System WebView sürümünü kaydet. Temiz kurulum için boş test cihazı kullan. Önceki APK'nın üzerine güncelleme için ayrı bir denemede 1.3.0 ile proje oluştur, 1.4.0'ı kaldırma yapmadan üstüne kur, aynı dosyayla projeyi geri aç. Yatay ve dikey yön arasında geçerken duraklatılan an korunmalı.
- Uzun kayıt deneylerinde 5, 30 ve 90 dakikalık aynı türde dosyalar kullan. Analizin süresini, tepe bellek kullanımını ve iptalden sonraki ilk başarılı seçimi kaydet. Erişilemeyen bellek değerini boş bırak.

## Sonuç kaydı

| Tarih | Cihaz ve işletim sistemi | Paket ve sürüm | Tarayıcı veya WebView | Test adımı | Beklenen ve gözlenen | Sonuç |
|---|---|---|---|---|---|---|

Kişisel kayıt, dosya yolu veya özel not paylaşmadan sonucu kaydet. Cihaz kontrolleri tamamlanmadan kararlı sürüm işareti verme.
