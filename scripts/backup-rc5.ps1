param([Parameter(Mandatory=$true)][string]$Destination,[ValidateRange(1,3650)][int]$RetentionDays=30)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$dest = [IO.Path]::GetFullPath($Destination)
if ($dest.TrimEnd('\','/') -eq $root -or $dest.StartsWith($root.TrimEnd('\','/') + [IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)) { throw 'Use uma pasta privada fora do repositorio.' }
foreach ($cmd in @('git','pg_dump','pg_restore')) { Get-Command $cmd -ErrorAction Stop | Out-Null }
# Read only connection keys; never execute dotenv contents or print URLs.
$connection = @{}
foreach ($file in @('.env.postgres','.env')) {
  $path = Join-Path $root $file
  if (Test-Path -LiteralPath $path -PathType Leaf) {
    foreach ($line in Get-Content -LiteralPath $path) {
      if ($line -match '^\s*(DIRECT_URL|DATABASE_URL)\s*=\s*(.*?)\s*$') {
        $key = $Matches[1]; $value = $Matches[2].Trim()
        if ($value.Length -ge 2 -and (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'")))) { $value = $value.Substring(1,$value.Length-2) }
        if ($value -and -not $connection.ContainsKey($key)) { $connection[$key] = $value }
      }
    }
  }
}
$pg = @{}
# Parse the authority separately, splitting at the last @ to tolerate raw @ in passwords.
$pattern = '^(?i:postgres(?:ql)?)://(?<user>[^:]+):(?<pass>.*)@(?<host>\[[0-9a-fA-F:]+\]|[a-zA-Z0-9.-]+)(?::(?<port>[0-9]+))?/(?<db>[^/?#]+)(?:\?(?<query>[^#]*))?$'
foreach ($key in @('DIRECT_URL','DATABASE_URL')) {
  foreach ($url in @($connection[$key],[Environment]::GetEnvironmentVariable($key,'Process'))) {
    if (-not $url) { continue }
    $m = [regex]::Match($url.Trim(),$pattern)
    if (-not $m.Success) { Write-Warning "$key : formato nao reconhecido."; continue }
    $port = 5432
    if ($m.Groups['port'].Success -and -not [int]::TryParse($m.Groups['port'].Value,[ref]$port)) { Write-Warning "$key : porta invalida."; continue }
    if ($port -lt 1 -or $port -gt 65535) { Write-Warning "$key : porta invalida."; continue }
    if ($port -eq 6543 -or $m.Groups['query'].Value -match '(?i)(?:^|&)pgbouncer=true(?:&|$)') { Write-Warning "$key : pooler de transacao ignorado."; continue }
    $pg = @{PGHOST=$m.Groups['host'].Value.Trim('[',']'); PGPORT=$port; PGUSER=[Uri]::UnescapeDataString($m.Groups['user'].Value); PGPASSWORD=[Uri]::UnescapeDataString($m.Groups['pass'].Value); PGDATABASE=[Uri]::UnescapeDataString($m.Groups['db'].Value)}
    if (-not $pg.PGUSER -or -not $pg.PGPASSWORD -or -not $pg.PGDATABASE) { $pg = @{}; continue }
    Write-Output "Conexao selecionada: $key (porta $port)."
    break
  }
  if ($pg.Count -gt 0) { break }
}
if ($pg.Count -eq 0) {
  foreach ($name in @('PGHOST','PGUSER','PGDATABASE','PGPASSWORD')) { if (-not [Environment]::GetEnvironmentVariable($name)) { throw 'Nenhuma conexao de backup compativel encontrada. Confira DIRECT_URL ou variaveis PG.' } }
  if ($env:PGPORT -eq '6543') { throw 'Pooler de transacao nao permitido.' }
}

function Invoke-Checked { param([string]$Command,[string[]]$Arguments) & $Command @Arguments; if ($LASTEXITCODE -ne 0) { throw "$Command falhou ($LASTEXITCODE)." } }
$stamp = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss-fff')
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$work = Join-Path $dest "LuckFlix-$stamp.partial"
$final = Join-Path $dest "LuckFlix-$stamp"
New-Item -ItemType Directory -Path $work | Out-Null
$oldSSL = $env:PGSSLMODE
$previousPG = @{}
foreach ($key in $pg.Keys) { $previousPG[$key] = [Environment]::GetEnvironmentVariable($key,'Process') }
try {
  foreach ($key in $pg.Keys) { [Environment]::SetEnvironmentVariable($key,[string]$pg[$key],'Process') }
  $env:PGSSLMODE = 'require'
  if (Get-Command psql -ErrorAction SilentlyContinue) {
    Invoke-Checked -Command psql -Arguments @('-X','-w','-v','ON_ERROR_STOP=1','-c','SELECT 1') | Out-Null
    Write-Output 'Conexao PostgreSQL validada.'
  }
  Write-Output 'Configuracao PostgreSQL carregada. Iniciando verificacoes.'
  $dump = Join-Path $work 'database.dump'
  $bundle = Join-Path $work 'repository.bundle'
  $commit = Invoke-Checked -Command git -Arguments @('-C',$root,'rev-parse','HEAD')
  $dirty = @(Invoke-Checked -Command git -Arguments @('-C',$root,'status','--porcelain'))
  if ($dirty.Count -gt 0) { throw 'Repositorio com mudancas locais. Revise e registre as mudancas antes do backup.' }
  Invoke-Checked -Command pg_dump -Arguments @('--no-password','--format=custom','--no-owner','--no-acl',"--file=$dump")
  Invoke-Checked -Command pg_restore -Arguments @('--list',$dump) | Out-Null
  Invoke-Checked -Command git -Arguments @('-C',$root,'bundle','create',$bundle,'--all')
  Invoke-Checked -Command git -Arguments @('-C',$root,'bundle','verify',$bundle) | Out-Null
  $files = @(Get-Item -LiteralPath $dump,$bundle | ForEach-Object { @{name=$_.Name;bytes=$_.Length;sha256=(Get-FileHash -Algorithm SHA256 -LiteralPath $_.FullName).Hash} })
  @{createdAt=[DateTime]::UtcNow.ToString('o');commit=$commit;files=$files;retentionDays=$RetentionDays;validation='archive index and git bundle verify; restore not tested'} | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 (Join-Path $work 'manifest.json')
  Move-Item -LiteralPath $work -Destination $final
  Write-Output "Backup criado: $final"
  Get-ChildItem -LiteralPath $dest -Directory | Where-Object { $_.Name -match '^LuckFlix-\d{8}-\d{6}-\d{3}$' -and $_.LastWriteTimeUtc -lt [DateTime]::UtcNow.AddDays(-$RetentionDays) } | ForEach-Object { Write-Output "Revisar retencao (sem exclusao): $($_.FullName)" }
} finally { foreach ($key in $previousPG.Keys) { [Environment]::SetEnvironmentVariable($key,$previousPG[$key],'Process') }; $env:PGSSLMODE = $oldSSL; if (Test-Path -LiteralPath $work) { Write-Warning "Backup incompleto mantido em $work; nao utilizar para recuperacao." } }
