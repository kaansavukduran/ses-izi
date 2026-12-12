# Çalışma alanı

Ana görev, bir ses değişimini bulup birkaç saniye içinde tekrar dinlemek. Referans Terminal Kadıköy'ün 1.39 sürümündeki ders paneli, bu üründe bölümlere ayrıldı. Terminal alanı oynatıcıya dönüştü. Komut istemi veya dekoratif pencere düğmeleri eklenmedi.

| Yüzey | Masaüstü | Dar ekran |
|---|---|---|
| Araçlar | Dosya aç, yerel işlem bilgisi, CSV ve yardım | Dosya aç ve CSV metinle, yardım erişilebilir adla |
| Bölümler | Solda sıralama, işaret filtresi, 50 satırlık sayfalar | Oynatıcının altında, Bölümlere git kısayolu |
| Oynatıcı | Solda görüntü veya seçili bölüm dalgası, sağda puan ve nedeni | Puan alt satırda, sayaç ayrı satırda |
| Karşılaştırma | Birimlerle birlikte ölçüm, bölüm, tipik değer | Aynı üç sütun, yerel tablo başlıkları |
| Sorun ve iptal | Geçerli kayıt yeni sonuç gelene kadar korunur | Dosya seçici iptali açık raporu değiştirmez |

Koyu zemin #15161b, panel #1d1f26, yükseltilmiş kontrol #262933, metin #e9e9ee, turuncu işaret #ff8958 ve mavi klavye odağı #83baff. Birincil düğme zemini #c44a1e. Değişim puanı için suç veya tehlike ifade eden kırmızı ve yeşil sınıflandırma kullanılmaz. Seçim kenar çizgisi ve aria-current ile, işaret durumu simge, metin ve aria-pressed ile gösterilir.

Zaman çizelgesinde turuncu geçen süreyi, beyaz oynatma konumunu, koyu vurgulu alan seçili bölümü ve mavi işaretler kaydedilen anları gösterir. Dalga, 50 ms karelerin sıkıştırılmış göreli ses seviyesidir. Sayısal karşılığı ölçüm tablosundadır. Kontroller klavyeyle ve dokunarak kullanılabilir. Rutin işlemler için animasyon gerekmez.

## 1.2 inceleme akışı

Not ekleme ve karşılaştırma düğmeleri seçili zaman aralığını gösteren tablonun altında. Listeye yansıyan notlar tek satırda kısalır, notun tamamı ölçümlerin altında yer alır. Düzenleme sırasında oynatma durur. Proje işlemleri tüm kaydı etkilediği için üst araç çubuğundadır. Aktarılan proje doğrulanmadan açık çalışmanın notları ve işaretleri değiştirilmez. A/B tablosu iki bölümü aynı birimle gösterir ve eksik değerleri çizgiyle belirtir.

## 1.4 • Okuma ve karşılaştırma

Örnek video, kaynağı belli test tonlarının nasıl puanlandığını gösterir. Ses değişiminin nedeni puanla aynı alanda kalır. Ayarlar araç çubuğunun sonunda açılır. Uygulama dilini değiştirmek medya zamanını, bölüm seçimini ve kullanıcının notunu korur. Yüksek kontrastta zemin sadeleşir. Büyük yazıda yan yana sığmayan ölçümler alt alta geçer. Sesli bildirim için oynatıcının her saniyesi yerine seçili bölüm ve puanı kullanılır.
