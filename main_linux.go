//go:build linux

package main

import (
	"fmt"
	"net/url"
	"os"
	"os/exec"
)

func launch() error {
	path, err := cachePage("ses-izi")
	if err != nil {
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
	return fmt.Errorf("Sesİzi için Chrome veya Chromium gerekli. Tarayıcıyı kurup tekrar deneyin. / Install Chrome or Chromium and try again.")
}
func main() {
	if err := launch(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		exec.Command("zenity", "--error", "--title=Sesİzi", "--text="+err.Error()).Run()
		os.Exit(1)
	}
}
