param([Parameter(Mandatory=$true)][string]$Destination)
$ErrorActionPreference = 'Stop'
# Use libpq environment variables (PGHOST, PGPORT, PGUSER, PGDATABASE, PGPASSFILE).
if (!$env:PGHOST -or !$env:PGUSER -or !$env:PGDATABASE) { throw 'Configure PGHOST, PGUSER e PGDATABASE.' }
$env:PGSSLMODE = 'require'
$dir = New-Item -ItemType Directory -Force -Path $Destination
$stamp = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss-fff')
$file = Join-Path $dir.FullName "LuckFlix-$stamp.dump"
$tmp = "$file.partial"
try {
  & pg_dump --format=custom --no-owner --no-acl --file=$tmp
  if ($LASTEXITCODE -ne 0) { throw 'pg_dump falhou' }
  & pg_restore --list $tmp | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Arquivo ilegível' }
  Move-Item -LiteralPath $tmp -Destination $file
  $hash = (Get-FileHash -Algorithm SHA256 -LiteralPath $file).Hash
  @{createdAt=[DateTime]::UtcNow.ToString('o');file=[IO.Path]::GetFileName($file);bytes=(Get-Item $file).Length;sha256=$hash;validation='pg_restore --list'} | ConvertTo-Json | Set-Content -Encoding UTF8 "$file.json"
  Write-Output "Backup criado: $file"
} finally { if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp } }
