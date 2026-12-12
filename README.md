# Sesİzi
Kullanım OKU.txt dosyasındadır. Kurulu uygulama sunucu veya model gerektirmez.
HTML ve Windows paketi aynı arayüz ve çözümleyiciyi kullanır. Windows başlatıcısı
HTML dosyasını geçici bir klasöre açıp WebView2 ile görüntüler. Normal kapanışta
geçici klasörü kaldırır. WebView2 profili %LOCALAPPDATA%\\SesIzi altında kalabilir.

## Derleme
Linux, Node.js 24, Go 1.27.5 ve npm kullanıldı. Derleme bağımlılıkları ilk
kurulumda internet gerektirir. Çalıştırma sırasında bağımlılık indirilmez.

    npm ci
    npm run build
    go install github.com/akavel/rsrc@v0.10.2
    export PATH="$(go env GOPATH)/bin:$PATH"
    sh build.sh

Çıktılar dist klasöründedir. Derleme Windows x64 hedefini kullanır.

## Test
FFmpeg, Python 3, Playwright ve Chromium gerektirir. İzole bir test ortamında
npm test çalıştır. fixtures.sh, /tmp/iz-fixtures altında örnek kayıtlar üretir.
Test sırasında sanal localhost isteğine HTML doğrudan diskten verilir. Ağ kapalıdır.
Bu test Windows WebView2 veya file URL üzerinden açılışı kapsamaz.
