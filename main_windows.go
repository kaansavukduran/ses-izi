package main

import (
	webview "github.com/jchv/go-webview2"
	"github.com/jchv/go-webview2/webviewloader"
	"golang.org/x/sys/windows"
	"net/url"
	"path/filepath"
	"runtime"
	"unsafe"
)

func alert(message string) {
	text, _ := windows.UTF16PtrFromString(message)
	caption, _ := windows.UTF16PtrFromString("Sesİzi")
	windows.NewLazySystemDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(text)), uintptr(unsafe.Pointer(caption)), 0x30)
}

func main() {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	const missing = "Microsoft Edge WebView2 açılamadı. SesIzi.html dosyasını güncel Edge veya Chrome ile açabilirsin. / WebView2 unavailable. Open SesIzi.html in Edge or Chrome."
	if err := windows.SetDefaultDllDirectories(windows.LOAD_LIBRARY_SEARCH_SYSTEM32); err != nil {
		alert(missing)
		return
	}
	if v, err := webviewloader.GetInstalledVersion(); err != nil || v == "" {
		alert(missing)
		return
	}
	path, err := cachePage("SesIzi")
	if err != nil {
		alert("Uygulama dosyası açılamadı. / Could not open the application file.")
		return
	}
	metric := windows.NewLazySystemDLL("user32.dll").NewProc("GetSystemMetrics")
	width, _, _ := metric.Call(0)
	height, _, _ := metric.Call(1)
	w := webview.NewWithOptions(webview.WebViewOptions{
		DataPath:      filepath.Join(filepath.Dir(path), "WebView2"),
		AutoFocus:     true,
		WindowOptions: webview.WindowOptions{Title: "Sesİzi", Width: min(1200, uint(width)*94/100), Height: min(900, uint(height)*90/100), Center: true, IconId: 2},
	})
	if w == nil {
		alert(missing)
		return
	}
	defer w.Destroy()
	u := url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(path)}
	w.Navigate(u.String())
	w.Run()
}
