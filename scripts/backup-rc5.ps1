param([Parameter(Mandatory=$true)][string]$Destination,[ValidateRange(1,3650)][int]$RetentionDays=30)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$dest = [IO.Path]::GetFullPath($Destination)
if ($dest.TrimEnd('\','/') -eq $root -or $dest.StartsWith($root.TrimEnd('\','/') + [IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)) { throw 'Use uma pasta privada fora do repositorio.' }
foreach ($cmd in @('git','pg_dump','pg_restore')) { Get-Command $cmd -ErrorAction Stop | Out-Null }
foreach ($name in @('PGHOST','PGUSER','PGDATABASE')) { if (-not [Environment]::GetEnvironmentVariable($name)) { throw "Configure $name" } }
function Invoke-Checked { param([string]$Command,[string[]]$Arguments) & $Command @Arguments; if ($LASTEXITCODE -ne 0) { throw "$Command falhou ($LASTEXITCODE)." } }
$stamp = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss-fff')
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$work = Join-Path $dest "LuckFlix-$stamp.partial"
$final = Join-Path $dest "LuckFlix-$stamp"
New-Item -ItemType Directory -Path $work | Out-Null
$oldSSL = $env:PGSSLMODE
try {
  $env:PGSSLMODE = 'require'
  $dump = Join-Path $work 'database.dump'
  $bundle = Join-Path $work 'repository.bundle'
  $commit = Invoke-Checked -Command git -Arguments @('-C',$root,'rev-parse','HEAD')
  $dirty = @(Invoke-Checked -Command git -Arguments @('-C',$root,'status','--porcelain'))
  if ($dirty.Count -gt 0) { throw 'Repositorio com mudancas locais. Revise e registre as mudancas antes do backup.' }
  Invoke-Checked -Command pg_dump -Arguments @('--format=custom','--no-owner','--no-acl',"--file=$dump")
  Invoke-Checked -Command pg_restore -Arguments @('--list',$dump) | Out-Null
  Invoke-Checked -Command git -Arguments @('-C',$root,'bundle','create',$bundle,'--all')
  Invoke-Checked -Command git -Arguments @('-C',$root,'bundle','verify',$bundle) | Out-Null
  $files = @(Get-Item -LiteralPath $dump,$bundle | ForEach-Object { @{name=$_.Name;bytes=$_.Length;sha256=(Get-FileHash -Algorithm SHA256 -LiteralPath $_.FullName).Hash} })
  @{createdAt=[DateTime]::UtcNow.ToString('o');commit=$commit;files=$files;retentionDays=$RetentionDays;validation='archive index and git bundle verify; restore not tested'} | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 (Join-Path $work 'manifest.json')
  Move-Item -LiteralPath $work -Destination $final
  Write-Output "Backup criado: $final"
  Get-ChildItem -LiteralPath $dest -Directory | Where-Object { $_.Name -match '^LuckFlix-\d{8}-\d{6}-\d{3}$' -and $_.LastWriteTimeUtc -lt [DateTime]::UtcNow.AddDays(-$RetentionDays) } | ForEach-Object { Write-Output "Revisar retencao (sem exclusao): $($_.FullName)" }
} finally { $env:PGSSLMODE = $oldSSL; if (Test-Path -LiteralPath $work) { Write-Warning "Backup incompleto mantido em $work; nao utilizar para recuperacao." } }
