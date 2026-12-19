param([string]$Project = 'A:\Projetos\LuckFlix Cloud', [switch]$Apply, [switch]$ArchiveSql)
$ErrorActionPreference = 'Stop'
if (!(Test-Path -LiteralPath (Join-Path $Project 'package.json'))) { throw 'Projeto nao encontrado' }
$archive = Join-Path (Split-Path $Project -Parent) ('LuckFlix Archive\' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
$files = @('backup-55.ps1','backup-rc5.ps1','cleanup-rc2.ps1','test-api-020.ps1','test-api-030.ps1') | ForEach-Object { Get-Item -LiteralPath (Join-Path $Project "scripts\$_") -ErrorAction SilentlyContinue }
if ($ArchiveSql) {
  $refs = Get-ChildItem -Path (Join-Path $Project 'app'),(Join-Path $Project 'lib'),(Join-Path $Project 'scripts') -Recurse -File | Where-Object { $_.Extension -in '.ts','.tsx','.js','.cjs','.py','.ps1' }
  $files += @(Get-ChildItem -LiteralPath (Join-Path $Project 'prisma') -File -Filter '*.sql' | Where-Object { $name=$_.Name; -not ($refs | Select-String -SimpleMatch $name -Quiet) })
}
$files | Select-Object FullName
if (!$Apply) { Write-Host 'Simulacao: nenhum arquivo movido. Use -Apply para arquivar.'; return }
if ($ArchiveSql -and (Read-Host 'Confirme que todos os SQL listados foram revisados e nao sao necessarios para migracoes futuras (SIM)') -cne 'SIM') { return }
foreach ($f in $files) {
  $relative = $f.FullName.Substring($Project.TrimEnd('\').Length).TrimStart('\')
  $dest = Join-Path $archive $relative
  New-Item -ItemType Directory -Path (Split-Path $dest -Parent) -Force | Out-Null
  Move-Item -LiteralPath $f.FullName -Destination $dest
}
Write-Host "Arquivados em $archive"
