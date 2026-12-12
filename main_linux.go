//go:build linux

package main

import (
	"crypto/sha256"
	_ "embed"
	"fmt"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
)

//go:embed dist/SesIzi.html
var page []byte

// AppImage mounts are temporary. Give Chromium a stable file URL for reloads.
func launch() error {
	dir, err := os.UserCacheDir()
	if err != nil {
		return err
	}
	dir = filepath.Join(dir, "ses-izi")
	if err = os.MkdirAll(dir, 0700); err != nil {
		return err
	}
	path := filepath.Join(dir, fmt.Sprintf("SesIzi-%x.html", sha256.Sum256(page)))
	f, err := os.CreateTemp(dir, ".new-*")
	if err != nil {
		return err
	}
	defer os.Remove(f.Name())
	_, err = f.Write(page)
	if closeErr := f.Close(); err == nil {
		err = closeErr
	}
	if err != nil {
		return err
	}
	if err = os.Rename(f.Name(), path); err != nil {
		return err
	}
	target := (&url.URL{Scheme: "file", Path: path}).String()
	for _, name := range []string{"google-chrome-stable", "google-chrome", "chromium", "chromium-browser", "microsoft-edge", "brave-browser"} {
		if bin, err := exec.LookPath(name); err == nil {
			cmd := exec.Command(bin, "--app="+target)
			cmd.Stderr = os.Stderr
			return cmd.Run()
		}
	}
	return fmt.Errorf("Sesİzi için Chrome veya Chromium gerekli. Tarayıcıyı kurup tekrar deneyin.")
}
func main() {
	if err := launch(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		exec.Command("zenity", "--error", "--title=Sesİzi", "--text="+err.Error()).Run()
		os.Exit(1)
	}
}
