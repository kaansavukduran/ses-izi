# Sesİzi geliştirme planı

## Ürün hedefi

Kullanıcı bir röportajı cihazında açabilmeli, kaydın geneline göre farklı duyulan bölümleri bulabilmeli, farkın kaynağını görebilmeli ve kendi inceleme listesini dışarı alabilmeli. Ana akış internetsiz çalışır. Konuşmacı kimliği, doğruluk, niyet veya ruh hali tahmini bu planın dışında.

## 1.1 • İnceleme ve taşıma

- [x] 1.0 kaynağını ayrı bir Git kaydıyla koru. Windows paketini aynı analiz çekirdeğiyle yeniden üret.
- [x] Terminal Kadıköy çalışma düzenini telefon ve masaüstüne uyarla. Örnek veriyi açıkça ayır.
- [x] Sıralama, işaret filtresi, 50 satırlık sayfa, hız, tekrar, klavye, ses grafiği ve CSV aktarımını bağla.
- [x] İptal ve başarısız dosya değişiminde önceki raporu koru. İşaretlerin kaybolacağı durumda uyar.
- [x] Linux için AppImage ve DEB, Android için ağ izni olmayan imzalı APK üret.
- [x] Ortak ekranı yedi genişlikte ve örnek akışı iki genişlikte otomatik erişilebilirlik denetiminden geçir.
- [ ] Temiz cihaz kurulumu ile paketleri doğrula. Aşağıdaki ilk kontrol grubu tamamlanınca kararlı sürüm adayını değerlendir.

## 1.2 • Kayıt güvenilirliği ve inceleme dosyası

- [x] P1 • 4 için Linux'ta 5, 30 ve 90 dakika ile analiz ve iptal ölçümü. Mobil bellek ölçümü bekliyor.
- [x] P1 • 5 için faz iptalini düzelt ve yedi otomatik ölçüm testi ekle.
- [x] P1 • 6 için not, JSON proje dosyası, içerik özeti kontrolü, CSV ve yanlış dosya korumasını tamamla.
- [x] P2 • 7 için A/B dinlemeyi ve ölçüm tablosunu ekle.
- [x] P0 • 3 için 11 ve 12 paketlerindeki imza sertifikalarını karşılaştır.
- [x] [P0 cihaz denetimlerine](docs/cihaz-testi.md) JSON kaydetme, A/B dinleme ve sürüm yükseltme ekle.
- [x] P2 • 8 dil ve yüksek kontrast akışlarını doğrula.
- [ ] P2 • 8 gerçek ekran okuyucu denemesini yap.

## Kabul ölçütleri ve bağımlılıklar

| Öncelik ve sıra | İş | Başarı koşulu | Bağımlılık ve risk |
|---|---|---|---|
| P0 • 1 | Android kurulum ve sistem dosya seçicisi | Güncel Android WebView ile uçak modunda yerel MP4 açılır, döndürme sonrası zaman korunur, CSV seçilen konuma yazılır, iptal önceki raporu bozmaz | Fiziksel telefon, dosya sağlayıcısı ve AAC desteği |
| P0 • 2 | Masaüstü uyumluluğu | Windows 11 WebView2, Debian ve Ubuntu'da normal kullanıcıyla açılır. AppImage FUSE ve çıkararak çalıştırma yolları denenir. Türkçe dosya adı, video ve CSV doğrulanır | Sistem politikaları, Chromium paketleri ve kodekler |
| P0 • 3 | İmzalama sürekliliği | Aynı anahtarla versionCode 12 veya daha yüksek aday 11 üzerine kurulur. İmza özeti eskiyle eşleşir | İmzalama anahtarı özel ve kalıcı tutulmalı. Yeni anahtar eski kurulumu güncelleyemez |
| P1 • 4 | Uzun kayıt ve iptal | 5, 30 ve 90 dakikalık kayıtlar için cihaz, süre ve tepe bellek raporlanır. İptal sonrası 2 saniyede yeni seçim mümkün olur | P0 cihazları. Bellek yüksekse kare nesnelerini sayısal dizilere taşı |
| P1 • 5 | Ölçüm güvenilirliği | 100, 180 ve 300 Hz test sinyalleri, sessizlik sınırı, gürültü ve stereo faz iptali için regresyon testleri kurulur. Güvenilmez ölçüm boş döner | Referans sesler, ses kodlayıcısının zaman kayması |
| P1 • 6 | Bölüm notları ve proje dosyası | İsteğe bağlı yerel JSON, işaretleri, süreyi ve notları geri getirir. Başka kayda yanlış eşleştirme engellenir. Medya JSON'a girmez | Şema sürümü ve dosya eşleştirme testi |
| P2 • 7 | Aynı kayıt içinde A/B karşılaştırması | Seçilen iki aralık sırayla oynatılır. Süre, dBFS, perde ve sessizlik farkı ölçü birimiyle gösterilir | P1 ölçüm kontrolleri. Farklardan kişilik veya doğruluk sonucu çıkarılmaz |
| P2 • 8 | Erişilebilirlik ve dil | Türkçe ve İngilizce metinler, yüksek kontrast, büyük yazı, klavye, TalkBack ve NVDA ile aynı işlem tamamlanır | Ekran okuyucu ve hedef platformda gerçek test |

## Çalışma sırası

İlk iş cihaz üzerindeki dosya açma ve CSV denetimidir. Sonuçları FORGE.md dosyasına cihaz, işletim sistemi, WebView sürümü ve dosya türüyle ekle. Tekrar üretilebilen hata varsa önce küçük bir regresyon testi yaz. Veri veya imza kaybı riski varken güncelleme yayımlama. P1 ölçüm ve performans işleri farklı test kayıtlarıyla ayrı doğrulanabilir. Yeni özellikler ancak temel açma, oynatma ve dışa aktarma korunuyorsa birleştirilir.

## Sürüm kontrolü

Her aday için npm test, Go denetimi, paket içerik eşleştirmesi, APK imza kontrolü, temiz kurulum ve önceki sürümden geçiş sonuçlarını ayrı raporla. Android'de geri dönüş gerektiğinde eski çalışan kaynakla daha yüksek versionCode kullanan düzeltme paketi üret. Masaüstünde önceki taşınabilir dosya saklanabilir. Kullanıcı dosyalarını veya işaret raporlarını temizleme.

## 1.3 ve 1.4 • Video ve erişilebilirlik

- [x] 1.3 • Uygulamaya özgün, altyazılı, 40 saniyelik çevrimdışı video ekle. Örnek sesi yardımda tut.
- [x] 1.4 • Türkçe, İngilizce, yüksek kontrast, %100–200 yazı boyutu, klavye ve yerel ayar saklama.
- [x] 1.4 • Ayar değişiminde işaret ve not koruması. İki dilde dar ekranlar ve otomatik erişilebilirlik denetimi.
- [x] Üretilen sürüm paketlerini doğrudan test eden GitHub Actions iş akışı.
- [ ] Yayın eşiği • P0 cihaz matrisi, fiziksel telefonda uzun dosyalar, NVDA ve TalkBack. Bu doğrulamalar tamamlanana kadar her sürüm GitHub'da ön sürüm olarak kalır.

### 1.4 doğrulama durumu

- [x] [Otomatik platform denemesi](https://github.com/kaansavukduran/ses-izi/actions/runs/49032301988) Windows Server 2025 üzerinde WebView2 açılışı, Ubuntu 24.04 üzerinde DEB ve AppImage açılışı ve Android 15 emülatörü ile geçti.
- [x] Emülatörde uçak modu, APK üzerine güncelleme, video oynatma, yön değişimi, iptal, MP4 seçimi, CSV ve JSON çıktısı doğrulandı.
- [ ] [Fiziksel cihaz kontrollerini](docs/cihaz-testi.md) tamamla. Bu kayıtlar emülatör veya otomatik erişilebilirlik denetimi ile kapatılmaz.

## 1.5 ve 1.6 • Ek inceleme araçları

- [x] 1.5 • Ses tepelerini say. Kullanıcının eklediği konuşma metninden hız ve ardışık tekrarları çıkar. SRT ve VTT tekrarlarını oynatıcıya bağla. Proje dosyalarında metni isteğe bağlı sakla.
- [x] 1.6 • İşaretlenen bölgelerde baş ve gövde yer değiştirmesi, ağız ve kaş çevresi doku farkı, kısa iki göz değişimleri ve dakikalık aday sayısı. Zamanlara geri dönme ve ayrı CSV.
- [x] Ses kanalı olmayan videoda isteğe bağlı puansız inceleme. İptalde önceki kaydı koruma.
- [x] DEB kurulumunu Debian 13 kapsayıcısında dene. Ubuntu 24.04'te FUSE ile ve çıkararak AppImage başlat.
- [x] Windows Server 2025 üzerinde NVDA'nın odak değişimlerinde dosya açma ve CSV düğmelerini seslendirme kuyruğuna aldığını kontrol et.
- [ ] Fiziksel Android cihazında uzun kayıt, dokunma ve TalkBack. Windows 11 x64 üzerinde gerçek kullanıcı profiliyle açılış ve tam NVDA akışı.
- [ ] Güvenilir kod imzalama sertifikasıyla Windows paketi üret. Zaman damgası ve imzayı yeniden indirilen pakette doğrula.
- [ ] Gerçek yüz görüntülerinde hataları ölç. Sabit kamera ve kontrollü klip testleri tek başına gerçek dünya geçerliği sağlamaz.
- [ ] Kararlı yayın için cihaz sonuçlarını belgele. Mevcut tüm ön sürümler ve ekleri korunur.
- [x] [Android 15 emülatöründe](https://github.com/kaansavukduran/ses-izi/actions/runs/49038197103) 1.5 üzerine 1.6 kur, 5, 30, 90 dakikalık MP4'lerde açılmış raporu doğrula ve TalkBack'in dosya açma ve CSV etiketlerini sentezleyiciye gönderdiğini sınayarak kaydet.
