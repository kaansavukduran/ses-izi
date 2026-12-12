#!/bin/sh
set -eu
node build.mjs
rsrc -arch amd64 -manifest iz.manifest -ico logo.ico -o rsrc_windows_amd64.syso
export GOOS=windows GOARCH=amd64 CGO_ENABLED=0
go build -buildvcs=false -trimpath -ldflags="-s -w -H=windowsgui" -o dist/SesIzi-1.1-Windows-x64.exe .
go vet -buildvcs=false ./...
