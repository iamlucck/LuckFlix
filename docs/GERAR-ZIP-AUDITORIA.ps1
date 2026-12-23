$ErrorActionPreference = 'Stop'
$origem = (Get-Location).Path
if (-not (Test-Path (Join-Path $origem 'package.json'))) { throw 'Execute na raiz do projeto.' }
$destino = Join-Path (Split-Path $origem -Parent) 'LuckFlix-Beta-1.6.0-AUDITORIA.zip'
$temp = Join-Path $env:TEMP ('LuckFlix-' + [guid]::NewGuid())
try {
    New-Item -ItemType Directory -Path $temp | Out-Null
    robocopy $origem $temp /E /XJ /R:1 /W:1 `
        /XD node_modules .next .git .vercel dist build coverage .turbo backups `
        /XF '.env*' '*.zip' '*.pem' '*.key' '*.p12' '*.pfx' '*.tsbuildinfo' '*.dump' '*.bak' '*.backup'
    if ($LASTEXITCODE -ge 8) { throw 'Erro ao copiar arquivos.' }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    if (Test-Path $destino) { Remove-Item $destino -Force }
    [System.IO.Compression.ZipFile]::CreateFromDirectory($temp, $destino)
    Write-Host "ZIP gerado: $destino" -ForegroundColor Green
} finally {
    if (Test-Path $temp) { Remove-Item $temp -Recurse -Force }
}
