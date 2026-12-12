# Run on a Windows signing station before packaging a new candidate.
param(
    [Parameter(Mandatory)][ValidatePattern('^[0-9A-Fa-f]{40}$')][string]$Thumbprint,
    [Parameter(Mandatory)][ValidatePattern('^1\.\d+$')][string]$Version
)
$ErrorActionPreference = 'Stop'
$exe = Join-Path $PSScriptRoot "../dist/SesIzi-$Version-Windows-x64.exe"
$cert = Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert |
    Where-Object { $_.Thumbprint -eq $Thumbprint -and $_.HasPrivateKey }
if (!$cert -or !$cert.Verify()) { throw "A trusted code-signing certificate and its private key are required." }
if ((Get-AuthenticodeSignature $exe).Status -ne 'NotSigned') { throw "Expected an unsigned input." }
$dir = Join-Path $PSScriptRoot "../dist/signed-$Version"
New-Item -ItemType Directory -Path $dir | Out-Null
$signed = Join-Path $dir (Split-Path $exe -Leaf)
Copy-Item $exe $signed
Set-AuthenticodeSignature -FilePath $signed -Certificate $cert -HashAlgorithm SHA256 -TimestampServer 'http://timestamp.digicert.com' | Out-Null
$sig = Get-AuthenticodeSignature $signed
if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Thumbprint -ne $Thumbprint -or !$sig.TimeStamperCertificate) {
    throw 'Signature, signer or timestamp could not be verified.'
}
Get-FileHash $signed -Algorithm SHA256
