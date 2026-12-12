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
